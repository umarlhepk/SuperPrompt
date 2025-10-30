# 🚀 START HERE - Fix OAuth in 10 Minutes

**Error:** "redirect_uri_mismatch"  
**Cause:** OAuth client is wrong type  
**Fix:** Create new Chrome extension OAuth client

---

## ✅ Simple 3-Step Fix

### **STEP 1: Get Extension ID**

Go to: `chrome://extensions/`

Your Extension ID: `____________________________`

*(Long string of letters, like: abcdefghijklmnop)*

---

### **STEP 2: Create New OAuth Client**

Go to: https://console.cloud.google.com/apis/credentials

1. Click **"+ CREATE CREDENTIALS"**
2. Click **"OAuth client ID"**
3. **Select:** "Chrome extension" ⚠️ **NOT "Web application"**
4. **Paste** your Extension ID from Step 1
5. Click **"CREATE"**
6. **Copy** the new Client ID

Your New Client ID: `____________________________`

*(Format: 123456-abc.apps.googleusercontent.com)*

---

### **STEP 3: Update Everything**

#### **A. Update `.env` file:**

Open `/Users/mac/Desktop/SuperPrompt/.env`

Find this line:
```bash
VITE_GOOGLE_CLIENT_ID=122092267992-gjiigc0fp8s59j913evfuajkpegqno0e.apps.googleusercontent.com
```

Replace with:
```bash
VITE_GOOGLE_CLIENT_ID=YOUR_NEW_CLIENT_ID_FROM_STEP_2
```

#### **B. Update Supabase:**

Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers

1. Click **"Google"**
2. **Scroll down** to **"Client IDs"** section
3. **Replace** with your new Client ID
4. Click **"Save"**

#### **C. Rebuild extension:**

```bash
cd /Users/mac/Desktop/SuperPrompt
pnpm build
```

#### **D. Reload in Chrome:**

1. Go to `chrome://extensions/`
2. Click **refresh icon** on SuperPrompt extension

---

## 🧪 Test It!

1. Click extension icon
2. Click **"Sign in with Google"**
3. **Should work!** ✅

**Expected:**
- Google account picker appears
- Select account
- Grant permission
- Signed in successfully!

---

## 🆘 Still Not Working?

Check these:

### **OAuth Client Type:**
```
Go to Google Cloud Console → Credentials
Click on your OAuth client
Verify "Application type" = "Chrome extension"
```

### **Extension ID:**
```javascript
// In extension console:
chrome.runtime.id
// Must match Google Cloud Console OAuth client
```

### **Client ID:**
```bash
# Check .env:
cat .env | grep VITE_GOOGLE_CLIENT_ID

# Should be your NEW Client ID
```

### **Supabase:**
```
Dashboard → Auth → Providers → Google
NEW Client ID in "Client IDs" field
NOT in "Client ID" field at top
```

---

## 📚 More Help

- **Detailed guide:** [`FIX_REDIRECT_URI_MISMATCH.md`](./FIX_REDIRECT_URI_MISMATCH.md)
- **Quick guide:** [`QUICK_FIX_OAUTH.md`](./QUICK_FIX_OAUTH.md)
- **Full setup:** [`OAUTH_SETUP_FIX.md`](./OAUTH_SETUP_FIX.md)

---

## ✅ Success Checklist

- [ ] Got Extension ID from Chrome
- [ ] Created NEW OAuth client (type: Chrome extension)
- [ ] Updated `.env` with new Client ID
- [ ] Updated Supabase with new Client ID
- [ ] Rebuilt: `pnpm build`
- [ ] Reloaded extension in Chrome
- [ ] Tested sign-in → Works! ✅

---

**Total Time:** 10 minutes  
**Current Status:** Ready to fix!

**Let's do this!** 🚀

Follow the 3 steps above and your OAuth will work perfectly.

