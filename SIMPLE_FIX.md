# ⚡ Simple Fix - Extension ID Mismatch

**Your OAuth client type is correct (Chrome Extension), but Extension IDs don't match.**

---

## 🎯 The Problem

**Google Cloud Console has:**
```
OAuth Client "Item ID": Some Extension ID
```

**Your Chrome has:**
```
Actual Extension ID: Different Extension ID
```

**They don't match** → Error: redirect_uri_mismatch

---

## ✅ 3-Minute Fix

### **Step 1: Get Your Actual Extension ID**

**Option A: From Chrome**
```
1. Go to: chrome://extensions/
2. Find "nueway.ai"
3. Copy the ID (long string)
```

**Option B: Use Diagnostic Tool**
```
1. Open: /Users/mac/Desktop/SuperPrompt/check-extension-id.html
   (Right-click → Open with → Chrome)
2. Click "Check Extension ID"
3. Copy the Extension ID shown
```

**Your Extension ID:**
```
____________________________________
```

---

### **Step 2: Update Google Cloud Console**

1. Go to: https://console.cloud.google.com/apis/credentials
2. Find your **"nueway.ai"** OAuth client (Chrome Extension type, created Oct 17)
3. **Click on it**
4. In the **"Item ID"** field, paste your Extension ID from Step 1
5. Click **"SAVE"**

---

### **Step 3: Test**

```bash
# Rebuild extension
cd /Users/mac/Desktop/SuperPrompt
pnpm build

# Reload in Chrome
# Go to chrome://extensions/ → Click refresh icon

# Test sign-in
# Click extension → Sign in with Google
# Should work! ✅
```

---

## 🧪 Quick Diagnostic

Run this in your **extension's background console** (`chrome://extensions/` → "service worker"):

```javascript
const manifest = chrome.runtime.getManifest();
console.log('=== COPY THESE VALUES ===');
console.log('Extension ID:', chrome.runtime.id);
console.log('Client ID:', manifest.oauth2.client_id);
console.log('\n⚠️ GO TO GOOGLE CLOUD CONSOLE:');
console.log('1. Open your "nueway.ai" OAuth client');
console.log('2. Verify "Item ID" =', chrome.runtime.id);
console.log('3. If different, UPDATE IT and save');
```

---

## ✅ Success Indicators

After fixing:

1. Click extension icon
2. Click "Sign in with Google"  
3. **Google account picker appears** (no error) ✅
4. Select account
5. **User signed in!** ✅

**Background console:**
```
🔐 Starting Google OAuth for Chrome Extension...
✅ Got redirect URL
✅ ID token received
✅ Supabase session created
🎉 Sign-in completed
```

---

## 🎯 Summary

**Problem:** Extension ID in Google Cloud Console ≠ Actual Extension ID  
**Fix:** Update Google Cloud Console OAuth client "Item ID"  
**Time:** 3 minutes

**That's it!** 🚀

