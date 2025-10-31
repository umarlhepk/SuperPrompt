# 🔧 OAuth Troubleshooting Guide

## 🎯 **Current Error**

```
❌ Edge Function exchange failed: [object Object]
Supabase sign in failed Error: Failed to exchange OAuth code
```

This means the Edge Function is being called but something is failing inside it.

---

## ✅ **Step-by-Step Troubleshooting**

### **Step 1: Verify You Added the Secrets**

**Go to:** https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/settings/functions

**Check `exchange-oauth-code` function → Secrets tab:**

You MUST have these 2 secrets:
```
GOOGLE_CLIENT_ID = [Your Google OAuth Client ID]
GOOGLE_CLIENT_SECRET = [Your Google OAuth Client Secret starting with GOCSPX-]
```

**If missing → ADD THEM NOW:**
1. Go to Google Console: https://console.cloud.google.com/apis/credentials
2. Click your Web Application OAuth client
3. Copy Client ID and Client Secret
4. Add them to Supabase Edge Function secrets

---

### **Step 2: Reload Extension and Test Again**

```bash
# Reload extension
chrome://extensions → Click refresh on your extension

# Open console
Click "service worker" under your extension

# Test sign-in
Open popup → Click "Sign In"
```

---

### **Step 3: Check Detailed Error Logs**

After testing, the console will now show MORE detailed errors:

**Look for:**
```
❌ Edge Function exchange failed (status XXX): [detailed error message]
```

**Share the COMPLETE error message here!**

Common errors and fixes:

---

## 🐛 **Common Error Scenarios**

### **Error 1: Status 401 - "Server configuration error"**

**Full error:**
```
❌ Edge Function exchange failed (status 500): {"error":"Server configuration error"}
```

**Cause:** `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` not added to Edge Function

**Fix:**
1. Go to Supabase → Edge Functions → `exchange-oauth-code` → Secrets
2. Add both secrets
3. Test again

---

### **Error 2: Status 401 - "JWT verification failed" or "invalid JWT"**

**Full error:**
```
❌ Edge Function exchange failed (status 401): {"error":"JWT verification failed"}
```

**Cause:** Edge Function requires JWT but we don't have a user session yet (that's what we're creating!)

**Fix: Disable JWT Verification for this function**

**Go to:** https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/settings/functions

1. **Click on `exchange-oauth-code` function**
2. **Look for "Verify JWT" or "Require authentication" setting**
3. **Turn it OFF / Disable it**
4. **Save changes**

This function doesn't need JWT verification because it's used BEFORE the user has a session.

---

### **Error 3: Google token exchange failed**

**Full error in Edge Function logs:**
```
❌ Google token exchange failed: {"error":"invalid_client"}
```

**Cause:** Wrong client ID or client secret

**Fix:**
1. Go to Google Console: https://console.cloud.google.com/apis/credentials
2. Verify you're using the **Web Application** client (not Chrome Extension)
3. Copy the EXACT Client ID and Client Secret
4. Update Supabase Edge Function secrets
5. Make sure no extra spaces when copying

---

### **Error 4: "redirect_uri_mismatch" from Google**

**Full error:**
```
❌ Google token exchange failed: {"error":"redirect_uri_mismatch"}
```

**Cause:** Redirect URI in Google Console doesn't match

**Fix:**
1. Go to Google Console → Your Web Application OAuth client
2. **Authorized redirect URIs** should have EXACTLY:
   ```
   https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
   ```
   - No trailing slash
   - No path like `/oauth-callback.html`
   - Exact extension ID

---

## 🔍 **How to Check Edge Function Logs**

If the error isn't clear from the extension console, check the Edge Function logs:

**Go to:** https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/functions/exchange-oauth-code/logs

**You'll see server-side logs like:**
```
🔄 OAuth code exchange request received
🔑 Exchanging code with Google...
❌ Google token exchange failed: [detailed error]
```

**Share these logs if you're stuck!**

---

## 📋 **Complete Checklist**

### **Google Console Configuration:**
- [ ] Web Application OAuth client created (NOT Chrome Extension type)
- [ ] Redirect URI = `https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org` (exact, no path, no slash)
- [ ] Client ID and Client Secret copied

### **Supabase Edge Function Configuration:**
- [ ] `exchange-oauth-code` function deployed (✅ already done)
- [ ] Secret `GOOGLE_CLIENT_ID` added
- [ ] Secret `GOOGLE_CLIENT_SECRET` added
- [ ] JWT verification DISABLED for this function

### **Other Edge Functions:**
- [ ] `get-temp-key` has `PORTKEY_API_KEY` secret
- [ ] `get-temp-key` has `OPENAI_API_KEY` secret

### **Extension:**
- [ ] Rebuilt: `npm run build`
- [ ] Reloaded in Chrome

---

## 🧪 **Test & Share Results**

### **After completing the checklist:**

1. **Reload extension** in Chrome
2. **Open extension console** (service worker)
3. **Click "Sign In"**
4. **Share the COMPLETE console output** including:
   ```
   🔐 Starting Direct Google OAuth...
   📍 Extension ID: ...
   📍 Redirect URI: ...
   🔗 Direct Google OAuth URL: ...
   ✅ Got authorization code from Google
   🔄 Calling Edge Function to exchange code (server-side)...
   ❌ Edge Function exchange failed (status XXX): [FULL ERROR MESSAGE HERE]
   ```

5. **Also check Edge Function logs:**
   https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/functions/exchange-oauth-code/logs
   
   Share any errors from there too.

---

## 🎯 **Most Likely Issues (in order)**

1. **Secrets not added** → Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to Edge Function
2. **JWT verification enabled** → Disable it for `exchange-oauth-code` function
3. **Wrong OAuth client type** → Use Web Application (not Chrome Extension)
4. **Wrong redirect URI** → Must be exact chromiumapp.org URL
5. **Wrong client secret** → Copy again from Google Console (no extra spaces)

---

## 📞 **What to Share for Help**

If still not working, share:

1. ✅ Screenshot of Google Console OAuth client's redirect URIs
2. ✅ Screenshot of Supabase Edge Function secrets (names only, not values!)
3. ✅ Complete extension console logs from sign-in attempt
4. ✅ Edge Function logs from Supabase dashboard
5. ✅ Confirmation that JWT verification is disabled

---

**Follow the checklist, test, and share the detailed error logs!** 🔍

