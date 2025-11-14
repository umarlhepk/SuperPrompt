# Test Portkey Connection

I've deployed a diagnostic Edge Function to test your Portkey configuration.

## Run This Test

Copy and paste in browser console (F12):

```javascript
(async () => {
  // Get auth token
  const authData = await new Promise((resolve) => {
    chrome.storage.local.get(['supabase-auth-token'], resolve);
  });
  
  const token = authData['supabase-auth-token'];
  
  console.log('🧪 Testing Portkey connection...\n');
  
  // Call diagnostic Edge Function
  const response = await fetch(
    'https://vmqxxqvrvrvgjxfvccmv.supabase.co/functions/v1/test-portkey',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token.access_token}`,
        'Content-Type': 'application/json'
      }
    }
  );
  
  console.log('Status:', response.status);
  const data = await response.json();
  console.log('\nResult:', data);
  
  if (response.ok) {
    console.log('\n✅ SUCCESS!');
    console.log('Portkey is working correctly!');
    console.log('\nNext: Try get-temp-key or global trigger again');
  } else {
    console.error('\n❌ FAILED!');
    console.error('Error:', data.error);
    console.error('Details:', data.details);
    if (data.hints) {
      console.log('\n💡 Hints:');
      data.hints.forEach(hint => console.log('  -', hint));
    }
  }
})();
```

---

## What This Tests

1. ✅ Checks if `PORTKEY_API_KEY` exists
2. ✅ Checks if `OPENAI_API_KEY` exists  
3. ✅ Actually calls Portkey API to create a test virtual key
4. ✅ Shows exact error if it fails

---

## Possible Results

### Result 1: Success ✅

```
✅ SUCCESS!
Portkey is working correctly!
```

**Meaning**: Everything is configured correctly. The get-temp-key function should work.

**Action**: Try global trigger again. If still failing, there's a different issue.

---

### Result 2: API Key Missing ❌

```
❌ FAILED!
Error: PORTKEY_API_KEY not found
```

**Meaning**: Secret not configured or spelled wrong

**Fix**: 
1. Go to Supabase Dashboard → Project Settings → Edge Functions → Secrets
2. Check secret name is exactly: `PORTKEY_API_KEY` (case-sensitive)
3. Re-add if missing

---

### Result 3: Portkey API Error ❌

```
❌ FAILED!
Error: Portkey API call failed
Status: 401
Details: Invalid API key
```

**Meaning**: Portkey API key is invalid

**Fix**:
1. Go to https://portkey.ai/dashboard
2. Copy API key (should start with `sk-`)
3. Update secret in Supabase
4. Wait 60 seconds
5. Test again

---

### Result 4: OpenAI API Error ❌

```
❌ FAILED!
Status: 400
Details: Invalid OpenAI key format
```

**Meaning**: OpenAI API key is invalid

**Fix**:
1. Go to https://platform.openai.com/api-keys
2. Create new secret key (starts with `sk-`)
3. Update secret in Supabase
4. Wait 60 seconds
5. Test again

---

## After Testing

Once you get ✅ SUCCESS:

1. The `get-temp-key` function will work
2. Try global trigger on any website
3. Check console - should see virtual key obtained

If still failing after success, share the error message and I'll investigate further.

