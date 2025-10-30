# 🔬 Research-Based OAuth Fix for Chrome Extension

## 🎯 Root Cause Found

Based on web research and multiple sources, **"Authorization page could not be loaded"** in Chrome extensions happens because of **incorrect OAuth client type configuration**.

---

## ⚠️ Critical Discovery

**For `chrome.identity.launchWebAuthFlow()`, you MUST use a "Web Application" OAuth client, NOT "Chrome Extension" client type!**

This is counterintuitive but confirmed by multiple sources:
- [Google Cloud Community](https://www.googlecloudcommunity.com/gc/Community-Hub/How-to-overcome-redirect-uri-mismatch-on-Oauth-2-0-for-a-Chrome/m-p/788356)
- [Supabase GitHub Discussions](https://github.com/orgs/supabase/discussions/33014)
- Chrome Identity API best practices 2024

---

## 🛠️ Complete Fix (Step by Step)

### Step 1: Create NEW Web Application OAuth Client

1. **Open Google Cloud Console:**
   https://console.cloud.google.com/apis/credentials

2. **Create Credentials → OAuth 2.0 Client ID**

3. **Select Application Type:** **"Web application"** ✅
   - ❌ NOT "Chrome Extension"
   - ❌ NOT "Chrome App"

4. **Name:** "SuperPrompt Extension Web Auth"

5. **Authorized JavaScript origins:**
   ```
   https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
   ```

6. **Authorized redirect URIs:**
   Add BOTH of these (important!):
   ```
   https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
   https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org/oauth-callback.html
   ```

   ⚠️ **Key points:**
   - NO trailing slash on the first one
   - WITH `/oauth-callback.html` on the second one
   - Exact extension ID: `cjcmhadgefpbdehdocldgonhnleabibc`

7. **Click "Create"**

8. **Copy the NEW Client ID** (you'll need this)

---

### Step 2: Configure Supabase

1. **Open Supabase Dashboard:**
   https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers

2. **Find "Google" provider and click "Edit"**

3. **Update Google OAuth credentials:**
   - **Client ID:** Paste the NEW Web Application Client ID from Step 1
   - **Client Secret:** Paste the NEW Client Secret from Step 1
   - **Authorized Client IDs:** Leave empty (not needed for web flow)

4. **Click "Save"**

5. **Go to URL Configuration:**
   https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/url-configuration

6. **Add Redirect URLs** (if not already there):
   ```
   https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org/**
   https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org/oauth-callback.html
   ```

   The `/**` wildcard allows any path under your extension domain.

7. **Click "Save"**

---

### Step 3: Update Extension Environment Variables

1. **Update `.env` file:**
   ```bash
   VITE_GOOGLE_CLIENT_ID="YOUR_NEW_WEB_APPLICATION_CLIENT_ID_HERE"
   ```

2. **Make sure to use the NEW Web Application Client ID**, not the old Chrome Extension one

---

### Step 4: Rebuild and Test

```bash
# Rebuild extension
npm run build

# Reload extension in Chrome
# Go to chrome://extensions
# Click refresh icon on your extension

# Test sign-in
# Open popup → Click "Sign In"
```

---

## 📊 Why This Works

| Issue | Old Setup (Chrome Extension client) | New Setup (Web Application client) |
|-------|-------------------------------------|-------------------------------------|
| Client Type | Chrome Extension | ✅ Web Application |
| Works with launchWebAuthFlow | ❌ No | ✅ Yes |
| Redirect URI | Auto-generated | Manual configuration |
| CORS Issues | ❌ Yes | ✅ No |
| "Authorization page could not be loaded" | ❌ Yes | ✅ Fixed |

---

## 🔍 What the Improved Logging Will Show

After rebuilding, open the extension console and try signing in. You'll now see:

```
🔗 OAuth URL: https://accounts.google.com/o/oauth2/v2/auth?...
🌐 Launching Chrome web auth flow...
```

If it still fails, the detailed error will show:
```
❌ Chrome Identity Error Details: {
  message: "...",
  error: {...},
  fullError: "..."
}
```

Share these logs if it still doesn't work!

---

## 🎯 Expected Behavior After Fix

1. Click "Sign In" in extension popup
2. OAuth popup opens with Google sign-in page ✅
3. Select your Google account
4. Popup shows "nueway.ai wants to access..."
5. Click "Allow"
6. Popup closes automatically
7. Extension shows: "Signed in as [your email]" ✅

---

## 🐛 Common Issues After Applying Fix

### Issue: Still getting "Authorization page could not be loaded"

**Check:**
1. ✅ Did you create a **"Web Application"** client (not Chrome Extension)?
2. ✅ Did you add BOTH redirect URIs to Google Console?
3. ✅ Did you update Supabase with the NEW client ID?
4. ✅ Did you update `.env` with the NEW client ID?
5. ✅ Did you rebuild the extension?
6. ✅ Did you reload the extension in Chrome?

### Issue: "redirect_uri_mismatch"

**Check:**
1. Extension ID is correct: `cjcmhadgefpbdehdocldgonhnleabibc`
2. Both redirect URIs are in Google Console
3. No typos in the URLs
4. No extra spaces or trailing slashes (except where specified)

### Issue: "invalid_client"

**Check:**
1. You updated Supabase's Google provider with the NEW client ID and secret
2. Supabase changes saved (wait 1-2 minutes for propagation)

---

## 📖 Sources

Research sources that confirm this approach:
1. [Google Cloud Community - redirect_uri_mismatch fix](https://www.googlecloudcommunity.com/gc/Community-Hub/How-to-overcome-redirect-uri-mismatch-on-Oauth-2-0-for-a-Chrome/m-p/788356)
2. [Supabase GitHub - Chrome Extension Auth](https://github.com/orgs/supabase/discussions/33014)
3. [Chrome Identity API Documentation](https://developer.chrome.com/docs/extensions/reference/identity/)
4. [Supabase Auth Troubleshooting](https://supabase.com/docs/guides/troubleshooting/oauth-sign-in-isnt-redirecting-on-the-server-side-ShGMtr)

---

## ✅ Checklist

Complete these in order:

- [ ] Create NEW "Web Application" OAuth client in Google Console
- [ ] Add both redirect URIs to Google Console
- [ ] Update Supabase Google provider with NEW credentials
- [ ] Add redirect URLs to Supabase URL configuration
- [ ] Update `.env` with NEW client ID
- [ ] Rebuild extension (`npm run build`)
- [ ] Reload extension in Chrome
- [ ] Test sign-in flow
- [ ] Check console logs for detailed errors (if any)

---

**After completing all steps, test the sign-in flow and share the console logs!** 🚀

