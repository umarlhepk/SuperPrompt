# Troubleshooting Guide: Global Trigger Issues

## Error Messages Explained

### 1. "Chrome storage not available, using fallback"

**Cause**: Chrome storage API not accessible in current context

**Impact**: Minor - Falls back to default "Auto Detect" template

**Solution**: This is expected and harmless. The fallback works fine.

---

### 2. "⚠️ Legacy Portkey service not initialized"

**Cause**: No client-side API keys (this is GOOD for security!)

**Impact**: None if using secure client

**Solution**: Ignore this warning - it's expected when using secure client

---

### 3. "❌ Prompt refinement process failed: PortkeyAI connection failed"

**Cause**: One of these issues:
1. User not authenticated
2. Virtual key generation failed
3. Supabase Edge Functions not deployed
4. Network connectivity issue

**Solutions**:

#### Check 1: Authentication
```typescript
// User MUST be signed in via Supabase
// Check in extension popup - verify user profile shows
```

#### Check 2: Edge Functions
```bash
# Verify Edge Functions are deployed
supabase functions list

# Should show:
# - get-temp-key
# - report-usage
```

#### Check 3: Virtual Key Generation
```typescript
// Test virtual key manually
import { portkeySecureClient } from './lib/services/portkey-secure-client';

const vkResponse = await portkeySecureClient.getVirtualKey();
console.log(vkResponse);
// Should return: { success: true, virtualKey: '...', ... }
```

#### Check 4: Network
- Ensure browser can reach `https://api.portkey.ai`
- Check browser console for CORS errors
- Verify Supabase project URL is accessible

---

## Diagnostic Steps

### Step 1: Check Authentication

```javascript
// In browser console (on extension page)
chrome.storage.local.get(['supabase-auth-token'], (result) => {
  console.log('Auth token:', result);
});
```

Expected: Should show a token object with `access_token`

### Step 2: Test Secure Client

Run the test script:
```bash
cd /Users/mac/Desktop/SuperPrompt
pnpm tsx scripts/test-secure-client-connection.ts
```

Expected output:
```
🧪 === TESTING SECURE CLIENT CONNECTION ===

Test 1: Getting virtual key...
✅ Virtual key obtained successfully
   Provider: openai
   Expires: 2024-...
   Quota: {...}

Test 2: Testing chat completion...
✅ Chat completion successful
   Response: test successful

Test 3: Testing prompt refinement...
✅ Prompt refinement test successful
   Refined: ...

🎉 ALL TESTS PASSED
```

### Step 3: Check Edge Functions

```bash
# View Edge Function logs
supabase functions logs get-temp-key --project-ref YOUR_PROJECT_REF

# Test directly
curl -X POST 'https://YOUR_PROJECT.supabase.co/functions/v1/get-temp-key' \
  -H 'Authorization: Bearer YOUR_ACCESS_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"provider":"openai","expiresInHours":1}'
```

Expected: Should return virtual key JSON

### Step 4: Check Content Script

Open browser console on any website:
```javascript
// Should see these logs when double-clicking trigger:
🎭 === PERSONA-AWARE REFINEMENT (Secure Client) ===
📥 Input text: "..."
🎭 Active template: Auto Detect
🎯 Enhancement target: How to write this prompt in a better way
🔐 Using secure client with virtual keys...
```

If stopped before "Using secure client", check the previous step.

---

## Common Issues & Fixes

### Issue 1: "Not authenticated" Error

**Fix**: Sign in via extension popup
```bash
1. Open extension popup
2. Click "Sign in with Google"
3. Complete OAuth flow
4. Verify user profile shows
```

### Issue 2: Virtual Key Generation Fails

**Possible Causes**:
- Edge Function not deployed
- Supabase project credentials incorrect
- User doesn't have permission

**Fix**:
```bash
# Redeploy Edge Functions
cd supabase/functions
supabase functions deploy get-temp-key
supabase functions deploy report-usage

# Check permissions
supabase db remote exec "SELECT * FROM user_subscriptions LIMIT 1;"
```

### Issue 3: Chrome Storage Warning

**Fix**: This is expected - ignore it. The fallback template works fine.

### Issue 4: Legacy Client Warnings

**Fix**: These are expected when not using client-side API keys. Ignore them.

---

## Testing Checklist

Before reporting issues, verify:

- [ ] Extension built successfully (`pnpm build`)
- [ ] Extension loaded in Chrome
- [ ] User authenticated via Supabase
- [ ] Edge Functions deployed
- [ ] Virtual key test passes
- [ ] Browser console shows no CORS errors
- [ ] Network tab shows API calls to Portkey
- [ ] Usage stats update in popup

---

## Manual Test Procedure

1. **Build & Load**:
   ```bash
   pnpm build
   # Load .output/chrome-mv3 in Chrome
   ```

2. **Authenticate**:
   - Open extension popup
   - Sign in with Google
   - Verify profile shows

3. **Test Refinement**:
   - Navigate to any website
   - Type text in any text field
   - Double-click global trigger button
   - Check console for logs

4. **Expected Flow**:
   ```
   🚀 SuperPrompt Global Trigger - Prompt Engineering Ready
   🔄 === STARTING PROMPT REFINEMENT PROCESS ===
   🔍 Step 1: Detecting prompt text...
   ✅ Prompt text detected: ...
   ✨ Step 1.5: Applying shimmer animation...
   🎭 Step 2: Refining prompt with AI...
   🎭 === PERSONA-AWARE REFINEMENT (Secure Client) ===
   🔐 Using secure client with virtual keys...
   ✅ Received from secure client: "..."
   📊 Usage reported
   🔧 Step 3: Inserting refined prompt...
   ✅ Refined prompt inserted successfully
   🎯 Prompt refinement process completed successfully
   ```

5. **Verify**:
   - Text in field is refined
   - Undo/redo buttons appear
   - Usage stats update in popup

---

## Debug Mode

Enable verbose logging:

```typescript
// In global-trigger-service.ts, add:
console.log('DEBUG: Active template:', activeTemplate);
console.log('DEBUG: Enhancement target:', enhancementTarget);
console.log('DEBUG: User input:', userInput);

// In portkey-secure-client.ts, add:
console.log('DEBUG: Virtual key request:', { provider, expiresInHours });
console.log('DEBUG: API call:', { model, messages });
console.log('DEBUG: Usage report:', { tokensUsed, model });
```

---

## Getting Help

If issues persist, provide:

1. Browser console logs (full output)
2. Network tab showing failed requests
3. Edge Function logs from Supabase
4. Output from test script
5. Extension version/build info
6. Steps to reproduce

---

## Quick Fixes

### Reset Everything
```bash
# Rebuild
pnpm build

# Clear extension data
# In Chrome: chrome://extensions → SuperPrompt → Remove
# Then reload from .output/chrome-mv3

# Re-authenticate
# Open popup → Sign in again
```

### Force Virtual Key Refresh
```javascript
// In browser console
chrome.runtime.sendMessage({
  type: 'CLEAR_VIRTUAL_KEY_CACHE'
});
```

### Test Without Authentication
```javascript
// This should fail with "Not authenticated" - this is expected
import { portkeySecureClient } from './lib/services/portkey-secure-client';
const result = await portkeySecureClient.chatCompletion([...]);
// Expected: Error: Not authenticated - please sign in
```

---

## Success Indicators

✅ No red errors in console
✅ Green checkmarks in logs
✅ Text refined successfully
✅ Undo/redo works
✅ Usage stats increment
✅ No authentication errors

