# 🔧 Google OAuth Configuration - Final Fix

## 🎯 What Changed

Based on your logs, the issue was:
- Supabase OAuth URL redirects to Supabase first (`/auth/v1/callback`)
- Chrome's `launchWebAuthFlow` can ONLY capture `chromiumapp.org` URLs
- **Solution:** Go directly to Google, bypass Supabase's OAuth URL generation

---

## ✅ New Approach

**Direct Google OAuth Flow:**
```
Extension → Google OAuth → Extension (chromiumapp.org) → Google tokens → Supabase sign-in
```

**Benefits:**
- ✅ Chrome can capture the redirect
- ✅ No intermediate Supabase callback
- ✅ Uses PKCE for security (no client_secret needed in extension)
- ✅ Works with Web Application OAuth client

---

## 🔧 Google Console Configuration

### 1. Go to Google Cloud Console
https://console.cloud.google.com/apis/credentials

### 2. Edit Your Web Application OAuth Client

**Authorized redirect URIs** - Add ONLY this one:
```
https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
```

**Important:**
- ✅ Use `chromiumapp.org` (no `/oauth-callback.html` path)
- ✅ NO trailing slash
- ✅ HTTPS protocol
- ✅ Exact extension ID

### 3. Configure for PKCE (Optional but Recommended)

Since we're using PKCE, you don't need to use the client_secret in the extension code.

**How PKCE works:**
1. Extension generates random `code_verifier`
2. Extension creates SHA-256 hash → `code_challenge`
3. Google OAuth uses `code_challenge` instead of `client_secret`
4. Extension proves it has `code_verifier` when exchanging tokens
5. No secrets exposed in extension code! ✅

---

## 🔧 Supabase Configuration

### 1. Google Provider Settings

Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers

**Google Provider:**
- **Client ID:** Your Web Application Client ID from Google Console
- **Client Secret:** Your Client Secret (used by Supabase server-side only)
- **Authorized Client IDs:** Leave empty

**Save**

### 2. Redirect URLs (NOT needed for this approach)

Since we're bypassing Supabase's OAuth URL generation, you DON'T need to add the `chromiumapp.org` URL to Supabase's redirect URLs.

The flow is:
1. Google → Extension (directly)
2. Extension → Google token exchange
3. Extension → Supabase `signInWithIdToken()` (ID token only, no redirect involved)

---

## 🔍 What The New Flow Does

### 1. **Direct Google OAuth**
```typescript
const googleAuthUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
// Parameters:
// - client_id: Your Google OAuth client ID
// - redirect_uri: https://your-extension-id.chromiumapp.org
// - response_type: code
// - scope: openid email profile
// - code_challenge: PKCE challenge
```

### 2. **Chrome Captures Redirect**
```
Google redirects to: https://extension-id.chromiumapp.org?code=AUTH_CODE
Chrome's launchWebAuthFlow captures this ✅
```

### 3. **Exchange Code for Tokens**
```typescript
// Exchange with Google (using PKCE verifier)
POST https://oauth2.googleapis.com/token
Body: {
  code: AUTH_CODE,
  client_id: YOUR_CLIENT_ID,
  redirect_uri: chromiumapp.org URL,
  grant_type: 'authorization_code',
  code_verifier: PKCE_VERIFIER  // No client_secret needed!
}
```

### 4. **Sign in to Supabase**
```typescript
supabase.auth.signInWithIdToken({
  provider: 'google',
  token: id_token  // From Google's response
})
```

---

## ✅ Checklist

- [ ] Google Console: Web Application OAuth client configured
- [ ] Google Console: Redirect URI = `https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org`
- [ ] Supabase: Google provider configured with client ID & secret
- [ ] Extension rebuilt: `npm run build`
- [ ] Extension reloaded in Chrome
- [ ] Test sign-in flow

---

## 🧪 Testing

### 1. Reload Extension
```
chrome://extensions → Refresh your extension
```

### 2. Open Console
On `chrome://extensions`:
- Click "service worker" under your extension
- Background console opens

### 3. Test Sign-In
- Open extension popup
- Click "Sign In"
- Watch console logs:

**Expected logs:**
```
🔐 Starting Direct Google OAuth for Chrome Extension...
📋 Using Direct Google OAuth (bypassing Supabase URL generation)
📍 Extension ID: cjcmhadgefpbdehdocldgonhnleabibc
📍 Redirect URI: https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
🔗 Direct Google OAuth URL: https://accounts.google.com/...
🌐 Launching Chrome web auth flow...
✅ Got redirect URL from OAuth flow
✅ Got authorization code from Google
🔄 Exchanging code with Google for tokens...
✅ Got tokens from Google
🔄 Signing in to Supabase with Google ID token...
✅ Supabase session created
```

---

## 🐛 Troubleshooting

### Issue: "redirect_uri_mismatch"
**Fix:** Make sure the redirect URI in Google Console is EXACTLY:
```
https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
```
No trailing slash, no path, exact extension ID.

### Issue: "invalid_client"
**Fix:** Verify:
1. Client ID in `.env` matches Google Console
2. Client ID in Supabase matches Google Console
3. No typos

### Issue: Token exchange fails
**Fix:** This might happen if PKCE is not properly supported. Check console logs for the exact error.

---

## 📖 Why This Works

| Previous Approach | New Approach |
|-------------------|--------------|
| Supabase generates OAuth URL | Extension generates Google URL ✅ |
| Google → Supabase → Extension | Google → Extension directly ✅ |
| Chrome can't capture Supabase URL | Chrome captures extension URL ✅ |
| Complex redirect chain | Simple direct flow ✅ |
| "Authorization page could not be loaded" | Should work! ✅ |

---

**Rebuild the extension and test! Share console logs if you see any errors.** 🚀

