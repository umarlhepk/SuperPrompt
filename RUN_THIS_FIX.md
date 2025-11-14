# 🔧 Run This Fix Now

## Problem Found

Using Supabase MCP verification, I found:

**CRITICAL**: 3 users exist, but **0 have subscriptions**

This is why Edge Function returns: `non-2xx status code`

---

## The Fix (2 Minutes)

### Step 1: Open Supabase SQL Editor

1. Go to https://supabase.com/dashboard
2. Select project: **SuperPrompt**
3. Click **SQL Editor** in left sidebar
4. Click **New Query**

### Step 2: Copy & Paste SQL

Copy the **entire contents** of `FIX_SUBSCRIPTIONS_AND_RLS.sql` and paste into SQL Editor.

### Step 3: Run Query

Click **Run** (or press Cmd+Enter)

### Step 4: Check Output

You should see:

```
=== VERIFICATION RESULTS ===
Users: 3
Subscriptions: 3
✅ All users have subscriptions

(Table showing all users with Trial plan)

✅ Enabled RLS on all tables

🎉 All fixes applied successfully!
```

---

## What This Fixes

1. ✅ Creates Trial subscriptions for all 3 existing users
2. ✅ Initializes usage tracking (0/50 prompts used)
3. ✅ Enables RLS on critical tables (plans, subscriptions, prompt_usage, customers)
4. ✅ Optimizes RLS performance (wraps auth.uid() in subqueries)
5. ✅ Adds missing index on subscriptions.plan_name

---

## Test After Fix

### Test 1: In Browser Console (F12)

```javascript
chrome.storage.local.get(['supabase-auth-token'], async (result) => {
  const token = result['supabase-auth-token'];
  const response = await fetch(
    'https://vmqxxqvrvrvgjxfvccmv.supabase.co/functions/v1/get-temp-key',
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
  const data = await response.json();
  console.log('Data:', data);
  
  if (response.ok) {
    console.log('✅ SUCCESS! Virtual key obtained');
    console.log('Plan:', data.quota.planName);
    console.log('Usage:', data.quota.currentUsage, '/', data.quota.promptLimit);
  } else {
    console.error('❌ Still failing:', data.error);
  }
});
```

**Expected Output**:

```
Status: 200
✅ SUCCESS! Virtual key obtained
Plan: Trial
Usage: 0 / 50
```

### Test 2: Global Trigger

1. Navigate to any website
2. Enter text in a field
3. Double-click global trigger button
4. Watch console

**Expected Output**:

```
🔐 Using secure client with virtual keys...
✅ Virtual key obtained
✅ Received from secure client: "..."
✅ Refined prompt inserted
```

---

## Troubleshooting

### If SQL fails with "already exists" errors

This is OK - it means policies already exist. The script uses `DROP POLICY IF EXISTS` to handle this.

### If Edge Function still fails

1. Check Edge Function logs in Supabase Dashboard
2. Verify secrets are configured:
   - PORTKEY_API_KEY
   - OPENAI_API_KEY
3. Wait 30 seconds after running SQL (policies need to propagate)
4. Try signing out and signing in again

### If "not authenticated" error

1. Open extension popup
2. Click "Sign out"
3. Click "Sign in with Google"
4. Try again

---

## Why This Happened

The database trigger that auto-creates subscriptions was added **after** users signed up.

Existing users from before the trigger was created don't have subscriptions automatically.

This SQL creates subscriptions for those existing users retroactively.

---

## Summary

1. **Run SQL**: `FIX_SUBSCRIPTIONS_AND_RLS.sql` in Supabase SQL Editor
2. **Wait 30 seconds**: Let policies propagate
3. **Test**: Run browser console test
4. **Use**: Try global trigger

**Expected result**: Global trigger works perfectly! ✨

For full details, see: `SUPABASE_VERIFICATION_REPORT.md`

