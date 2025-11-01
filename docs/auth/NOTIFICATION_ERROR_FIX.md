# 🔧 Notification Errors - Diagnosis & Fix

**Date**: November 1, 2025  
**Error**: `[object Object]` errors from NotificationService

---

## 🐛 Problem

```
Error marking all notifications as read: [object Object]
NotificationService.markAllAsRead error: [object Object]
Error fetching notifications: [object Object]
NotificationService.fetchNotifications error: [object Object]
```

---

## 🔍 Root Cause Analysis

The `[object Object]` error means the actual error details aren't being properly stringified in the console. This is likely one of these issues:

### Issue 1: Database Table Missing ⚠️

The `notifications` table may not exist in your Supabase database.

**Check**: Run in Supabase SQL Editor:
```sql
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public'
  AND table_name = 'notifications'
);
```

**Fix**: If returns `false`, run the migration:
```sql
-- Run the entire contents of:
-- migrations/20240228_create_notifications_table.sql
```

### Issue 2: Foreign Key Constraint Issue ⚠️

The notifications table has:
```sql
user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL
```

But your authentication creates records in `customers` table, not `users` table!

**The Problem**:
- Auth system creates users in `customers` table with `supabase_user_id`
- Notifications table expects `users` table with `id`
- **Mismatch!**

### Issue 3: RLS Policy Issue ⚠️

The RLS policy checks:
```sql
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE users.id = notifications.user_id
    )
  );
```

This looks for `public.users` table, but you're using `customers` table!

---

## ✅ Solution

You need to decide which user table to use. Here are the options:

### Option A: Update Notifications to Use `customers` Table (Recommended)

**Step 1**: Update the foreign key reference:

```sql
-- First, check if notifications table exists and has data
SELECT COUNT(*) FROM public.notifications;

-- If table exists, drop and recreate with correct foreign key
DROP TABLE IF EXISTS public.notifications CASCADE;

-- Create notifications table with correct foreign key
CREATE TABLE public.notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.customers(supabase_user_id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  priority text CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  is_read boolean DEFAULT false,
  category text,
  action_url text,
  action_label text,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  read_at timestamp with time zone
);
```

**Step 2**: Update RLS policies:

```sql
-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Drop old policies if they exist
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Allow notification creation" ON public.notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can delete own notifications" ON public.notifications;

-- Create new RLS policies using customers table
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.customers 
      WHERE customers.supabase_user_id = auth.uid()
      AND customers.supabase_user_id = notifications.user_id
    )
  );

CREATE POLICY "Allow notification creation" ON public.notifications
  FOR INSERT WITH CHECK (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.customers 
      WHERE customers.supabase_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.customers 
      WHERE customers.supabase_user_id = auth.uid()
      AND customers.supabase_user_id = notifications.user_id
    )
  );

CREATE POLICY "Users can delete own notifications" ON public.notifications
  FOR DELETE USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.customers 
      WHERE customers.supabase_user_id = auth.uid()
      AND customers.supabase_user_id = notifications.user_id
    )
  );
```

**Step 3**: Recreate indexes and triggers:

```sql
-- Create indexes
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_notifications_priority ON public.notifications(priority);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, is_read) WHERE is_read = false;

-- Create trigger for timestamps
CREATE OR REPLACE FUNCTION update_notification_timestamps()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  
  IF OLD.is_read = false AND NEW.is_read = true THEN
    NEW.read_at = now();
  END IF;
  
  IF OLD.is_read = true AND NEW.is_read = false THEN
    NEW.read_at = NULL;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_notifications_timestamps
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_notification_timestamps();

-- Create stats view
CREATE OR REPLACE VIEW public.notification_stats AS
SELECT 
  user_id,
  COUNT(*) as total_count,
  COUNT(*) FILTER (WHERE is_read = false) as unread_count,
  COUNT(*) FILTER (WHERE is_read = false AND priority = 'high') as urgent_count,
  MAX(created_at) as latest_notification
FROM public.notifications
GROUP BY user_id;

-- Function to mark all as read
CREATE OR REPLACE FUNCTION mark_all_notifications_read(p_user_id uuid)
RETURNS integer AS $$
DECLARE
  affected_count integer;
BEGIN
  UPDATE public.notifications
  SET is_read = true, read_at = now(), updated_at = now()
  WHERE user_id = p_user_id AND is_read = false;
  
  GET DIAGNOSTICS affected_count = ROW_COUNT;
  RETURN affected_count;
END;
$$ language 'plpgsql';

-- Function to create system notifications
CREATE OR REPLACE FUNCTION create_system_notification(
  p_user_id uuid,
  p_title text,
  p_description text,
  p_priority text DEFAULT 'medium',
  p_category text DEFAULT NULL,
  p_action_url text DEFAULT NULL,
  p_action_label text DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'
)
RETURNS uuid AS $$
DECLARE
  notification_id uuid;
BEGIN
  INSERT INTO public.notifications (
    user_id, title, description, priority, category, 
    action_url, action_label, metadata
  ) VALUES (
    p_user_id, p_title, p_description, p_priority, p_category,
    p_action_url, p_action_label, p_metadata
  )
  RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$ language 'plpgsql';

-- Function to cleanup old notifications
CREATE OR REPLACE FUNCTION cleanup_old_notifications(days_to_keep integer DEFAULT 30)
RETURNS integer AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM public.notifications
  WHERE is_read = true 
    AND read_at < (now() - INTERVAL '1 day' * days_to_keep);
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ language 'plpgsql';
```

### Option B: Create `users` Table (Alternative)

If you want to keep the original migration, create a `users` table:

```sql
-- Create users table
CREATE TABLE public.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- RLS policy - users can view their own record
CREATE POLICY "Users can view own record" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Then run the original notifications migration
-- migrations/20240228_create_notifications_table.sql
```

---

## 🔧 Quick Fix (Temporary)

If you just want to get it working quickly for testing, you can disable RLS temporarily:

```sql
-- TEMPORARY FIX - NOT FOR PRODUCTION
ALTER TABLE public.notifications DISABLE ROW LEVEL SECURITY;
```

**⚠️ WARNING**: This allows anyone to access all notifications! Only use for testing!

---

## 🧪 Testing After Fix

### 1. Verify Table Exists

```sql
SELECT * FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'notifications';
```

### 2. Check RLS Policies

```sql
SELECT * FROM pg_policies 
WHERE tablename = 'notifications';
```

### 3. Test Insert

```javascript
// In browser console after authenticating
const session = await chrome.storage.local.get('auth-session');
const userId = session['auth-session'].user.google_id;

// Try to create a test notification
const { data, error } = await supabase
  .from('notifications')
  .insert({
    user_id: userId,
    title: 'Test Notification',
    description: 'This is a test',
    priority: 'low'
  })
  .select()
  .single();

console.log('Insert result:', { data, error });
```

### 4. Test Fetch

```javascript
// Try to fetch notifications
import { NotificationService } from './lib/services/notification-service';

NotificationService.fetchNotifications()
  .then(notifications => {
    console.log('✅ Fetched notifications:', notifications);
  })
  .catch(error => {
    console.error('❌ Error:', error);
  });
```

---

## 📋 Implementation Checklist

- [ ] Check if notifications table exists
- [ ] Verify table structure matches your auth system
- [ ] Update foreign key to reference correct user table
- [ ] Update RLS policies to use correct table
- [ ] Recreate indexes and triggers
- [ ] Test notification creation
- [ ] Test notification fetching
- [ ] Test mark all as read
- [ ] Re-enable RLS if you disabled it

---

## 🔍 Debugging Commands

### Check Current User ID

```javascript
// In popup console
chrome.storage.local.get('auth-session', (r) => {
  console.log({
    supabase_user_id: r['auth-session']?.user?.id,
    google_id: r['auth-session']?.user?.google_id,
    customer_id: r['auth-session']?.user?.customer_id,
    email: r['auth-session']?.user?.email
  });
});
```

### Check if Table Exists

```sql
-- In Supabase SQL Editor
SELECT 
  table_name, 
  table_schema
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('notifications', 'users', 'customers');
```

### Check Foreign Keys

```sql
-- Check notification table foreign keys
SELECT
  tc.table_name, 
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
AND tc.table_name = 'notifications';
```

### Check RLS Status

```sql
-- Check if RLS is enabled
SELECT 
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'notifications';
```

---

## ✅ Expected Results After Fix

### Console Logs (Success)

```
✅ Popup: Supabase session initialized
✅ NotificationService: User ID retrieved
✅ Fetching notifications for user: abc-123
✅ Query executed successfully
✅ Notifications fetched: []  // or array of notifications
```

### Console Logs (Still Error)

If you still see errors after applying the fix, the detailed error should now show:

```
Error fetching notifications: {
  "code": "PGRST301",
  "message": "relation \"public.notifications\" does not exist",
  ...
}
```

This will tell you exactly what's wrong!

---

## 📚 Related Files

- `migrations/20240228_create_notifications_table.sql` - Original migration
- `lib/services/notification-service.ts` - Service implementation
- `docs/auth/AUTHENTICATION.md` - Auth system overview

---

**Status**: 🔧 Diagnosis complete, fix SQL provided  
**Action Required**: Run the SQL fix in Supabase SQL Editor


