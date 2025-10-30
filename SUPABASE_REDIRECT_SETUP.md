# 🔧 Supabase Redirect URL Setup

## ⚠️ Critical Step: Add Chrome Extension Redirect URL to Supabase

Your extension ID is: **`cjcmhadgefpbdehdocldgonhnleabibc`**

You need to add the Chrome extension redirect URL to your Supabase project's allowed redirect URLs.

---

## 📋 Steps

### 1. Open Supabase Dashboard
Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa

### 2. Navigate to Authentication Settings
1. Click on **"Authentication"** in the left sidebar
2. Click on **"URL Configuration"**

### 3. Add Redirect URL
In the **"Redirect URLs"** section, add:

```
https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org/oauth-callback.html
```

**Important:** Make sure to include the `/oauth-callback.html` path!

### 4. Your Full Redirect URLs List Should Be:
```
https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org/oauth-callback.html
https://viewbqiflcsrjltctnpa.supabase.co/auth/v1/callback
```

(You might have other URLs too - that's fine, just make sure the chromiumapp.org one is included)

### 5. Save Changes
Click **"Save"** at the bottom of the page.

---

## 🔍 Alternative: Using Supabase CLI (If You Prefer)

If you have Supabase CLI installed:

```bash
# Login to Supabase
npx supabase login

# Link your project
npx supabase link --project-ref viewbqiflcsrjltctnpa

# Check current auth config
npx supabase secrets list
```

Then manually add the redirect URL via the dashboard (CLI doesn't support this directly).

---

## ✅ After Adding the Redirect URL

### 1. Rebuild Extension
```bash
npm run build
```

### 2. Reload Extension in Chrome
1. Go to `chrome://extensions`
2. Click refresh icon on your extension

### 3. Test Sign In
1. Open extension popup
2. Click "Sign In"
3. Should open Google OAuth
4. Select your account
5. Should redirect back and sign you in! ✅

---

## 🎯 How This New Approach Works

1. **Supabase generates the OAuth URL** (with proper Google client config)
2. **Chrome opens OAuth in popup** via `launchWebAuthFlow()`
3. **Google redirects to your chromiumapp.org URL** after auth
4. **Supabase receives the auth code** from the callback
5. **Supabase exchanges code for session** automatically
6. **Extension gets authenticated session** ✅

**Benefits:**
- ✅ Works without Chrome sign-in required
- ✅ Uses Supabase's OAuth URL generation (handles Google client config automatically)
- ✅ Proper PKCE flow for security
- ✅ Automatic token refresh via Supabase

---

## 🐛 Common Issues

### Issue: "redirect_uri_mismatch" error
**Solution:** Make sure you added the EXACT URL including `/oauth-callback.html`

### Issue: "invalid redirect" error
**Solution:** Wait 1-2 minutes after saving in Supabase dashboard for changes to propagate

### Issue: "Authorization page could not be loaded"
**Solution:** 
1. Check that the redirect URL is saved in Supabase
2. Make sure your Google OAuth client in Google Console is still configured correctly
3. Try clearing your browser cache

---

**After adding the redirect URL to Supabase, test the sign-in flow!** 🚀

