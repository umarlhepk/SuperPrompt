# ⚡ Quick Fix: redirect_uri_mismatch Error

**Your current issue:** OAuth client is "Web application" type, needs to be "Chrome extension" type

---

## 🎯 Quick 3-Step Fix (10 minutes)

### **Step 1: Get Extension ID** (2 min)

1. Open Chrome and go to: `chrome://extensions/`
2. Enable **"Developer mode"** (toggle in top right)
3. Find **"nueway.ai"** or **"SuperPrompt"** extension
4. **Copy the ID** (looks like: `abcdefghijklmnopqrstuvwxyz123456`)

**Write it here:**
```
Extension ID: _________________________________
```

---

### **Step 2: Create New OAuth Client** (5 min)

1. **Go to:** [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials)

2. **Click:** "+ CREATE CREDENTIALS" → "OAuth client ID"

3. **IMPORTANT - Select type:**
   ```
   Application type: Chrome extension  ← SELECT THIS!
   (NOT "Web application")
   ```

4. **Enter your Extension ID** from Step 1 in the "Item ID" field

5. **Click "CREATE"**

6. **Copy the new Client ID** - it will look like:
   ```
   123456789-abcdef.apps.googleusercontent.com
   ```

**Write it here:**
```
New Client ID: _________________________________
```

---

### **Step 3: Update & Test** (3 min)

1. **Update `.env` file:**
   ```bash
   # Replace this line in your .env file:
   VITE_GOOGLE_CLIENT_ID=122092267992-gjiigc0fp8s59j913evfuajkpegqno0e.apps.googleusercontent.com
   
   # With your NEW Client ID from Step 2:
   VITE_GOOGLE_CLIENT_ID=YOUR_NEW_CLIENT_ID_HERE.apps.googleusercontent.com
   ```

2. **Update Supabase:**
   - Go to: [Supabase Auth Providers](https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers)
   - Click on **Google**
   - Scroll down to **"Client IDs (for OAuth from mobile and desktop applications)"**
   - Replace with your **NEW Client ID**
   - Click **"Save"**

3. **Rebuild:**
   ```bash
   cd /Users/mac/Desktop/SuperPrompt
   pnpm build
   ```

4. **Reload extension in Chrome:**
   - Go to `chrome://extensions/`
   - Click refresh icon on your extension

5. **Test:**
   - Click extension icon
   - Click "Sign in with Google"
   - **Should work now!** ✅

---

## ✅ What to Expect

**Before (Current Error):**
```
❌ Error 400: redirect_uri_mismatch
❌ Access blocked: SuperPrompt's request is invalid
```

**After (Success):**
```
✅ Google account picker appears
✅ Select account
✅ Consent screen (first time)
✅ User signed in!
```

**Background Console:**
```
🔐 Starting Google OAuth for Chrome Extension...
✅ Got redirect URL
✅ ID token received, exchanging with Supabase...
✅ Supabase session created
🎉 Supabase sign-in completed
```

---

## 🚨 Critical Points

### **⚠️ Common Mistakes to Avoid:**

1. **Wrong OAuth type:**
   - ❌ "Web application" 
   - ✅ "Chrome extension"

2. **Wrong Supabase field:**
   - ❌ "Client ID" (top field - for web)
   - ✅ "Client IDs" (scrolled down field - for mobile/desktop)

3. **Extension ID mismatch:**
   - Must match between Chrome and Google Cloud Console

4. **Forgot to rebuild:**
   - Must run `pnpm build` after changing `.env`

---

## 🔍 Verify Before Testing

Checklist:

- [ ] Got Extension ID from `chrome://extensions/`
- [ ] Created NEW OAuth client (type: "Chrome extension")
- [ ] Extension ID matches in Google Cloud Console
- [ ] Copied new Client ID
- [ ] Updated `.env` with new Client ID
- [ ] Updated Supabase with new Client ID (in "Client IDs" field)
- [ ] Ran `pnpm build`
- [ ] Reloaded extension in Chrome
- [ ] OAuth consent screen configured (if not done already)

---

## 📞 Still Stuck?

**Debug checklist:**

1. **Verify OAuth client type:**
   - Google Cloud Console → Credentials
   - Click on OAuth client
   - Check "Application type" says "Chrome extension"

2. **Verify Extension ID:**
   ```javascript
   // In extension console (F12 on extension popup):
   chrome.runtime.id
   ```
   Should match Google Cloud Console OAuth client "Item ID"

3. **Verify Client ID:**
   ```bash
   cat .env | grep VITE_GOOGLE_CLIENT_ID
   ```
   Should be the NEW Chrome extension client ID

4. **Check Supabase:**
   - Supabase Dashboard → Auth → Providers → Google
   - Verify NEW Client ID is in "Client IDs" field

---

## 🎉 Success!

After following these steps, you should be able to:
- ✅ Sign in with Google
- ✅ No more "redirect_uri_mismatch" error
- ✅ No more "invalid request" error
- ✅ User authenticated successfully

**Total time:** 10 minutes  
**Difficulty:** Easy

---

**Need detailed instructions?** See [`FIX_REDIRECT_URI_MISMATCH.md`](./FIX_REDIRECT_URI_MISMATCH.md)

**Let's fix this OAuth!** 🚀

