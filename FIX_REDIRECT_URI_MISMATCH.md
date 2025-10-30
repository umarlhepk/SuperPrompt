# 🔧 Fix: Error 400 - redirect_uri_mismatch

**Issue:** "Access blocked: SuperPrompt's request is invalid - Error 400: redirect_uri_mismatch"

---

## 🎯 Root Cause

This error means your OAuth client in Google Cloud Console is configured as **"Web application"** instead of **"Chrome extension"**.

**Why this matters:**
- ✅ **Chrome extension** OAuth clients: Redirect URI is automatic (`https://<extension-id>.chromiumapp.org`)
- ❌ **Web application** OAuth clients: Require manually registered redirect URIs
- Your current client is **Web application** type → causing the mismatch error

---

## ✅ Solution: Create Correct OAuth Client

You need to **create a NEW OAuth client** with the correct type. You cannot change an existing client's type.

### **Step 1: Get Your Extension ID** (1 min)

1. Go to `chrome://extensions/`
2. Enable **"Developer mode"** (top right)
3. Find your **SuperPrompt** extension
4. Copy the **ID** (long string like `abcdefghijklmnopqrstuvwxyz123456`)

**Your Extension ID:**
```
[Copy and save it here: _________________]
```

---

### **Step 2: Create Chrome Extension OAuth Client** (3 min)

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)

2. Click **"+ CREATE CREDENTIALS"**

3. Select **"OAuth client ID"**

4. **IMPORTANT:** For "Application type", select **"Chrome extension"** (NOT "Web application")
   ```
   ✅ Chrome extension  ← SELECT THIS
   ❌ Web application   ← NOT THIS
   ❌ Desktop app
   ❌ iOS
   ❌ Android
   ```

5. In **"Item ID"** field, paste your **Extension ID** from Step 1

6. Click **"CREATE"**

7. **Copy the new Client ID** (format: `xxxxx-xxxxx.apps.googleusercontent.com`)

**Your New Client ID:**
```
[Copy and save it here: _________________]
```

---

### **Step 3: Delete or Disable Old OAuth Client** (1 min)

To avoid confusion:

1. Go to [Credentials page](https://console.cloud.google.com/apis/credentials)
2. Find your **old OAuth client** (the one that's "Web application" type)
3. Click the **trash icon** to delete it (or click to edit and take note it's the wrong one)

**Why delete it?**
- Prevents accidentally using the wrong Client ID
- Avoids confusion

---

### **Step 4: Update Extension Environment** (2 min)

Update your `.env` file with the **new Client ID**:

```bash
# Old Client ID (REPLACE THIS)
# VITE_GOOGLE_CLIENT_ID=122092267992-gjiigc0fp8s59j913evfuajkpegqno0e.apps.googleusercontent.com

# New Client ID (Chrome extension type)
VITE_GOOGLE_CLIENT_ID=YOUR_NEW_CLIENT_ID_HERE.apps.googleusercontent.com
```

**IMPORTANT:** Use the Client ID from Step 2 (the Chrome extension one)

---

### **Step 5: Update Supabase Configuration** (2 min)

1. Go to [Supabase Dashboard → Auth → Providers](https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers)

2. Find **"Google"** provider

3. Scroll down to **"Client IDs (for OAuth from mobile and desktop applications)"**

4. **Replace** the old Client ID with your **new Chrome extension Client ID**

5. Click **"Save"**

**⚠️ CRITICAL:**
```
✅ Add to: "Client IDs" field (for mobile/desktop apps)
❌ NOT to: "Client ID" field (for web applications)
```

---

### **Step 6: Rebuild Extension** (1 min)

```bash
cd /Users/mac/Desktop/SuperPrompt
pnpm build
```

**Then reload in Chrome:**
1. Go to `chrome://extensions/`
2. Click the **refresh icon** on your extension
3. Verify the Extension ID hasn't changed

---

### **Step 7: Test OAuth Flow** (1 min)

1. Click your extension icon
2. Click **"Sign in with Google"**
3. **Should work now!** ✅

**Expected behavior:**
- ✅ Google account picker appears
- ✅ Select account
- ✅ Consent screen appears (first time)
- ✅ Click "Allow"
- ✅ Redirects back to extension
- ✅ **User is signed in!**

**Background console should show:**
```
🔐 Starting Google OAuth for Chrome Extension...
📋 OAuth Config: { clientId: 'YOUR_NEW_CLIENT_ID...', extensionId: '...', redirectUri: '...' }
🌐 Launching OAuth flow...
✅ Got redirect URL
🔍 Extracting ID token...
✅ ID token received, exchanging with Supabase...
✅ Supabase session created
🎉 Supabase sign-in completed
```

---

## 🔍 Verification Checklist

Before testing, verify:

### **Google Cloud Console:**
- [ ] Created NEW OAuth client
- [ ] Type is **"Chrome extension"** (NOT "Web application")
- [ ] Extension ID matches actual ID from `chrome://extensions/`
- [ ] Copied new Client ID
- [ ] Deleted or noted old "Web application" client

### **Extension:**
- [ ] `.env` updated with new Client ID
- [ ] Extension rebuilt: `pnpm build`
- [ ] Extension reloaded in Chrome
- [ ] Extension ID verified (hasn't changed)

### **Supabase:**
- [ ] Google provider enabled
- [ ] New Client ID in **"Client IDs"** field (NOT "Client ID" at top)
- [ ] Saved

### **OAuth Consent Screen:**
- [ ] Configured (App name, support email, etc.)
- [ ] Scopes added: openid, email, profile
- [ ] Your email added as test user (if in testing mode)

---

## 📊 Understanding the Error

### **What "redirect_uri_mismatch" Means**

**Your OAuth request:**
```
redirect_uri: https://<extension-id>.chromiumapp.org
```

**Google's expectation (for Web apps):**
```
Registered redirect URIs: [None or different URLs]
```

**Result:** Mismatch → Error 400

### **Why Chrome Extension Type Fixes This**

**Chrome extension OAuth clients:**
- ✅ Automatically accept redirect URI: `https://<extension-id>.chromiumapp.org`
- ✅ No need to register redirect URIs
- ✅ Works with Chrome Identity API

**Web application OAuth clients:**
- ❌ Require manually registered redirect URIs
- ❌ Chrome extension redirect URIs won't match
- ❌ Can't be used with Chrome extensions

---

## 🚨 Common Mistakes

### **Mistake 1: Trying to Add Redirect URI to Web App Client**

**DON'T DO THIS:**
```
❌ Edit Web application client
❌ Try to add: https://<extension-id>.chromiumapp.org
❌ Won't work properly
```

**DO THIS INSTEAD:**
```
✅ Create NEW Chrome extension client
✅ Type: "Chrome extension"
✅ Enter Extension ID
```

### **Mistake 2: Using Wrong Client ID**

Make sure your `.env` has the **Chrome extension** Client ID, not the web app one.

**Check:**
```bash
# View your current Client ID
cat .env | grep VITE_GOOGLE_CLIENT_ID
```

**Verify in Google Cloud Console:**
1. Go to Credentials
2. Click on the OAuth client
3. Check "Application type" says **"Chrome extension"**

### **Mistake 3: Extension ID Mismatch**

Extension ID must match **everywhere**:
- ✅ Actual extension ID in Chrome
- ✅ Google Cloud Console OAuth client "Item ID"
- ✅ Built manifest (automatic if using VITE_EXTENSION_KEY)

**Verify:**
```javascript
// In extension console:
console.log('Extension ID:', chrome.runtime.id);

// Should match Google Cloud Console OAuth client "Item ID"
```

---

## 🧪 Diagnostic Commands

### **Check OAuth Config in Extension**

Run in extension's **background console** (`chrome://extensions/` → "service worker"):

```javascript
const manifest = chrome.runtime.getManifest();
console.log('=== OAuth Configuration ===');
console.log('Extension ID:', chrome.runtime.id);
console.log('Client ID:', manifest.oauth2?.client_id);
console.log('Scopes:', manifest.oauth2?.scopes);
console.log('Expected Redirect URI:', `https://${chrome.runtime.id}.chromiumapp.org`);
```

**Expected output:**
```
Extension ID: abcdefghijklmnopqrstuvwxyz123456
Client ID: YOUR_NEW_CLIENT_ID.apps.googleusercontent.com
Scopes: ["https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"]
Expected Redirect URI: https://abcdefghijklmnopqrstuvwxyz123456.chromiumapp.org
```

### **Test OAuth URL**

Build the OAuth URL and check if there are any issues:

```javascript
const manifest = chrome.runtime.getManifest();
const clientId = manifest.oauth2.client_id;
const extensionId = chrome.runtime.id;
const redirectUri = `https://${extensionId}.chromiumapp.org`;

const authUrl = new URL('https://accounts.google.com/o/oauth2/auth');
authUrl.searchParams.set('client_id', clientId);
authUrl.searchParams.set('response_type', 'id_token');
authUrl.searchParams.set('redirect_uri', redirectUri);
authUrl.searchParams.set('scope', 'openid email profile');

console.log('OAuth URL:', authUrl.href);
console.log('\n⚠️ Copy this URL and verify:');
console.log('1. Client ID matches your Chrome extension OAuth client');
console.log('2. Redirect URI matches your extension ID');
```

---

## 🎯 Quick Fix Summary

**Problem:** OAuth client type is "Web application"  
**Solution:** Create new "Chrome extension" OAuth client  
**Time:** 10 minutes  

**Steps:**
1. Get Extension ID
2. Create Chrome extension OAuth client (NOT web app)
3. Update `.env` with new Client ID
4. Update Supabase with new Client ID
5. Rebuild extension
6. Test sign-in

---

## ✅ Success Indicators

After completing all steps, you should see:

### **1. OAuth Flow Works**
- ✅ Google account picker appears
- ✅ No "redirect_uri_mismatch" error
- ✅ No "invalid request" error

### **2. Background Console Logs**
```
🔐 Starting Google OAuth for Chrome Extension...
✅ Got redirect URL
✅ ID token received, exchanging with Supabase...
✅ Supabase session created
🎉 Supabase sign-in completed
```

### **3. Extension State**
- ✅ User is signed in
- ✅ User profile shows in UI
- ✅ No authentication errors
- ✅ Notifications load successfully

---

## 🆘 Still Getting Errors?

### **If "redirect_uri_mismatch" persists:**

1. **Verify OAuth client type:**
   ```
   Google Cloud Console → Credentials → Click on OAuth client
   Check "Application type" = "Chrome extension"
   ```

2. **Verify Extension ID matches:**
   ```javascript
   // In extension console:
   chrome.runtime.id
   // Compare with Google Cloud Console OAuth client "Item ID"
   ```

3. **Clear browser cache:**
   ```
   Chrome → Settings → Privacy → Clear browsing data
   Select: Cached images and files
   Time range: Last hour
   Clear data
   ```

4. **Try incognito mode:**
   - Allows extension in incognito
   - Test sign-in there

### **If "invalid_client" error:**

Client ID mismatch between:
- `.env` file
- Google Cloud Console
- Supabase

**Fix:** Verify all three have the **same** Chrome extension Client ID

### **If "access_denied" error:**

1. Check OAuth consent screen is configured
2. Verify scopes are added
3. If app in testing mode, verify you're added as test user

---

## 📞 Need More Help?

**Share this diagnostic info:**

1. **Extension ID:**
   ```javascript
   chrome.runtime.id
   ```

2. **Client ID (first 20 chars):**
   ```bash
   cat .env | grep VITE_GOOGLE_CLIENT_ID
   ```

3. **OAuth client type from Google Cloud Console:**
   - Go to Credentials
   - Click on OAuth client
   - Screenshot "Application type" field

4. **Error message from browser:**
   - Full error text
   - Screenshot if possible

---

## 🎉 Summary

**The Fix:**
1. Create **NEW** OAuth client
2. Type: **"Chrome extension"** (NOT "Web application")
3. Update `.env` with new Client ID
4. Update Supabase with new Client ID
5. Rebuild & test

**Why it works:**
- Chrome extension OAuth clients automatically accept the extension's redirect URI
- No need to manually register redirect URIs
- Works seamlessly with Chrome Identity API

**Time to fix:** 10 minutes  
**Difficulty:** Easy (just following steps)

---

**Let's get your OAuth working!** Follow the steps above and you'll be signing in successfully. 🚀

