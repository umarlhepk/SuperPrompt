# Authentication & API Troubleshooting Guide

**Last Updated:** November 22, 2025  
**Version:** 1.0.0

## Quick Summary

This guide helps you resolve common authentication and API errors in the NuePrompt Chrome extension.

---

## Common Errors & Solutions

### 1. ❌ Chrome storage not available, using fallback

**What it means:**
The extension cannot access Chrome's storage API, which is required for authentication.

**Why it happens:**
- Extension not properly loaded
- Running in an incompatible context (e.g., incognito mode without permission)
- Browser API restrictions

**Solutions:**
1. **Reload the extension:**
   - Go to `chrome://extensions/`
   - Find "NuePrompt"
   - Click the refresh icon
   - Try again

2. **Check extension permissions:**
   - Ensure the extension has "storage" permission
   - Check if incognito mode is enabled (if needed)

3. **Reinstall the extension:**
   - Remove the extension
   - Rebuild: `npm run build`
   - Load the extension from `.output/chrome-mv3`

---

### 2. ❌ Error getting virtual key: Error: Not authenticated - please sign in

**What it means:**
You're trying to use prompt refinement without being signed in.

**Why it happens:**
- No active user session
- Session expired
- Storage cleared

**Solutions:**
1. **Sign in to the extension:**
   - Click the extension icon in your browser toolbar
   - Click "Sign in with Google"
   - Complete the OAuth flow
   - Try prompt refinement again

2. **If sign-in fails:**
   - Check your internet connection
   - Ensure you're using a valid Google account
   - Check browser console for detailed errors
   - Try signing out and back in

3. **Check session status:**
   ```javascript
   // In browser console:
   chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, console.log)
   ```

---

### 3. ❌ Request error: Error: Not authenticated - please sign in

**What it means:**
The API request failed because there's no valid authentication session.

**Why it happens:**
- Same as error #2
- Session was cleared during the request
- Token expired mid-request

**Solutions:**
- Follow the same steps as error #2
- If the problem persists, clear extension data:
  ```javascript
  // In browser console:
  chrome.storage.local.clear()
  ```
  Then sign in again.

---

### 4. ❌ Secure client refinement failed: Error: Not authenticated - please sign in

**What it means:**
The secure Portkey client couldn't get a virtual API key because you're not authenticated.

**Why it happens:**
- No active session
- Session expired
- Storage access failed

**Solutions:**
1. **Sign in first** (see error #2 solutions)
2. **Check authentication status:**
   - Open extension popup
   - Verify you see your profile/email
   - If not, sign in again

---

### 5. ❌ Prompt refinement process failed: Error: Not authenticated - please sign in

**What it means:**
The entire prompt refinement pipeline failed due to authentication issues.

**Why it happens:**
- Combination of the above authentication errors
- Session lost during processing

**Solutions:**
1. **Complete authentication flow:**
   - Sign out completely
   - Sign in again
   - Wait for confirmation
   - Try prompt refinement

2. **Verify extension setup:**
   - Check that environment variables are set
   - Verify Supabase connection
   - Check Edge Function deployment

---

### 6. ❌ Request error: Error: Portkey API error: 401 {"status":"failure","message":"Invalid API Key"}

**What it means:**
The virtual API key is invalid or expired.

**Why it happens:**
- Virtual key expired
- Edge Function returned invalid key
- Portkey configuration issue
- Network error during key generation

**Solutions:**
1. **Refresh your session:**
   - Sign out
   - Sign in again
   - This will generate a new virtual key

2. **Check Edge Function:**
   ```bash
   # Test the Edge Function
   cd supabase
   supabase functions serve get-temp-key
   ```

3. **Verify Portkey configuration:**
   - Check that `PORTKEY_API_KEY` is set in Supabase secrets
   - Verify virtual keys are being created in Portkey dashboard

4. **Clear virtual key cache:**
   ```javascript
   // In browser console (if you have access to the service):
   portkeySecureClient.clearCache()
   ```

---

### 7. ❌ Secure client refinement failed: Error: Portkey API error: 401

**What it means:**
The Portkey API rejected the request due to authentication failure.

**Why it happens:**
- Same as error #6
- Virtual key was revoked
- Portkey service issue

**Solutions:**
- Follow the same steps as error #6
- If problem persists, check Portkey dashboard for service status

---

## Prevention Tips

### Best Practices

1. **Stay signed in:**
   - The extension will automatically refresh your session
   - Don't manually clear browser storage

2. **Check before using:**
   - Open the extension popup to verify you're signed in
   - Look for your profile picture/email

3. **Handle errors gracefully:**
   - If you see an auth error, sign in immediately
   - Don't retry multiple times without signing in

4. **Monitor session status:**
   - Sessions expire after 1 hour of inactivity
   - The extension will attempt auto-refresh
   - Manual sign-in may be required

---

## Debug Mode

### Enable Debug Logging

1. **Open browser console** (F12)
2. **Filter by "SuperPrompt" or "🔑"**
3. **Look for detailed error messages**

### Useful Debug Commands

```javascript
// Check authentication status
chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, console.log)

// Test virtual key generation
chrome.runtime.sendMessage({ type: 'GET_VIRTUAL_KEY' }, console.log)

// Check storage
chrome.storage.local.get('auth_session', console.log)

// Clear all data (use with caution!)
chrome.storage.local.clear()
```

---

## Architecture Overview

### How Authentication Works

1. **User clicks "Sign in with Google"**
2. **OAuth flow completes** → Supabase session created
3. **Session stored** in Chrome storage
4. **When using prompt refinement:**
   - Extension requests virtual key from Edge Function
   - Edge Function validates session
   - Edge Function creates temporary Portkey virtual key
   - Virtual key used for API requests
   - Usage tracked in database

### Key Components

- **AuthManager** (`lib/auth-manager.ts`): Manages authentication state
- **StorageManager** (`lib/storage.ts`): Handles Chrome storage
- **PortkeySecureClient** (`lib/services/portkey-secure-client.ts`): Makes secure API calls
- **Background Script** (`entrypoints/background.ts`): Handles OAuth and session management
- **Edge Function** (`supabase/functions/get-temp-key/index.ts`): Generates virtual keys

---

## Still Having Issues?

### Check These Files

1. **Environment variables** (`.env`):
   ```bash
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   VITE_GOOGLE_CLIENT_ID=your_client_id
   VITE_EXTENSION_KEY=your_extension_key
   ```

2. **Supabase Edge Function secrets**:
   ```bash
   supabase secrets list
   # Should include: PORTKEY_API_KEY, GOOGLE_CLIENT_SECRET
   ```

3. **Extension manifest** (`.output/chrome-mv3/manifest.json`):
   - Check permissions include "storage", "identity"
   - Verify OAuth2 client_id is set

### Get Help

1. **Check console logs** for detailed error messages
2. **Review authentication documentation** in `Documentation/Authentication/`
3. **Test with minimal setup** using test scripts in `scripts/`

---

## Related Documentation

- [Authentication System](./authentication-system.md)
- [OAuth Popup Fix](./OAUTH_POPUP_FIX.md)
- [Session Persistence Issues](./SESSION_PERSISTENCE_ISSUES.md)
- [Quick Summary](./QUICK_SUMMARY.md)

---

**Remember:** Most authentication errors can be resolved by signing out and back in. If that doesn't work, check your environment configuration and Edge Function deployment.





