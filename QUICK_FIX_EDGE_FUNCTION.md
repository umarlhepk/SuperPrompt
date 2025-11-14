# Quick Fix: Edge Function Non-2xx Error

## The Problem

✅ OAuth authentication worked
❌ Edge Function returns non-2xx error
→ Most likely: **Missing database tables or API keys**

---

## Solution (3 Quick Steps)

### Step 1: Check Edge Function Logs

**This tells you EXACTLY what's wrong**

1. Go to Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click "Edge Functions" in left sidebar
4. Click "get-temp-key" function
5. Click "Logs" tab
6. Try global trigger again in extension
7. Refresh logs page

**Read the error message** - it will be one of:

| Error in Logs | Cause | Fix |
|---------------|-------|-----|
| `relation "public.plans" does not exist` | Tables not created | Run Step 2 |
| `relation "public.subscriptions" does not exist` | Tables not created | Run Step 2 |
| `relation "public.virtual_keys" does not exist` | Tables not created | Run Step 2 |
| `PORTKEY_API_KEY not configured` | Missing secret | Run Step 3 |
| `OPENAI_API_KEY not configured` | Missing secret | Run Step 3 |
| `Portkey API error: 401` | Invalid PORTKEY_API_KEY | Fix key in Step 3 |
| No user data in subscriptions | No subscription record | Run Step 4 |

---

### Step 2: Create Database Tables

**Option A: Via Supabase Dashboard (Recommended)**

1. Go to Supabase Dashboard → "SQL Editor"
2. Click "New Query"
3. Copy/paste this SQL:

```sql
-- ========================================
-- FULL DATABASE SETUP FOR SUPERPROMPT
-- ========================================

-- 1. Create plans table
CREATE TABLE IF NOT EXISTS plans (
  name TEXT PRIMARY KEY,
  price NUMERIC NOT NULL,
  prompt_limit INTEGER NOT NULL,
  template_limit INTEGER NOT NULL,
  support TEXT,
  features JSONB,
  duration_days INTEGER
);

-- Seed plans
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features, duration_days) VALUES
  ('Trial', 0, 50, 0, 'None', '["Basic access"]', 7)
ON CONFLICT (name) DO UPDATE SET
  price = EXCLUDED.price,
  prompt_limit = EXCLUDED.prompt_limit,
  template_limit = EXCLUDED.template_limit,
  support = EXCLUDED.support,
  features = EXCLUDED.features,
  duration_days = EXCLUDED.duration_days;

INSERT INTO plans (name, price, prompt_limit, template_limit, support, features) VALUES
  ('Starter', 9.99, 200, 2, 'Email support', '["Basic dashboard", "Usage analytics"]'),
  ('Plus', 24.99, 600, 4, 'Priority email support', '["Advanced dashboard", "Export capabilities", "API access"]'),
  ('Pro', 39.99, 1200, 8, 'Live chat + priority email', '["All Plus features", "Custom integrations", "White-label options"]')
ON CONFLICT (name) DO UPDATE SET
  price = EXCLUDED.price,
  prompt_limit = EXCLUDED.prompt_limit,
  template_limit = EXCLUDED.template_limit,
  support = EXCLUDED.support,
  features = EXCLUDED.features;

-- 2. Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_name TEXT REFERENCES plans(name),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id)
);

-- Enable RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read own subscription
CREATE POLICY IF NOT EXISTS "Users can read own subscription"
  ON subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- 3. Create prompt_usage table
CREATE TABLE IF NOT EXISTS prompt_usage (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_start TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('month', NOW()),
  used INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, cycle_start)
);

-- Enable RLS
ALTER TABLE prompt_usage ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read own usage
CREATE POLICY IF NOT EXISTS "Users can read own usage"
  ON prompt_usage
  FOR SELECT
  USING (auth.uid() = user_id);

-- Function to increment usage
CREATE OR REPLACE FUNCTION public.increment_prompt_usage(p_user_id uuid, p_increment int DEFAULT 1)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO prompt_usage(user_id, used)
  VALUES (p_user_id, p_increment)
  ON CONFLICT (user_id, cycle_start)
  DO UPDATE SET used = prompt_usage.used + EXCLUDED.used;
END;
$$;

-- 4. Create virtual_keys table
CREATE TABLE IF NOT EXISTS virtual_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  portkey_key_id TEXT NOT NULL,
  virtual_key TEXT NOT NULL,
  provider TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  usage_limit INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_used_at TIMESTAMP WITH TIME ZONE,
  total_requests INTEGER DEFAULT 0,
  CONSTRAINT unique_portkey_key UNIQUE (portkey_key_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_virtual_keys_user_id ON virtual_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_virtual_keys_active ON virtual_keys(user_id, is_active, expires_at);

-- Enable RLS
ALTER TABLE virtual_keys ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read own virtual keys
CREATE POLICY IF NOT EXISTS "Users can read own virtual keys"
  ON virtual_keys
  FOR SELECT
  USING (auth.uid() = user_id);

-- 5. Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
  is_read BOOLEAN DEFAULT false,
  is_dismissed BOOLEAN DEFAULT false,
  action_url TEXT,
  action_label TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- Index
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id, created_at DESC);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read own notifications
CREATE POLICY IF NOT EXISTS "Users can read own notifications"
  ON notifications
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can update own notifications
CREATE POLICY IF NOT EXISTS "Users can update own notifications"
  ON notifications
  FOR UPDATE
  USING (auth.uid() = user_id);

-- 6. Auto-create subscription on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create Trial subscription (7 days)
  INSERT INTO subscriptions (user_id, plan_name, started_at, expires_at)
  VALUES (
    NEW.id,
    'Trial',
    NOW(),
    NOW() + INTERVAL '7 days'
  );
  
  -- Initialize usage tracking
  INSERT INTO prompt_usage (user_id, cycle_start, used)
  VALUES (
    NEW.id,
    date_trunc('month', NOW()),
    0
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ========================================
-- VERIFICATION QUERIES
-- ========================================

-- Check tables created
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('plans', 'subscriptions', 'prompt_usage', 'virtual_keys', 'notifications')
ORDER BY table_name;

-- Check plans seeded
SELECT name, prompt_limit, duration_days FROM plans ORDER BY price;

-- Result should show:
-- plans, subscriptions, prompt_usage, virtual_keys, notifications (5 tables)
-- Trial (50 prompts, 7 days), Starter (200), Plus (600), Pro (1200)
```

4. Click "Run" (or press Cmd+Enter)
5. Check output - should show 5 tables and 4 plans

**Option B: Via Supabase CLI**

```bash
cd /Users/mac/Desktop/SuperPrompt
supabase db push
```

---

### Step 3: Configure Edge Function Secrets

1. Go to Supabase Dashboard → "Project Settings" → "Edge Functions"
2. Scroll to "Secrets" section
3. Add these secrets:

```
Name: PORTKEY_API_KEY
Value: <your_portkey_api_key>

Name: OPENAI_API_KEY  
Value: <your_openai_api_key>
```

**Where to get keys**:

- **Portkey**: 
  1. Go to https://portkey.ai/
  2. Sign in/sign up
  3. Dashboard → API Keys
  4. Copy key (starts with `sk-...`)

- **OpenAI**:
  1. Go to https://platform.openai.com/api-keys
  2. Sign in
  3. Create new secret key
  4. Copy key (starts with `sk-...`)

**Important**: After adding secrets, Edge Functions need ~30 seconds to pick them up. Wait a bit before testing.

---

### Step 4: Create Subscription for Current User

**Only if Step 1 shows "No subscription found"**

Two options:

**Option A: Sign Out and Sign In Again** (Easiest)

The database trigger (`handle_new_user`) will auto-create subscription on new signups. But if you signed up BEFORE creating the tables, you need to manually create it.

1. Extension popup → Click "Sign Out"
2. Close extension
3. Reopen extension
4. Click "Sign in with Google"
5. Complete OAuth
6. Trigger should auto-create subscription

**Option B: Manual SQL Insert**

In Supabase SQL Editor:

```sql
-- Get your user ID first
SELECT id, email FROM auth.users WHERE email = 'your_email@example.com';

-- Insert subscription (replace <user_id> with actual ID)
INSERT INTO subscriptions (user_id, plan_name, started_at, expires_at)
VALUES (
  '<user_id>'::uuid,
  'Trial',
  NOW(),
  NOW() + INTERVAL '7 days'
)
ON CONFLICT (user_id) DO NOTHING;

-- Initialize usage
INSERT INTO prompt_usage (user_id, cycle_start, used)
VALUES (
  '<user_id>'::uuid,
  date_trunc('month', NOW()),
  0
)
ON CONFLICT (user_id, cycle_start) DO NOTHING;

-- Verify
SELECT 
  s.user_id,
  s.plan_name,
  s.expires_at,
  p.prompt_limit,
  pu.used as current_usage
FROM subscriptions s
JOIN plans p ON s.plan_name = p.name
LEFT JOIN prompt_usage pu ON pu.user_id = s.user_id
WHERE s.user_id = '<user_id>'::uuid;

-- Should show: Trial plan, 50 prompt limit, 0 usage
```

---

## Step 5: Test Again

1. Open any website
2. Enter text in a field
3. Double-click global trigger
4. Check console

**Expected output**:

```
🔐 Using secure client with virtual keys...
🔑 Requesting new virtual key from Edge Function...
✅ Virtual key obtained: {
  success: true,
  virtualKey: "vk-...",
  provider: "openai",
  quota: {
    planName: "Trial",
    currentUsage: 0,
    promptLimit: 50,
    remaining: 50
  }
}
✅ Received from secure client: "..."
✅ Refined prompt inserted
```

---

## Still Not Working?

### Check Edge Function Logs Again

After completing all steps, check logs again. New error message should guide next fix.

### Verify Each Component

```sql
-- 1. Check tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('plans', 'subscriptions', 'prompt_usage', 'virtual_keys');
-- Should return 4 rows

-- 2. Check plans seeded
SELECT * FROM plans;
-- Should return 4 rows (Trial, Starter, Plus, Pro)

-- 3. Check your subscription
SELECT s.*, p.prompt_limit 
FROM subscriptions s
JOIN plans p ON s.plan_name = p.name
WHERE s.user_id = (SELECT id FROM auth.users WHERE email = 'your@email.com');
-- Should return 1 row with Trial plan

-- 4. Check your usage
SELECT * FROM prompt_usage 
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'your@email.com');
-- Should return 1 row with used = 0
```

### Test Edge Function Directly

```javascript
// In browser console
chrome.storage.local.get(['supabase-auth-token'], async (result) => {
  const token = result['supabase-auth-token'];
  const response = await fetch(
    'https://YOUR_PROJECT.supabase.co/functions/v1/get-temp-key',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ provider: 'openai' })
    }
  );
  
  console.log('Status:', response.status);
  console.log('Response:', await response.json());
});
```

---

## Summary

**Root cause**: Missing database tables or API keys

**Fix**:
1. Check Edge Function logs (see exact error)
2. Run SQL to create tables + seed data
3. Add PORTKEY_API_KEY and OPENAI_API_KEY secrets
4. Create subscription for current user (sign out/in or manual SQL)
5. Test global trigger again

**After fix**: Global trigger should work perfectly with secure virtual keys ✨

The Edge Function logs are KEY - they tell you exactly what's wrong. Start there!

