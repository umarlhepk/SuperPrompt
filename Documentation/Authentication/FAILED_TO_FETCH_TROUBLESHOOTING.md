# Failed to Fetch Error - Troubleshooting Guide

**Error**: `TypeError: Failed to fetch` when signing in with Supabase

**Cause**: Network request to Edge Function is failing. This is usually a configuration or connectivity issue.

---

## Quick Diagnosis

### Step 1: Check Supabase URL

The extension is trying to call:
```
${VITE_SUPABASE_URL}/functions/v1/exchange-oauth-code
```

**Your actual Supabase URL**: `https://senpipxiwgpigxtxrfem.supabase.co`

**Check if your `.env` has the correct URL**:

```bash
grep VITE_SUPABASE_URL .env
```

Should show:
```bash
VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co
```

**If it shows a different URL** → That's your problem!

---

## Common Causes & Fixes

### ❌ Issue 1: Wrong Supabase URL in `.env`

**Symptom**: Extension calls wrong Supabase project URL

**Fix**:

1. **Update `.env` file**:
   ```bash
   VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co
   ```

2. **Rebuild extension**:
   ```bash
   pnpm build
   ```

3. **Reload extension** in Chrome

---

### ❌ Issue 2: Environment Variable Not Set

**Symptom**: Extension uses hardcoded fallback URL (wrong project)

**Fix**:

1. **Check if `.env` exists**:
   ```bash
   ls -la .env
   ```

2. **If missing, create it**:
   ```bash
   echo "VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co" >> .env
   echo "VITE_SUPABASE_ANON_KEY=your-anon-key" >> .env
   ```

3. **Rebuild**:
   ```bash
   pnpm build
   ```

---

### ❌ Issue 3: CORS Error (Less Common)

**Symptom**: Network request blocked by browser

**Check**: Open Chrome DevTools → Network tab → Look for CORS error

**Fix**: Edge Function should already have CORS headers. If not, verify the function is deployed correctly.

---

### ❌ Issue 4: Network Connectivity

**Symptom**: Can't reach Supabase servers

**Test**:

```bash
# Test if Supabase URL is reachable
curl -I https://senpipxiwgpigxtxrfem.supabase.co/functions/v1/exchange-oauth-code
```

**Should return**: `405 Method Not Allowed` (means endpoint exists, just needs POST)

**If connection refused**: Check your internet connection or firewall

---

### ❌ Issue 5: Extension Permissions

**Symptom**: Chrome blocks the request

**Check manifest permissions** in `wxt.config.ts`:

```typescript
host_permissions: [
  "https://*.supabase.co/*",  // ← Must include this
  // ...
]
```

**Fix**: Already configured correctly. If still failing, check Chrome extension permissions in `chrome://extensions/`.

---

## Step-by-Step Fix

### 1. Verify Environment Variables

```bash
# Check .env file
cat .env | grep SUPABASE
```

Should show:
```bash
VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**If wrong or missing**:

```bash
# Update .env
echo "VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co" > .env
echo "VITE_SUPABASE_ANON_KEY=your-actual-anon-key" >> .env
```

---

### 2. Rebuild Extension

```bash
pnpm build
```

---

### 3. Verify Built Extension Has Correct URL

```bash
# Check the built background script
grep -o "senpipxiwgpigxtxrfem" .output/chrome-mv3/background.js | head -1
```

**Should find**: The project ID in the built code

**If not found**: Environment variable wasn't picked up during build

---

### 4. Reload Extension

1. Go to `chrome://extensions/`
2. Find your extension
3. Click **Reload** icon
4. Test sign-in again

---

### 5. Check Console Logs

Open extension popup → Right-click → Inspect → Console tab

**Look for**:
```
🔄 Calling Edge Function to exchange code (server-side)...
```

**Then check Network tab**:
- Find request to `exchange-oauth-code`
- Check Status code:
  - `200` = Success ✅
  - `404` = Wrong URL ❌
  - `500` = Edge Function error ❌
  - `Failed` = Network/CORS issue ❌

---

## Debugging Commands

### Test Edge Function Directly

```bash
# Test if Edge Function is accessible
curl -X POST https://senpipxiwgpigxtxrfem.supabase.co/functions/v1/exchange-oauth-code \
  -H "Content-Type: application/json" \
  -H "apikey: YOUR_ANON_KEY" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{"code":"test","codeVerifier":"test","redirectUri":"test"}'
```

**Expected response**:
- `400` with error message = Function is working (just needs valid params)
- `500` with "Server configuration error" = Secrets not set
- Connection refused = Network issue

---

### Check Built Extension Configuration

```bash
# Extract Supabase URL from built extension
node -e "
  const fs = require('fs');
  const bg = fs.readFileSync('.output/chrome-mv3/background.js', 'utf8');
  const match = bg.match(/senpipxiwgpigxtxrfem|viewbqiflcsrjltctnpa/);
  console.log('Found URL:', match ? match[0] : 'NOT FOUND');
"
```

**Should show**: `senpipxiwgpigxtxrfem` (your actual project)

**If shows**: `viewbqiflcsrjltctnpa` → Wrong URL in build!

---

## Complete Fix Checklist

- [ ] `.env` file exists and has correct `VITE_SUPABASE_URL`
- [ ] `.env` file has correct `VITE_SUPABASE_ANON_KEY`
- [ ] Rebuilt extension: `pnpm build`
- [ ] Verified built code has correct URL
- [ ] Reloaded extension in Chrome
- [ ] Tested sign-in and checked console logs
- [ ] Checked Network tab for actual request URL

---

## Expected Console Output (Success)

```
🔐 Starting Direct Google OAuth for Chrome Extension...
📍 Redirect URI: https://xxxxx.chromiumapp.org
🌐 Launching Chrome web auth flow...
✅ Got redirect URL from OAuth flow
✅ Got authorization code from Google
🔄 Calling Edge Function to exchange code (server-side)...
✅ Edge Function returned Supabase session
✅ Supabase session created
✅ Auth session stored via Plasmo storage
```

---

## Expected Console Output (Failed to Fetch)

```
🔐 Starting Direct Google OAuth for Chrome Extension...
📍 Redirect URI: https://xxxxx.chromiumapp.org
🌐 Launching Chrome web auth flow...
✅ Got redirect URL from OAuth flow
✅ Got authorization code from Google
🔄 Calling Edge Function to exchange code (server-side)...
❌ Supabase sign in failed TypeError: Failed to fetch
```

**This means**: The fetch request itself failed (before even getting a response).

---

## Network Tab Analysis

Open DevTools → Network tab → Filter: `exchange-oauth-code`

### Success Case
- **Status**: `200 OK`
- **Request URL**: `https://senpipxiwgpigxtxrfem.supabase.co/functions/v1/exchange-oauth-code`
- **Response**: JSON with `session` object

### Wrong URL Case
- **Status**: `404 Not Found`
- **Request URL**: `https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/exchange-oauth-code` (wrong!)
- **Response**: `404 Not Found`

### Network Error Case
- **Status**: `(failed)` or `ERR_FAILED`
- **Request URL**: Correct URL
- **Response**: None (request never completed)

---

## Still Not Working?

### Check Edge Function Logs

```bash
npx supabase functions logs exchange-oauth-code --limit 20
```

**If no logs appear**: Request never reached the function (network/URL issue)

**If logs show errors**: Function received request but failed (check error message)

---

### Verify Extension Can Make Network Requests

Test with a simple fetch in extension console:

```javascript
// In extension background script console
fetch('https://senpipxiwgpigxtxrfem.supabase.co/functions/v1/exchange-oauth-code', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': 'YOUR_ANON_KEY'
  },
  body: JSON.stringify({ test: true })
}).then(r => console.log('Status:', r.status)).catch(e => console.error('Error:', e));
```

**If this fails**: Network/permissions issue

**If this works**: Issue is in the OAuth flow code

---

## Related Files

- **Background Script**: `entrypoints/background.ts` (line 548-563)
- **Config**: `wxt.config.ts` (line 77 - Supabase URL)
- **Environment**: `.env` (must have correct URL)
- **Edge Function**: `supabase/functions/exchange-oauth-code/index.ts`

---

## Quick Reference

| Issue | Symptom | Fix |
|-------|---------|-----|
| Wrong URL | 404 error | Update `.env` → Rebuild |
| Missing .env | Uses fallback URL | Create `.env` with correct URL |
| Network error | Failed to fetch | Check internet/firewall |
| CORS error | Blocked by browser | Check manifest permissions |
| Function error | 500 error | Check Edge Function logs |

---

**Last Updated**: November 2025  
**Status**: ✅ Comprehensive troubleshooting guide

