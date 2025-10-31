# 🔧 Fix: "client_secret is missing" Error

## 🎯 **What Was The Problem**

Error: `"client_secret is missing"` when exchanging OAuth code

**Root Cause:** Google's "Web Application" OAuth clients REQUIRE `client_secret` for token exchange, even with PKCE.

**Why it's a problem:** Can't put `client_secret` in extension code (would be exposed to users - security risk!).

---

## ✅ **The Solution: Server-Side Token Exchange**

Created a new Supabase Edge Function that does the token exchange **server-side** where `client_secret` is safe.

### **New Architecture:**

**Before (Broken):**
```
Extension → Google OAuth → Extension gets code
Extension exchanges code with Google (needs client_secret) ❌
Error: client_secret missing!
```

**After (Fixed):**
```
Extension → Google OAuth → Extension gets code
Extension → Supabase Edge Function (with code)
Edge Function exchanges code with Google (has client_secret) ✅
Edge Function → Returns Supabase session to extension ✅
```

---

## 🚀 **What I Did**

### 1. **Created New Edge Function: `exchange-oauth-code`**
- **Status:** ✅ Already deployed
- **URL:** `https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/exchange-oauth-code`
- **Purpose:** Exchange OAuth code for tokens server-side (keeps client_secret secure)

### 2. **Updated Extension Code**
- Extension now calls Edge Function instead of Google directly
- Token exchange happens server-side
- Extension receives ready-to-use Supabase session

### 3. **Rebuilt Extension**
- ✅ Already built
- Ready to test after you add secrets

---

## ⚠️ **ACTION REQUIRED: Add Google Client Secret to Supabase**

### **Step 1: Get Your Google Client Secret**

**Go to Google Cloud Console:**
https://console.cloud.google.com/apis/credentials

1. **Find your Web Application OAuth client** (the one you created earlier)
2. **Click on it to open details**
3. **You'll see two values:**
   ```
   Client ID:     122092267992-4dq1j2ib67ttrfjt4tim4f64kdnp34sh.apps.googleusercontent.com
   Client secret: GOCSPX-xxxxxxxxxxxxxxxxxxxxxx
   ```
4. **Copy the Client secret** (starts with `GOCSPX-`)

---

### **Step 2: Add Secrets to Supabase Edge Function**

**Go to Supabase Dashboard:**
https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/settings/functions

**Click on `exchange-oauth-code` function → Secrets tab**

**Add these 2 secrets:**

#### **Secret 1:**
```
Key:   GOOGLE_CLIENT_ID
Value: [Your Google OAuth Client ID]
```
Example: `122092267992-4dq1j2ib67ttrfjt4tim4f64kdnp34sh.apps.googleusercontent.com`

#### **Secret 2:**
```
Key:   GOOGLE_CLIENT_SECRET
Value: [Your Google OAuth Client Secret]
```
Example: `GOCSPX-xxxxxxxxxxxxxxxxxxxxxx`

**Click "Save"**

---

## 🔐 **Also Add Secrets for Other Edge Functions**

While you're there, add secrets for the other Edge Functions too:

### **For `get-temp-key` Function:**

Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/settings/functions

Click `get-temp-key` → Secrets tab → Add:

```
Key:   PORTKEY_API_KEY
Value: [Your master Portkey API key from portkey.ai]

Key:   OPENAI_API_KEY
Value: [Your OpenAI API key starting with sk-proj-...]
```

Optional (if you use these providers):
```
Key:   ANTHROPIC_API_KEY
Value: [Your Anthropic/Claude API key]

Key:   GOOGLE_API_KEY
Value: [Your Google AI/Gemini API key]
```

---

## 📊 **How It Works Now**

### **Complete OAuth Flow:**

```
1. User clicks "Sign In"
   ↓
2. Extension opens Google OAuth with PKCE
   - Generates code_verifier (random string)
   - Creates code_challenge (SHA-256 hash)
   - Sends code_challenge to Google
   ↓
3. User authenticates with Google
   ↓
4. Google redirects to extension with authorization code
   - Extension receives: code
   - Extension has: code_verifier (from step 2)
   ↓
5. Extension calls Supabase Edge Function
   - Sends: code + code_verifier + redirect_uri
   ↓
6. Edge Function exchanges with Google (server-side)
   - Has: client_id, client_secret (from secrets)
   - Sends: code + code_verifier + client_id + client_secret
   ↓
7. Google returns tokens (id_token, access_token, refresh_token)
   ↓
8. Edge Function signs in to Supabase with id_token
   ↓
9. Edge Function returns Supabase session to extension
   ↓
10. Extension sets session and user is signed in! ✅
```

---

## 🧪 **Testing**

### **After Adding Secrets:**

1. **Reload Extension:**
   ```
   chrome://extensions → Click refresh on your extension
   ```

2. **Open Extension Console:**
   - On `chrome://extensions` page
   - Click "service worker" under your extension
   - Background console opens

3. **Test Sign-In:**
   - Open extension popup
   - Click "Sign In"
   - Select your Google account

4. **Expected Console Logs:**
   ```
   🔐 Starting Direct Google OAuth for Chrome Extension...
   📍 Extension ID: cjcmhadgefpbdehdocldgonhnleabibc
   📍 Redirect URI: https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org
   🔗 Direct Google OAuth URL: https://accounts.google.com/...
   🌐 Launching Chrome web auth flow...
   ✅ Got redirect URL from OAuth flow
   ✅ Got authorization code from Google
   🔄 Calling Edge Function to exchange code (server-side)...
   ✅ Edge Function returned Supabase session
   ✅ Supabase session created
   ✅ User signed in: your.email@gmail.com
   ```

5. **If you see this → SUCCESS!** ✅

---

## 🐛 **Troubleshooting**

### **Error: "Server configuration error"**
**Fix:** You forgot to add `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` to the Edge Function secrets.

### **Error: "Failed to exchange code for tokens"**
**Fix:** 
1. Check that the client secret is correct (copy it again from Google Console)
2. Verify redirect URI in Google Console is: `https://cjcmhadgefpbdehdocldgonhnleabibc.chromiumapp.org`

### **Error: "invalid_client"**
**Fix:** The client ID or client secret is wrong. Double-check them in Google Console.

---

## 📋 **Complete Secrets Checklist**

### **Edge Function: `exchange-oauth-code`**
- [ ] `GOOGLE_CLIENT_ID` = Your Google OAuth client ID
- [ ] `GOOGLE_CLIENT_SECRET` = Your Google OAuth client secret (starts with GOCSPX-)

### **Edge Function: `get-temp-key`**
- [ ] `PORTKEY_API_KEY` = Your master Portkey API key
- [ ] `OPENAI_API_KEY` = Your OpenAI API key (starts with sk-proj- or sk-)
- [ ] `ANTHROPIC_API_KEY` = Optional, for Claude
- [ ] `GOOGLE_API_KEY` = Optional, for Gemini

### **Edge Function: `report-usage`**
- [ ] No secrets needed ✅

---

## 🎯 **Summary**

### **What Changed:**
- ✅ New Edge Function `exchange-oauth-code` deployed
- ✅ Extension updated to use Edge Function
- ✅ Token exchange now happens server-side (secure!)
- ✅ Extension rebuilt and ready

### **What You Need To Do:**
1. Get Google Client Secret from Google Console
2. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `exchange-oauth-code` Edge Function
3. Add `PORTKEY_API_KEY` and `OPENAI_API_KEY` to `get-temp-key` Edge Function
4. Reload extension and test sign-in

---

**Add those secrets and test - OAuth should work now!** 🚀

