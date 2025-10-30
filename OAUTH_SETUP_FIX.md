# 🔧 OAuth Setup & Troubleshooting Guide

**Fix: "Authorization page could not be loaded" error**

---

## ✅ What I Just Fixed

### **Issue: Wrong OAuth Flow**

**Previous Implementation:**
- ❌ Used `supabase.auth.signInWithOAuth()` to get OAuth URL
- ❌ Tried to use Supabase's OAuth URL with Chrome Identity API
- ❌ Doesn't work for Chrome extensions

**New Implementation:**
- ✅ Uses Google OAuth URL directly
- ✅ Gets ID token from Google
- ✅ Exchanges ID token with Supabase using `signInWithIdToken()`
- ✅ **This is the correct approach for Chrome extensions!**

---

## 🎯 Root Cause Analysis

The error **"Authorization page could not be loaded"** happens because:

1. **Chrome Extension OAuth is Different**: Chrome extensions can't use standard web OAuth flows
2. **Need Native Chrome Identity API**: Must use `chrome.identity.launchWebAuthFlow()` with **Google's** OAuth URL (not Supabase's)
3. **ID Token Exchange**: Get ID token from Google, then exchange it with Supabase

---

## 📋 Complete Setup Checklist

Follow these steps **in order**:

### **Step 1: Get Your Extension ID** ✅ (2 min)

Your extension ID from the build:
```
Extension ID: (visible in chrome://extensions/)
```

**How to find it:**
1. Go to `chrome://extensions/`
2. Enable **"Developer mode"**
3. Find your extension
4. Copy the **ID** (e.g., `aapbdbdomjkkjkaonfhkkikfgjllcleb`)

---

### **Step 2: Configure Google Cloud Console** ⚠️ (5 min)

#### **2.1 Create Chrome Extension OAuth Client**

1. Go to: [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. **IMPORTANT**: Select **"Chrome extension"** (NOT "Web application")
4. **Item ID**: Enter your **Extension ID** from Step 1
5. Click **"CREATE"**
6. **Copy the Client ID** (format: `xxxxx.apps.googleusercontent.com`)

**Current Client ID in your config:**
```
122092267992-gjiigc0fp8s59j913evfuajkpegqno0e.apps.googleusercontent.com
```

**⚠️ VERIFY:**
- [ ] OAuth client type is "Chrome extension" (NOT "Web application")
- [ ] Extension ID matches your actual extension ID
- [ ] Client ID is copied correctly

#### **2.2 Configure OAuth Consent Screen**

1. Go to: [OAuth Consent Screen](https://console.cloud.google.com/apis/credentials/consent)
2. Choose **"External"** user type (or Internal if you have Google Workspace)
3. Fill in **required fields**:
   - App name: `nueway.ai` (or your app name)
   - User support email: your email
   - Developer contact: your email
4. Click **"SAVE AND CONTINUE"**

5. **Add Scopes** (Step 2 of consent screen):
   - Click **"ADD OR REMOVE SCOPES"**
   - Check these scopes:
     - ✅ `openid`
     - ✅ `.../auth/userinfo.email`
     - ✅ `.../auth/userinfo.profile`
   - Click **"UPDATE"**
   - Click **"SAVE AND CONTINUE"**

6. **Add Test Users** (if app is in testing mode):
   - Click **"+ ADD USERS"**
   - Add your Google email
   - Click **"SAVE AND CONTINUE"**

7. **Summary**: Review and click **"BACK TO DASHBOARD"**

**⚠️ VERIFY:**
- [ ] Consent screen configured
- [ ] Correct scopes added (openid, email, profile)
- [ ] Your email added as test user (if in testing mode)

---

### **Step 3: Configure Supabase** ⚠️ (3 min)

#### **3.1 Enable Google Provider**

1. Go to: [Supabase Dashboard → Auth → Providers](https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers)
2. Find **"Google"** in the list
3. Toggle **"Enable"** to ON
4. **IMPORTANT**: Find the section **"Client IDs (for OAuth from mobile and desktop applications)"**
5. **Paste your Chrome extension Client ID** in this field
6. **DO NOT** add it to the "Client ID" or "Client Secret" fields at the top (those are for web apps)
7. Click **"Save"**

**⚠️ CRITICAL:**
```
✅ Correct: Add to "Client IDs" field (for mobile/desktop)
❌ Wrong: Add to "Client ID" field (for web applications)
```

**⚠️ VERIFY:**
- [ ] Google provider enabled in Supabase
- [ ] Client ID added to "Client IDs" section (NOT "Client ID" field)
- [ ] Saved successfully

---

### **Step 4: Update Extension Environment** ✅ (1 min)

Your `.env` file should have:

```bash
# Extension Key (for consistent extension ID)
VITE_EXTENSION_KEY=your_extension_key_here

# Supabase (already correct)
VITE_SUPABASE_URL=https://viewbqiflcsrjltctnpa.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Google OAuth Client ID (verify this matches Google Cloud Console)
VITE_GOOGLE_CLIENT_ID=122092267992-gjiigc0fp8s59j913evfuajkpegqno0e.apps.googleusercontent.com
```

**⚠️ VERIFY:**
- [ ] `VITE_GOOGLE_CLIENT_ID` matches the Client ID from Google Cloud Console
- [ ] `VITE_EXTENSION_KEY` is set (for stable extension ID)

---

### **Step 5: Rebuild & Reload** ✅ (2 min)

```bash
# Rebuild extension with new OAuth fix
pnpm build

# In Chrome:
# 1. Go to chrome://extensions/
# 2. Click refresh icon on your extension
# 3. Verify Extension ID hasn't changed
```

**⚠️ VERIFY:**
- [ ] Build successful
- [ ] Extension reloaded in Chrome
- [ ] Extension ID matches what you configured in Google Cloud Console

---

## 🧪 Test the Fix

### **1. Check Background Console**

1. Go to `chrome://extensions/`
2. Find your extension
3. Click **"service worker"** link (opens console)
4. Click extension icon to trigger sign-in
5. Look for these logs:

**Expected success logs:**
```
🔐 Starting Google OAuth for Chrome Extension...
📋 OAuth Config: { clientId: '122092267992-...', extensionId: '...', redirectUri: '...' }
🌐 Launching OAuth flow...
✅ Got redirect URL
🔍 Extracting ID token...
✅ ID token received, exchanging with Supabase...
✅ Supabase session created
✅ Session updated and stored
🎉 Supabase sign-in completed
```

**If you see errors:**
```
❌ Chrome Identity Error: Authorization page could not be loaded
```
→ OAuth client not configured correctly (see Common Issues below)

### **2. Test Sign In**

1. Click your extension icon
2. Click **"Sign in with Google"**
3. **Google account picker should appear**
4. Select your account
5. **Consent screen should appear** (if first time)
6. Click **"Continue"** or **"Allow"**
7. Should redirect back to extension
8. **User should be signed in!** ✅

---

## 🚨 Common Issues & Solutions

### **Issue 1: "Authorization page could not be loaded"**

**Causes:**
1. OAuth client type is "Web application" instead of "Chrome extension"
2. Extension ID doesn't match
3. Client ID not configured in Supabase correctly

**Solution:**
1. **Verify OAuth client type in Google Cloud Console:**
   - Go to Credentials
   - Click on your OAuth client
   - Check "Application type" says **"Chrome extension"**
   - If it says "Web application", you need to **create a new one**

2. **Verify Extension ID matches:**
   ```javascript
   // In extension console:
   chrome.runtime.id
   // Compare with Google Cloud Console OAuth client
   ```

3. **Verify Supabase configuration:**
   - Go to Supabase → Auth → Providers → Google
   - Check Client ID is in **"Client IDs"** field (scroll down)
   - NOT in "Client ID" field at top

---

### **Issue 2: "Access blocked: This app's request is invalid"**

**Cause:** OAuth consent screen not configured or scopes missing

**Solution:**
1. Complete OAuth Consent Screen setup in Google Cloud Console
2. Verify scopes added: openid, email, profile
3. If app in testing mode, add your email as test user

---

### **Issue 3: "invalid_client" or "unauthorized_client"**

**Causes:**
1. Client ID mismatch between .env, Google Cloud Console, and Supabase
2. OAuth client not fully configured

**Solution:**
1. **Verify Client ID everywhere matches:**
   - `.env` file: `VITE_GOOGLE_CLIENT_ID`
   - Google Cloud Console: OAuth client "Client ID"
   - Supabase: "Client IDs" field

2. **Check OAuth client settings:**
   - Application type: Chrome extension ✅
   - Item ID: Your extension ID ✅

---

### **Issue 4: "redirect_uri_mismatch"**

**Cause:** This shouldn't happen with Chrome extensions (no redirect URI needed)

**Solution:**
- Verify you created a "Chrome extension" type OAuth client (NOT "Web application")
- Chrome extension clients don't use redirect URIs

---

### **Issue 5: Extension ID keeps changing**

**Cause:** Missing `VITE_EXTENSION_KEY` in environment

**Solution:**
1. Generate a key:
   ```bash
   openssl genrsa 2048 | openssl pkcs8 -topk8 -nocrypt -out ext-key.pem
   ```

2. Add to `.env`:
   ```bash
   VITE_EXTENSION_KEY="$(cat ext-key.pem)"
   ```

3. Rebuild:
   ```bash
   pnpm build
   ```

4. Note the new Extension ID and update Google Cloud Console

---

## 📊 Diagnostic Commands

Run these in your extension's **background service worker console**:

### **Check OAuth Configuration**
```javascript
// Check manifest oauth2 config
const manifest = chrome.runtime.getManifest();
console.log('OAuth Config:', manifest.oauth2);
console.log('Extension ID:', chrome.runtime.id);
```

### **Check Auth State**
```javascript
// Check if user is authenticated
chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, (response) => {
  console.log('Session:', response);
});
```

### **Check Storage**
```javascript
// Check what's in storage
chrome.storage.local.get('auth-session', (data) => {
  console.log('Stored session:', data);
});
```

### **Test OAuth URL**
```javascript
// See what OAuth URL would be generated
const manifest = chrome.runtime.getManifest();
const clientId = manifest.oauth2.client_id;
const redirectUri = `https://${chrome.runtime.id}.chromiumapp.org`;

const authUrl = new URL('https://accounts.google.com/o/oauth2/auth');
authUrl.searchParams.set('client_id', clientId);
authUrl.searchParams.set('response_type', 'id_token');
authUrl.searchParams.set('redirect_uri', redirectUri);
authUrl.searchParams.set('scope', 'openid email profile');

console.log('OAuth URL:', authUrl.href);
// Copy this URL and try opening it in a browser to see if there are any errors
```

---

## ✅ Final Checklist

Before testing, verify:

- [ ] Google Cloud Console:
  - [ ] OAuth client type is "Chrome extension"
  - [ ] Extension ID matches actual ID
  - [ ] Client ID copied correctly
  - [ ] OAuth consent screen configured
  - [ ] Scopes added (openid, email, profile)
  - [ ] Test user added (if in testing mode)

- [ ] Supabase Dashboard:
  - [ ] Google provider enabled
  - [ ] Client ID in "Client IDs" field (NOT "Client ID" at top)
  - [ ] Saved successfully

- [ ] Extension:
  - [ ] `.env` has correct `VITE_GOOGLE_CLIENT_ID`
  - [ ] Extension rebuilt with `pnpm build`
  - [ ] Extension reloaded in Chrome
  - [ ] Extension ID verified

---

## 🎯 Expected Result

After following all steps:

1. Click extension icon
2. Click "Sign in with Google"
3. **Google account picker appears** ✅
4. Select account
5. **Consent screen appears** (first time) ✅
6. Click "Allow"
7. **Redirects back to extension** ✅
8. **User is signed in!** ✅

Background console shows:
```
🔐 Starting Google OAuth for Chrome Extension...
✅ Got redirect URL
✅ ID token received, exchanging with Supabase...
✅ Supabase session created
🎉 Supabase sign-in completed
```

---

## 🆘 Still Not Working?

If you followed all steps and it still doesn't work:

### **1. Share Diagnostic Info**

Run these in background console and share output:
```javascript
console.log('Extension ID:', chrome.runtime.id);
console.log('Manifest OAuth:', chrome.runtime.getManifest().oauth2);
```

### **2. Check Google Cloud Console**

Take screenshot of:
- OAuth client configuration page
- OAuth consent screen summary

### **3. Check Supabase**

Take screenshot of:
- Google provider settings page
- Specifically the "Client IDs" section

### **4. Check Logs**

Look for specific error messages in:
- Extension background console
- Extension popup console
- Browser DevTools console

---

**Let's get your OAuth working!** 🚀

Follow the checklist step-by-step, and you should be able to sign in successfully.

