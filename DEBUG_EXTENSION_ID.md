# 🔍 Debug: Extension ID Mismatch

**Your OAuth client type is CORRECT (Chrome Extension)**, but you're still getting `redirect_uri_mismatch`.

This means: **Extension ID mismatch** between Chrome and Google Cloud Console.

---

## 🎯 The Real Problem

Your OAuth client expects:
```
https://EXTENSION_ID_IN_GOOGLE_CONSOLE.chromiumapp.org
```

Your extension is using:
```
https://ACTUAL_EXTENSION_ID_IN_CHROME.chromiumapp.org
```

These don't match → Error 400: redirect_uri_mismatch

---

## ✅ Quick Fix (5 minutes)

### **Step 1: Get ACTUAL Extension ID from Chrome**

1. Go to: `chrome://extensions/`
2. Enable **"Developer mode"** (top right toggle)
3. Find **"nueway.ai"** extension
4. **Copy the entire ID**

**Write it here:**
```
Actual Extension ID: ____________________________________
```

---

### **Step 2: Check What's in Google Cloud Console**

1. Go to: [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. Find your **"nueway.ai"** OAuth client (created Oct 17, 2025)
3. **Click on it** to open details
4. Look at **"Item ID"** field

**Write it here:**
```
Google Console Item ID: ____________________________________
```

---

### **Step 3: Compare**

**Do they match?**

- [ ] **YES, they match** → Problem is something else (see Section B below)
- [ ] **NO, they don't match** → Update Google Cloud Console (see Section A below)

---

## 🔧 Section A: Fix Extension ID Mismatch

### **If Extension IDs DON'T match:**

#### **Option 1: Update Google Cloud Console (Recommended)**

1. Go to Google Cloud Console → Credentials
2. Click on your "nueway.ai" Chrome Extension OAuth client
3. **Edit the "Item ID" field** to match your **ACTUAL Extension ID** from Step 1
4. Click **"SAVE"**
5. Rebuild extension:
   ```bash
   cd /Users/mac/Desktop/SuperPrompt
   pnpm build
   ```
6. Reload extension in Chrome
7. Test sign-in

#### **Option 2: Make Extension ID Stable**

Your extension ID keeps changing because the key isn't set properly.

**Check your `.env` file:**
```bash
cat /Users/mac/Desktop/SuperPrompt/.env | grep VITE_EXTENSION_KEY
```

**If missing or incorrect:**

1. Generate a stable key:
   ```bash
   cd /Users/mac/Desktop/SuperPrompt
   openssl genrsa 2048 | openssl pkcs8 -topk8 -nocrypt > ext-key.pem
   ```

2. Add to `.env`:
   ```bash
   VITE_EXTENSION_KEY="-----BEGIN PRIVATE KEY-----
   [paste the entire key content from ext-key.pem]
   -----END PRIVATE KEY-----"
   ```

3. Rebuild:
   ```bash
   pnpm build
   ```

4. Note the NEW Extension ID from `chrome://extensions/`

5. Update Google Cloud Console OAuth client with this NEW ID

---

## 🔧 Section B: Other Possible Issues

### **If Extension IDs DO match but still getting error:**

#### **Issue 1: Wrong Client ID in .env**

Check your `.env` file:
```bash
cat /Users/mac/Desktop/SuperPrompt/.env | grep VITE_GOOGLE_CLIENT_ID
```

Should match your Google Cloud Console OAuth client "Client ID" (not "Item ID").

**Current in .env:**
```
122092267992-gjiigc0fp8s59j913evfuajkpegqno0e.apps.googleusercontent.com
```

**Verify this matches your Chrome Extension OAuth client's Client ID in Google Cloud Console.**

If different, update `.env`:
```bash
VITE_GOOGLE_CLIENT_ID=YOUR_CORRECT_CLIENT_ID.apps.googleusercontent.com
```

Then rebuild:
```bash
pnpm build
```

#### **Issue 2: Multiple OAuth Clients**

You might have multiple OAuth clients and using the wrong one's Client ID.

**Check in Google Cloud Console:**
1. Go to Credentials
2. Look for **all** OAuth clients
3. Find the one with:
   - Type: "Chrome extension"
   - Item ID: Your actual Extension ID
4. Use **that client's Client ID** in your `.env`

#### **Issue 3: Browser Cache**

Clear OAuth cache:
```
1. Chrome Settings → Privacy → Clear browsing data
2. Select: Cached images and files, Cookies
3. Time range: Last hour
4. Clear data
5. Try sign-in again
```

Or test in **Incognito mode**:
```
1. Enable extension in incognito (chrome://extensions/)
2. Open extension in incognito window
3. Try sign-in
```

---

## 🧪 Diagnostic Commands

Run these in your extension's **background console**:

### **1. Check Current Configuration**

```javascript
const manifest = chrome.runtime.getManifest();
const extensionId = chrome.runtime.id;
const clientId = manifest.oauth2.client_id;
const expectedRedirect = `https://${extensionId}.chromiumapp.org`;

console.log('=== OAuth Debug Info ===');
console.log('Extension ID:', extensionId);
console.log('Client ID:', clientId);
console.log('Expected Redirect URI:', expectedRedirect);
console.log('\n⚠️ VERIFY:');
console.log('1. Extension ID matches Google Cloud Console "Item ID"');
console.log('2. Client ID matches Google Cloud Console "Client ID"');
```

### **2. Build OAuth URL and Test**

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
authUrl.searchParams.set('nonce', 'test123');

console.log('=== Test OAuth URL ===');
console.log(authUrl.href);
console.log('\n⚠️ Copy this URL and open in new tab to see exact error');
```

Copy the URL from console and open it in a new tab. This will show the exact OAuth error.

---

## 📊 Common Scenarios

### **Scenario 1: Extension ID Changed**

**Symptom:** It worked before, now doesn't  
**Cause:** Extension was rebuilt without stable key  
**Fix:** Set `VITE_EXTENSION_KEY` in `.env`, rebuild, update Google Console

### **Scenario 2: Wrong Client ID**

**Symptom:** Never worked  
**Cause:** Using wrong OAuth client's Client ID  
**Fix:** Verify Client ID matches your Chrome Extension OAuth client

### **Scenario 3: Multiple Extensions**

**Symptom:** Works in one Chrome profile, not another  
**Cause:** Different extension IDs in different Chrome profiles  
**Fix:** Use stable key (VITE_EXTENSION_KEY) so ID is consistent

---

## ✅ Verification Checklist

Before testing, verify ALL of these:

### **Google Cloud Console:**
- [ ] OAuth client exists
- [ ] Type: "Chrome extension"
- [ ] Item ID: `____________________` (from chrome://extensions/)
- [ ] Client ID: `____________________`

### **Extension (.env file):**
- [ ] VITE_GOOGLE_CLIENT_ID matches Google Console "Client ID"
- [ ] VITE_EXTENSION_KEY is set (for stable ID)

### **Extension (Built):**
- [ ] Ran `pnpm build`
- [ ] Reloaded in Chrome
- [ ] Extension ID matches Google Console "Item ID"

### **Supabase:**
- [ ] Google provider enabled
- [ ] Client ID in "Client IDs" field
- [ ] Saved

---

## 🎯 Most Likely Issue

Based on your error, the most likely cause is:

**Extension ID mismatch between:**
- What's configured in Google Cloud Console OAuth client "Item ID"
- What Chrome shows in `chrome://extensions/`

**Quick check:**
```javascript
// In extension console:
console.log('Extension ID:', chrome.runtime.id);
// Compare with Google Cloud Console OAuth client "Item ID"
// They MUST match exactly
```

---

## 🆘 Still Not Working?

**Share these details:**

1. **Extension ID from Chrome:**
   ```
   chrome://extensions/ → Copy ID
   ```

2. **Item ID from Google Cloud Console:**
   ```
   Credentials → Click OAuth client → "Item ID" field
   ```

3. **Client ID from Google Cloud Console:**
   ```
   Credentials → Click OAuth client → "Client ID" field
   ```

4. **Client ID from .env:**
   ```bash
   cat .env | grep VITE_GOOGLE_CLIENT_ID
   ```

5. **Diagnostic output:**
   ```javascript
   // Run in extension background console:
   const manifest = chrome.runtime.getManifest();
   console.log({
     extensionId: chrome.runtime.id,
     clientId: manifest.oauth2.client_id,
     redirectUri: `https://${chrome.runtime.id}.chromiumapp.org`
   });
   ```

---

## 🎉 Expected Fix

Once Extension IDs match:

1. Click extension icon
2. Click "Sign in with Google"
3. **Google account picker appears** ✅
4. Select account
5. **No error!** ✅
6. Consent screen (first time)
7. **User signed in!** ✅

**Background console:**
```
🔐 Starting Google OAuth for Chrome Extension...
✅ Got redirect URL
✅ ID token received
✅ Supabase session created
🎉 Sign-in completed
```

---

**The fix is simple:** Make sure Extension ID in Chrome matches Extension ID in Google Cloud Console.

Check Step 1 and Step 2 above, then update whichever one is wrong! 🚀

