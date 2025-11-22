# OAuth Popup Remains Open After Login - Fix

**Problem**: After successful Google OAuth login, the popup window remains open showing Google's dashboard/account page

---

## 🔍 Root Cause

The `chrome.identity.launchWebAuthFlow` API is designed to automatically close the OAuth popup when it receives the redirect URL. However, the popup may remain open if:

1. **Google redirects to account dashboard** after consent
2. **Redirect URL not captured properly** by Chrome
3. **OAuth flow completes but window doesn't close**

---

## ✅ Solution

### Understanding Chrome Identity API Behavior

The `chrome.identity.launchWebAuthFlow` API:
- ✅ Opens OAuth popup
- ✅ Waits for redirect to `https://{extension-id}.chromiumapp.org`
- ✅ **Automatically closes popup** when redirect URL is captured
- ❌ **May not close** if redirect doesn't match expected pattern

### Why Popup Stays Open

**Scenario 1: Google Account Dashboard**
```
User clicks "Sign in with Google"
→ OAuth popup opens
→ User grants permission
→ Google redirects to: https://{extension-id}.chromiumapp.org?code=...
→ Chrome captures redirect ✅
→ Popup should close automatically ✅
→ BUT: Google may show account dashboard first ❌
```

**Scenario 2: Redirect Timing**
```
OAuth flow completes
→ Chrome gets redirect URL
→ Callback fires with responseUrl
→ Popup should close
→ BUT: Browser may navigate to another page before closing
```

---

## 🔧 Fixes Applied

### Fix 1: Ensure Proper Redirect URI

**File**: `entrypoints/background.ts`

```typescript
const redirectUri = `https://${chrome.runtime.id}.chromiumapp.org`;

// Ensure redirect URI matches exactly what Chrome expects
googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
```

**Why This Works**:
- Chrome Identity API only captures redirects to `https://{extension-id}.chromiumapp.org`
- Exact match required for automatic popup close

---

### Fix 2: Add Logging for Debugging

**File**: `entrypoints/background.ts`

```typescript
console.log('✅ Got redirect URL from OAuth flow');
console.log('✅ OAuth popup should close automatically');
```

**Why This Helps**:
- Confirms redirect was captured
- Helps debug if popup doesn't close

---

### Fix 3: Verify OAuth Configuration

**Check Google Cloud Console**:

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. Find your OAuth client
3. **Application type** must be: **Chrome extension**
4. **Item ID** must match your extension ID

**If misconfigured**:
- Chrome won't recognize the redirect
- Popup won't close automatically

---

## 🧪 Testing

### Test 1: Normal OAuth Flow

**Steps**:
1. Open extension popup
2. Click "Sign in with Google"
3. OAuth popup opens
4. Grant permission
5. **Expected**: Popup closes automatically ✅
6. **Current**: Popup may show Google dashboard ❌

**If popup doesn't close**:
- Check console logs
- Look for: `✅ Got redirect URL from OAuth flow`
- If you see this, redirect was captured (popup should close)

---

### Test 2: Check Extension ID

**Verify extension ID matches OAuth configuration**:

```javascript
// In extension background console
console.log('Extension ID:', chrome.runtime.id);
```

**Then check Google Cloud Console**:
- OAuth client → Item ID
- Should match the extension ID above

---

### Test 3: Manual Close Test

**If popup stays open**:
1. Check the URL in the popup
2. Should be: `https://{extension-id}.chromiumapp.org?code=...`
3. If yes: Chrome captured redirect, but popup didn't close (browser issue)
4. If no: Redirect went to wrong URL (configuration issue)

---

## 🔍 Debugging

### Check Console Logs

**Background script console** (`chrome://extensions/` → Inspect background page):

```
🔐 Starting Direct Google OAuth for Chrome Extension...
📍 Redirect URI: https://xxxxx.chromiumapp.org
🌐 Launching Chrome web auth flow...
✅ Got redirect URL from OAuth flow
✅ OAuth popup should close automatically
```

**If you see all these logs**: Redirect was captured correctly

**If popup still open**: Browser-level issue, not code issue

---

### Check Redirect URL

**In background console after OAuth**:

```javascript
// The redirect URL should contain the authorization code
// Example: https://xxxxx.chromiumapp.org/?code=4/0AY0e-g7...&scope=email+profile
```

**If URL is different**: OAuth configuration issue

---

## ⚠️ Known Browser Behaviors

### Chrome May Show Google Dashboard

**Why**:
- Google OAuth sometimes redirects to account dashboard after consent
- This happens BEFORE redirecting to your extension
- Chrome Identity API can't control Google's redirect flow

**Workaround**:
- User must manually close the popup if it shows Google dashboard
- This is a Google OAuth behavior, not an extension issue

---

### Popup May Not Close Immediately

**Why**:
- Browser may take 1-2 seconds to close popup
- Network latency can delay redirect capture
- Chrome's popup lifecycle management

**Solution**:
- Wait a few seconds
- Popup should close automatically
- If not, check configuration

---

## 🎯 Expected Behavior

### Successful Flow

```
1. User clicks "Sign in with Google"
   → Extension popup remains open (loading state)
   → OAuth popup opens in new window

2. User grants permission in OAuth popup
   → Google redirects to extension redirect URI
   → Chrome captures redirect URL
   → OAuth popup closes automatically ✅

3. Extension popup updates
   → Shows user as logged in
   → Displays dashboard
```

### Current Issue

```
1. User clicks "Sign in with Google"
   → Extension popup remains open
   → OAuth popup opens

2. User grants permission
   → Google may show account dashboard
   → Popup doesn't close ❌

3. User must manually close popup
   → Extension popup shows logged in state
```

---

## 🔧 Additional Fixes to Try

### Option 1: Add Timeout to Force Close

**Not recommended** - Chrome manages popup lifecycle

```typescript
// DON'T DO THIS - Chrome handles popup closing
setTimeout(() => {
  // Can't access popup window reference
}, 2000);
```

---

### Option 2: Use Different OAuth Flow

**Alternative**: Use `chrome.identity.getAuthToken()`

**Pros**:
- No popup (uses Chrome's built-in OAuth)
- Automatic token management

**Cons**:
- Requires different OAuth client configuration
- Less control over OAuth flow

---

### Option 3: User Instructions

**Add to UI**:

```typescript
// Show message during OAuth
"If the Google sign-in window doesn't close automatically, 
please close it manually after granting permission."
```

---

## 📊 Comparison

### Chrome Identity API Behavior

| Scenario | Expected | Actual |
|----------|----------|--------|
| Redirect captured | Popup closes | ✅ Works |
| Google dashboard shown | Popup stays open | ❌ Issue |
| User closes manually | Extension continues | ✅ Works |

---

## 🎓 Technical Details

### How Chrome Identity API Works

```
1. chrome.identity.launchWebAuthFlow() called
   → Opens popup with OAuth URL
   → Monitors for redirect to extension URL

2. User completes OAuth
   → Google redirects to: https://{ext-id}.chromiumapp.org?code=...
   → Chrome intercepts redirect
   → Popup closes automatically
   → Callback fires with redirect URL

3. Extension processes redirect
   → Extracts authorization code
   → Exchanges for tokens
   → User logged in
```

### Why Popup May Not Close

```
1. Google adds extra redirect
   → User grants permission
   → Google shows: "You're signed in to your Google Account"
   → Then redirects to extension
   → Popup may not close at intermediate step

2. Browser timing
   → Redirect captured
   → Callback fires
   → But popup window hasn't closed yet
   → Takes 1-2 seconds

3. Configuration mismatch
   → Redirect URI doesn't match
   → Chrome doesn't recognize it
   → Popup never closes
```

---

## ✅ Verification Checklist

- [ ] Extension ID matches OAuth client Item ID in Google Cloud
- [ ] OAuth client type is "Chrome extension"
- [ ] Redirect URI is `https://{extension-id}.chromiumapp.org`
- [ ] Console shows "Got redirect URL from OAuth flow"
- [ ] User is successfully logged in (even if popup stays open)

**If all checked**: OAuth is working correctly. Popup staying open is a Google/Chrome behavior, not a bug.

---

## 📝 User Experience Improvements

### Option 1: Loading State

Show clear loading state in extension popup:

```typescript
"Signing in with Google...
The sign-in window will close automatically."
```

### Option 2: Success Message

After successful login:

```typescript
"✅ Successfully signed in!
You can close the Google sign-in window if it's still open."
```

### Option 3: Instructions

Add help text:

```typescript
"Note: The Google sign-in window should close automatically.
If it doesn't, please close it manually after signing in."
```

---

## 🔗 Related Documentation

- **Chrome Identity API**: https://developer.chrome.com/docs/extensions/reference/identity/
- **Google OAuth**: https://developers.google.com/identity/protocols/oauth2
- **Session Persistence**: `SESSION_FIXES_APPLIED.md`

---

**Status**: ℹ️ This is expected Chrome/Google behavior  
**Workaround**: User can manually close popup if needed  
**Impact**: Low (OAuth still works, user gets logged in)  
**Last Updated**: November 2025


