# Test in Browser Console

## Quick Diagnosis

Copy and paste this **entire code** in browser console (F12) on any website:

```javascript
(async () => {
  console.log('🔍 === EDGE FUNCTION DIAGNOSTIC ===\n');
  
  try {
    // Step 1: Check authentication
    console.log('Step 1: Checking authentication...');
    const authData = await new Promise((resolve) => {
      chrome.storage.local.get(['supabase-auth-token'], resolve);
    });
    
    const token = authData['supabase-auth-token'];
    if (!token || !token.access_token) {
      console.error('❌ NOT AUTHENTICATED');
      console.log('→ Solution: Open extension popup and sign in');
      return;
    }
    
    console.log('✅ Authenticated as:', token.user?.email || 'Unknown');
    console.log('');
    
    // Step 2: Test Edge Function
    console.log('Step 2: Testing Edge Function...');
    
    // IMPORTANT: Replace with YOUR Supabase project URL
    const supabaseUrl = 'https://vmqxxqvrvrvgjxfvccmv.supabase.co';
    
    const startTime = Date.now();
    const response = await fetch(
      `${supabaseUrl}/functions/v1/get-temp-key`,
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
    const endTime = Date.now();
    
    console.log('Response time:', (endTime - startTime) + 'ms');
    console.log('Status:', response.status, response.statusText);
    console.log('');
    
    // Parse response
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ SUCCESS!\n');
      console.log('Virtual Key:', data.virtualKey?.substring(0, 20) + '...');
      console.log('Provider:', data.provider);
      console.log('\nQuota:');
      console.log('  Plan:', data.quota?.planName);
      console.log('  Used:', data.quota?.currentUsage);
      console.log('  Limit:', data.quota?.promptLimit);
      console.log('  Remaining:', data.quota?.remaining);
      console.log('\n✨ Global trigger should work!');
      
    } else {
      console.error('❌ ERROR:', response.status, '\n');
      console.error('Details:', data);
      console.log('\n🔍 DIAGNOSIS:');
      
      if (response.status === 500) {
        if (data.error?.includes('subscription')) {
          console.log('→ MISSING: subscriptions table');
          console.log('→ FIX: Run SQL in QUICK_FIX_EDGE_FUNCTION.md Step 2');
        } else if (data.error?.includes('plan')) {
          console.log('→ MISSING: plans table');
          console.log('→ FIX: Run SQL in QUICK_FIX_EDGE_FUNCTION.md Step 2');
        } else if (data.error?.includes('PORTKEY_API_KEY')) {
          console.log('→ MISSING: PORTKEY_API_KEY secret');
          console.log('→ FIX: Add in Supabase Dashboard → Project Settings → Edge Functions');
        } else if (data.error?.includes('API key not configured')) {
          console.log('→ MISSING: Provider API key (OPENAI_API_KEY)');
          console.log('→ FIX: Add in Supabase Dashboard → Project Settings → Edge Functions');
        } else {
          console.log('→ Server error:', data.error);
        }
      } else if (response.status === 403) {
        console.log('→ Quota exceeded or subscription expired');
      } else if (response.status === 401) {
        console.log('→ Authentication failed - sign out and sign in');
      }
      
      console.log('\n📖 See: QUICK_FIX_EDGE_FUNCTION.md');
    }
    
    console.log('\n🔍 === END DIAGNOSTIC ===');
    
  } catch (error) {
    console.error('❌ FAILED:', error.message);
  }
})();
```

---

## What This Does

1. ✅ Checks if you're authenticated
2. 🔑 Tests Edge Function `get-temp-key`
3. 📊 Shows response status and data
4. 🔍 Diagnoses specific errors
5. 📖 Suggests exact fix

---

## How to Use

1. Open any website
2. Press **F12** (open DevTools)
3. Go to **Console** tab
4. **Copy the entire code above**
5. **Paste** in console
6. Press **Enter**
7. **Read the output**

---

## Expected Output

### If Working ✅

```
🔍 === EDGE FUNCTION DIAGNOSTIC ===

Step 1: Checking authentication...
✅ Authenticated as: your@email.com

Step 2: Testing Edge Function...
Response time: 234ms
Status: 200 OK

✅ SUCCESS!

Virtual Key: vk-...
Provider: openai

Quota:
  Plan: Trial
  Used: 0
  Limit: 50
  Remaining: 50

✨ Global trigger should work!

🔍 === END DIAGNOSTIC ===
```

### If Error ❌

```
🔍 === EDGE FUNCTION DIAGNOSTIC ===

Step 1: Checking authentication...
✅ Authenticated as: your@email.com

Step 2: Testing Edge Function...
Response time: 123ms
Status: 500 Internal Server Error

❌ ERROR: 500

Details: { error: "Failed to check subscription" }

🔍 DIAGNOSIS:
→ MISSING: subscriptions table
→ FIX: Run SQL in QUICK_FIX_EDGE_FUNCTION.md Step 2

📖 See: QUICK_FIX_EDGE_FUNCTION.md

🔍 === END DIAGNOSTIC ===
```

---

## Common Issues

### Error: "NOT AUTHENTICATED"

**Fix**: 
1. Open extension popup
2. Click "Sign in with Google"
3. Run test again

### Error: 500 - "Failed to check subscription"

**Fix**: 
1. Go to Supabase Dashboard → SQL Editor
2. Run SQL from `QUICK_FIX_EDGE_FUNCTION.md` Step 2
3. Run test again

### Error: 500 - "PORTKEY_API_KEY not configured"

**Fix**:
1. Go to Supabase Dashboard
2. Project Settings → Edge Functions → Secrets
3. Add: `PORTKEY_API_KEY=<your_key>`
4. Wait 30 seconds
5. Run test again

### Error: 403 - "Quota exceeded"

**Fix**:
1. Wait for next billing cycle
2. Or upgrade plan
3. Or manually reset usage in database

---

## Next Steps

After running this diagnostic:

1. **Note the error message**
2. **Check diagnosis output**
3. **Follow suggested fix**
4. **Run test again**
5. **Repeat until ✅ SUCCESS**

Then try global trigger - should work!

---

## Troubleshooting

**Q: Script doesn't run**
A: Make sure you're in browser console, not Node.js/terminal

**Q: "chrome is not defined"**
A: Run in Chrome browser with extension loaded

**Q: "Unexpected token"**
A: Copy the ENTIRE code including `(async () => { ... })();`

**Q: Still getting errors after fix**
A: Check Supabase Edge Function logs for detailed error message

---

## Full Documentation

For complete troubleshooting:
- `QUICK_FIX_EDGE_FUNCTION.md` - Step-by-step fixes
- `EDGE_FUNCTION_DIAGNOSIS.md` - Detailed error analysis
- `TEST_CONNECTION.md` - Comprehensive testing guide

