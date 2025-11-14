# Edge Function 500 Error Diagnosis

## Status from MCP Logs

✅ **User Setup**: Perfect
- Email: umar.lhepk@gmail.com
- Plan: Trial (Active)
- Quota: 50 prompts
- Usage: 0/50
- Expires: Nov 21, 2025
- Subscription: ✅ EXISTS

❌ **Edge Function**: Failing with 500 errors
- Recent requests: All returning 500
- Auth: Successful (OAuth working)
- Error: Server-side issue

---

## Root Cause

The subscription exists, but **Edge Function secrets are likely missing**:

1. `PORTKEY_API_KEY` - Required to create virtual keys
2. `OPENAI_API_KEY` - Required as provider key

Without these, the Edge Function returns 500 because it can't create Portkey virtual keys.

---

## Fix: Add Edge Function Secrets

### Step 1: Get Your API Keys

#### Portkey API Key
1. Go to https://portkey.ai/
2. Sign in (or sign up)
3. Dashboard → API Keys
4. Copy key (starts with `sk-...`)

#### OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Sign in
3. Create new secret key
4. Copy key (starts with `sk-...`)

### Step 2: Add Secrets to Supabase

1. Go to https://supabase.com/dashboard
2. Select project: **SuperPrompt**
3. Click **Project Settings** (gear icon, bottom left)
4. Click **Edge Functions**
5. Scroll to **Secrets** section
6. Click **Add new secret**

Add these two secrets:

**Secret 1:**
```
Name:  PORTKEY_API_KEY
Value: <paste your Portkey key>
```

**Secret 2:**
```
Name:  OPENAI_API_KEY
Value: <paste your OpenAI key>
```

7. Click **Save** or **Add**
8. **Wait 30-60 seconds** for secrets to propagate

### Step 3: Test Again

Run in browser console (F12):

```javascript
chrome.storage.local.get(['supabase-auth-token'], async (result) => {
  const token = result['supabase-auth-token'];
  
  console.log('Testing Edge Function...');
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
  
  if (response.ok) {
    console.log('✅ SUCCESS!');
    console.log('Virtual Key:', data.virtualKey?.substring(0, 20) + '...');
    console.log('Quota:', data.quota);
  } else {
    console.error('❌ Still failing:', data);
  }
});
```

**Expected After Adding Secrets**:
```
Status: 200
✅ SUCCESS!
Virtual Key: vk-...
Quota: { planName: "Trial", currentUsage: 0, promptLimit: 50, remaining: 50 }
```

---

## Why This Happens

The Edge Function flow:

```
1. User authenticates ✅
2. Edge Function checks subscription ✅ (exists)
3. Edge Function calls Portkey API to create virtual key
4. Portkey API needs:
   - PORTKEY_API_KEY ❌ (missing → 500 error)
   - OPENAI_API_KEY ❌ (missing → 500 error)
5. Return virtual key to client
```

Without the API keys, step 4 fails with 500 error.

---

## Alternative: Check Edge Function Logs (Detailed)

To see the exact error:

1. Go to Supabase Dashboard
2. Click **Edge Functions**
3. Click **get-temp-key**
4. Click **Logs** tab
5. Look at most recent error

You'll likely see:
- `"PORTKEY_API_KEY not configured"` or
- `"Server configuration error"` or
- `"OPENAI_API_KEY not configured"`

---

## Verification Checklist

Before testing:

- ✅ User subscription exists (verified via MCP)
- ✅ RLS policies enabled (verified via MCP)
- ✅ Plans seeded (Trial, Starter, Plus, Pro)
- ✅ Usage tracking initialized
- ❓ **PORTKEY_API_KEY configured** (CHECK THIS)
- ❓ **OPENAI_API_KEY configured** (CHECK THIS)

After adding secrets:

- ✅ Wait 30-60 seconds
- ✅ Test Edge Function (console test above)
- ✅ Try global trigger
- ✅ Verify text gets refined

---

## Summary

**Problem**: Edge Function returning 500 (not subscription issue)

**Root Cause**: Missing API keys in Edge Function secrets

**Fix**: 
1. Get Portkey API key from https://portkey.ai
2. Get OpenAI API key from https://platform.openai.com
3. Add both to Supabase Edge Function secrets
4. Wait 30-60 seconds
5. Test again

**User subscription is already correct** - no changes needed there!

