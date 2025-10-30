# ⚡ QUICK FIX - Do This Now

## 🎯 The Problem

"Authorization page could not be loaded" = **Wrong OAuth client type**

---

## ✅ The Solution (5 Minutes)

### 1️⃣ Google Console - Create Web Application Client

Go to: https://console.cloud.google.com/apis/credentials

**Create OAuth Client:**
- **Type:** "Web application" ✅ (NOT "Chrome Extension")
- **Name:** "SuperPrompt Web Auth"
- **Authorized redirect URIs:**
  ```
  https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
  https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org/oauth-callback.html
  ```

**Copy the new Client ID and Client Secret**

---

### 2️⃣ Supabase - Update Google Provider

Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers

**Edit Google provider:**
- **Client ID:** Paste NEW client ID from step 1
- **Client Secret:** Paste NEW client secret from step 1
- **Save**

**Add redirect URL:**
Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/url-configuration

Add:
```
https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org/**
```

**Save**

---

### 3️⃣ Update .env File

```bash
VITE_GOOGLE_CLIENT_ID="YOUR_NEW_WEB_APPLICATION_CLIENT_ID"
```

Use the NEW Web Application Client ID from step 1.

---

### 4️⃣ Rebuild & Test

```bash
npm run build
```

Then:
1. Go to `chrome://extensions`
2. Click refresh on your extension
3. Open popup → Click "Sign In"
4. **Should work!** ✅

---

## 🔍 Check Console for Detailed Logs

Open extension console, you'll see:
```
🔗 OAuth URL: https://accounts.google.com/...
🌐 Launching Chrome web auth flow...
```

If it fails, you'll see detailed error:
```
❌ Chrome Identity Error Details: {...}
```

**Share those logs if still not working!**

---

## 📖 Full Guides

- **`OAUTH_RESEARCH_FIX.md`** - Complete research-based guide
- **`FINAL_FIX_STEPS.md`** - Detailed explanation

---

## ⚠️ Why Web Application Client?

**Research shows:** For `chrome.identity.launchWebAuthFlow()`, you MUST use "Web Application" client type.

"Chrome Extension" client type is for `getAuthToken()` which requires Chrome sign-in (too restrictive).

Sources:
- Google Cloud Community OAuth guides
- Supabase Chrome extension documentation
- Chrome Identity API best practices

---

**Do these 4 steps and test! Should take ~5 minutes.** 🚀

