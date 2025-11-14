# Edge Function Error: Non-2xx Status Code

## Current Status

✅ Authentication successful (OAuth flow completed)
❌ Edge Function `get-temp-key` returning error

## Error Analysis

The Edge Function can fail with non-2xx codes for these reasons:

### 1. Database Tables Missing (Most Likely)

The Edge Function requires these tables:
- `plans` - Subscription plan definitions
- `subscriptions` - User subscription records
- `prompt_usage` - Usage tracking
- `virtual_keys` - Virtual key storage

**Check**: Are these tables created in Supabase?

### 2. Missing Environment Variables

The Edge Function needs these secrets:
- `PORTKEY_API_KEY` - Your Portkey master API key
- `OPENAI_API_KEY` - Your OpenAI API key (or provider key)
- `SUPABASE_URL` - Auto-provided
- `SUPABASE_ANON_KEY` - Auto-provided

**Check**: Are Edge Function secrets configured?

### 3. No Subscription/Plan Data

After user signs up, they need:
- Entry in `subscriptions` table (defaults to "Trial" plan)
- Entry in `plans` table (seeded during migration)

**Check**: Does user have subscription record?

---

## Quick Diagnosis Script

### Check Database Tables

Run in Supabase SQL Editor:

```sql
-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('plans', 'subscriptions', 'prompt_usage', 'virtual_keys');

-- Check plans data
SELECT * FROM plans;

-- Check if current user has subscription
SELECT s.*, p.prompt_limit 
FROM subscriptions s
JOIN plans p ON s.plan_name = p.name
WHERE s.user_id = auth.uid();

-- Check current usage
SELECT * 
FROM prompt_usage 
WHERE user_id = auth.uid()
ORDER BY cycle_start DESC
LIMIT 1;
```

### Check Edge Function Logs

In Supabase Dashboard:
1. Go to "Edge Functions"
2. Click "get-temp-key"
3. Click "Logs" tab
4. Trigger global trigger again
5. Check error message

**Common errors you'll see**:

#### "Failed to check subscription"
```
Subscription query error: relation "public.subscriptions" does not exist
```
**Fix**: Run migrations to create tables

#### "Failed to get plan details"
```
Plan query error: relation "public.plans" does not exist
```
**Fix**: Run migrations to create tables

#### "Server configuration error"
```
PORTKEY_API_KEY not configured
```
**Fix**: Add Edge Function secret

#### "openai API key not configured"
```
OPENAI_API_KEY not configured
```
**Fix**: Add Edge Function secret

#### "Failed to create virtual key"
```
Portkey API error: 401 Unauthorized
```
**Fix**: Verify PORTKEY_API_KEY is correct

---

## Solution Steps

### Step 1: Run Database Migrations

```bash
# Option 1: Via Supabase CLI (if installed)
cd /Users/mac/Desktop/SuperPrompt
supabase db push

# Option 2: Via Supabase Dashboard
# 1. Go to SQL Editor
# 2. Copy contents of migrations/20240226_create_subscription_tables.sql
# 3. Run query
# 4. Repeat for other migration files
```

### Step 2: Configure Edge Function Secrets

In Supabase Dashboard:
1. Go to "Project Settings" → "Edge Functions"
2. Add secrets:

```
PORTKEY_API_KEY=<your_portkey_api_key>
OPENAI_API_KEY=<your_openai_api_key>
```

**Where to get keys**:
- Portkey: https://portkey.ai/dashboard → API Keys
- OpenAI: https://platform.openai.com/api-keys

### Step 3: Create User Subscription

After user signs up, auto-create subscription:

```sql
-- Insert Trial subscription for new user
INSERT INTO subscriptions (user_id, plan_name, started_at, expires_at)
VALUES (
  auth.uid(), 
  'Trial',
  NOW(),
  NOW() + INTERVAL '7 days'
)
ON CONFLICT (user_id) DO NOTHING;

-- Initialize usage tracking
INSERT INTO prompt_usage (user_id, cycle_start, used)
VALUES (
  auth.uid(),
  date_trunc('month', NOW()),
  0
)
ON CONFLICT (user_id, cycle_start) DO NOTHING;
```

**Better**: Create a database trigger to auto-create subscription on user signup:

```sql
-- Auto-create subscription on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create Trial subscription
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

-- Trigger on auth.users insert
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

### Step 4: Verify Fix

After completing steps 1-3:

1. Sign out and sign in again (refresh session)
2. Try global trigger
3. Check console - should see:

```
✅ User authenticated: <user_id> <email>
📊 Usage: 0/50 (50 remaining)
✅ Virtual key created
```

---

## Manual Testing

### Test Edge Function Directly

In browser console:

```javascript
// Get session
chrome.storage.local.get(['supabase-auth-token'], async (result) => {
  const token = result['supabase-auth-token'];
  if (!token) {
    console.error('Not authenticated');
    return;
  }
  
  // Test get-temp-key endpoint
  const response = await fetch(
    'https://YOUR_PROJECT.supabase.co/functions/v1/get-temp-key',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.access_token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        provider: 'openai',
        expiresInHours: 1
      })
    }
  );
  
  console.log('Status:', response.status);
  const data = await response.json();
  console.log('Response:', data);
  
  // Analyze error
  if (!response.ok) {
    console.error('❌ Edge Function Error:');
    console.error('Status:', response.status);
    console.error('Error:', data.error);
    console.error('Details:', data.details || data);
    
    // Interpret error
    if (response.status === 401) {
      console.log('→ Authentication issue');
    } else if (response.status === 403) {
      console.log('→ Subscription expired or quota exceeded');
    } else if (response.status === 500) {
      console.log('→ Server error (check logs)');
      console.log('→ Likely: Missing tables or env vars');
    }
  } else {
    console.log('✅ Virtual key obtained:', data.virtualKey);
  }
});
```

---

## Expected Output After Fix

When everything is configured correctly:

### Edge Function Logs
```
✅ User authenticated: abc123... user@example.com
📊 Usage: 0/50 (50 remaining)
✅ Virtual key created: vk-...
```

### Browser Console
```
🔐 Using secure client with virtual keys...
🔑 Requesting new virtual key from Edge Function...
✅ Virtual key obtained: {
  success: true,
  virtualKey: "vk-...",
  provider: "openai",
  expiresAt: "2025-01-15T10:30:00Z",
  quota: {
    planName: "Trial",
    currentUsage: 0,
    promptLimit: 50,
    remaining: 50
  }
}
```

---

## Quick Fix Checklist

- [ ] Database tables created (run migrations)
- [ ] Edge Function secrets configured (PORTKEY_API_KEY, OPENAI_API_KEY)
- [ ] User has subscription record (auto-trigger or manual insert)
- [ ] User usage initialized (prompt_usage table)
- [ ] Edge Functions deployed (get-temp-key, report-usage)
- [ ] Test Edge Function directly (see response)
- [ ] Check Edge Function logs (see actual error)
- [ ] Try global trigger (should work)

---

## Next Steps

1. **Check Supabase Edge Function Logs** - This will tell you the EXACT error
2. **Run SQL queries** - Verify tables exist and user has subscription
3. **Configure secrets** - Add API keys if missing
4. **Test again** - Try global trigger after fixes

The Edge Function logs will show the specific error message that caused the non-2xx response. That's your key to solving this.

