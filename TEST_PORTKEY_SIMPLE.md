# Simple Portkey Test (No Auth Required)

Since the Portkey test requires authentication, let's check the Edge Function logs directly via MCP to see the exact error.

## Option 1: Check Logs in Supabase Dashboard

1. Go to https://supabase.com/dashboard
2. Select project: **SuperPrompt**
3. Click **Edge Functions** in left sidebar
4. Click **get-temp-key** function
5. Click **Logs** tab
6. Look at the most recent error

**Look for these specific errors**:

- `"PORTKEY_API_KEY not configured"` → Secret missing
- `"OPENAI_API_KEY not configured"` → Secret missing
- `"Portkey API error: 401"` → Portkey key invalid
- `"Portkey API error: 400"` → OpenAI key invalid or wrong format
- `"Failed to create virtual key"` → Portkey API rejected the request

---

## Option 2: Quick Secret Verification

### Check Secret Names Are EXACTLY Correct

In Supabase Dashboard → Project Settings → Edge Functions → Secrets:

**Must be exactly**:
```
PORTKEY_API_KEY    (not Portkey_API_KEY or PORTKEY-API-KEY)
OPENAI_API_KEY     (not OpenAI_API_KEY or OPENAI-API-KEY)
```

Case-sensitive! Deno environment variables are case-sensitive.

---

## Option 3: Verify Keys Format

### Portkey API Key Should:
- Start with `sk-` or `pk-`
- Be from https://portkey.ai/dashboard → API Keys
- Not be a Portkey Virtual Key (different!)

### OpenAI API Key Should:
- Start with `sk-`
- Be from https://platform.openai.com/api-keys
- Have permissions enabled
- Not be expired or revoked

---

## Option 4: Common Issues

### Issue 1: Using Portkey Virtual Key Instead of API Key

❌ **Wrong**: Using a Portkey virtual key (vk-...) as PORTKEY_API_KEY
✅ **Right**: Using a Portkey master API key (sk-... or pk-...)

**Where to get the right key**:
1. Go to https://portkey.ai/
2. Sign in
3. Click your profile/settings
4. Look for "API Keys" (not "Virtual Keys")
5. Copy the master API key

### Issue 2: OpenAI Key Without Permissions

OpenAI API key must have:
- ✅ Permission to create completions
- ✅ Not be restricted to specific models
- ✅ Have available credits/quota

### Issue 3: Secrets Not Propagated

After adding/changing secrets:
- ⏰ **Wait 60 seconds** before testing
- Secrets take time to propagate to Edge Functions

---

## Option 5: Test Keys Manually

### Test Portkey Key

In terminal or any REST client:

```bash
curl -X POST https://api.portkey.ai/v1/virtual-keys \
  -H "Content-Type: application/json" \
  -H "x-portkey-api-key: YOUR_PORTKEY_KEY" \
  -d '{
    "name": "test-key",
    "key": "YOUR_OPENAI_KEY",
    "provider": "openai",
    "usage_limits": {
      "max_requests": 10
    }
  }'
```

**Expected**: Should return 200 with virtual key data

**If 401**: Portkey key is invalid
**If 400**: OpenAI key is invalid or wrong format

### Test OpenAI Key

```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_OPENAI_KEY"
```

**Expected**: List of models
**If 401**: OpenAI key is invalid

---

## Most Likely Issues (Based on 500 Errors)

Given that:
- ✅ Subscription exists (verified via MCP)
- ✅ Database is correct
- ✅ You said keys are in secrets
- ❌ Still getting 500 errors

**The issue is probably**:

1. **Wrong key format** - Using virtual key instead of API key
2. **Invalid Portkey key** - Key is expired or revoked
3. **Invalid OpenAI key** - Key is expired, revoked, or no credits
4. **Secret name typo** - `PORTKEY_API_KEY` vs `Portkey_Api_Key`

---

## Quick Fix Checklist

### Step 1: Double-Check Secret Names

Go to Supabase → Edge Functions → Secrets

Verify you see EXACTLY:
```
PORTKEY_API_KEY = sk-...
OPENAI_API_KEY = sk-...
```

### Step 2: Verify Portkey Key Type

Your Portkey key should be:
- ✅ Master API Key (from dashboard settings)
- ❌ NOT Virtual Key (starts with vk-)
- ❌ NOT Publishable Key

### Step 3: Test Keys Manually

Use the curl commands above to verify both keys work.

### Step 4: Re-add Secrets

Even if they exist, try:
1. Delete both secrets
2. Wait 30 seconds
3. Re-add them (copy fresh from source)
4. Wait 60 seconds
5. Test again

### Step 5: Check Edge Function Logs

The logs will show the EXACT error. Look at the most recent 500 error log entry.

---

## Share This Info

To help diagnose, please share:

1. **Secret names** (from Supabase Dashboard, just the names not values):
   - What are they named exactly?

2. **Key formats**:
   - Does PORTKEY_API_KEY start with `sk-` or `pk-` or something else?
   - Does OPENAI_API_KEY start with `sk-`?

3. **Edge Function log** (from Supabase Dashboard):
   - What's the exact error message in the most recent log?

With this info, I can pinpoint the exact issue!

