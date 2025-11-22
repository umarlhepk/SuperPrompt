# Error Quick Reference Card

Quick lookup for common errors and their immediate solutions.

---

## 🔴 Authentication Errors

| Error Message | Quick Fix |
|--------------|-----------|
| `Chrome storage not available` | Reload extension at `chrome://extensions/` |
| `Not authenticated - please sign in` | Click extension icon → Sign in with Google |
| `Invalid or expired token` | Sign out → Sign in again |
| `No active session` | Sign in through extension popup |

---

## 🔴 API Errors

| Error Message | Quick Fix |
|--------------|-----------|
| `Portkey API error: 401` | Sign out → Sign in (refreshes virtual key) |
| `Invalid API Key` | Sign out → Sign in (generates new key) |
| `Failed to get virtual key` | Check internet connection → Sign in |
| `Edge Function error` | Check Supabase Edge Function deployment |

---

## 🔴 Storage Errors

| Error Message | Quick Fix |
|--------------|-----------|
| `Failed to store auth session` | Check extension permissions → Reload |
| `Failed to get auth session` | Clear storage → Sign in again |
| `Storage not available` | Reload extension → Check incognito permissions |

---

## ⚡ One-Liners

```javascript
// Check if signed in
chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, r => console.log(r.success ? '✅ Signed in' : '❌ Not signed in'))

// Force sign out
chrome.runtime.sendMessage({ type: 'SUPABASE_SIGN_OUT' }, console.log)

// Clear all data
chrome.storage.local.clear(() => console.log('✅ Cleared'))

// Check storage
chrome.storage.local.get(null, console.log)
```

---

## 🎯 Decision Tree

```
Error occurs
  ↓
Is it auth-related? (mentions "authenticated", "sign in", "token")
  ↓ YES
  Sign out → Sign in
  ↓
  Still failing?
    ↓ YES
    Clear storage → Sign in
    ↓
    Still failing?
      ↓ YES
      Check environment variables
      Check Edge Function deployment
      
  ↓ NO (API error)
  Is it "401" or "Invalid API Key"?
    ↓ YES
    Sign out → Sign in (refreshes virtual key)
    ↓
    Still failing?
      ↓ YES
      Check Portkey configuration
      Check Edge Function logs
```

---

## 📋 Pre-Flight Checklist

Before reporting an issue, verify:

- [ ] Extension is loaded and enabled
- [ ] Signed in (check extension popup)
- [ ] Internet connection working
- [ ] Not in incognito mode (unless extension has permission)
- [ ] Environment variables set correctly
- [ ] Supabase Edge Functions deployed
- [ ] Browser console shows detailed errors

---

## 🔧 Emergency Reset

If nothing works:

```bash
# 1. Clear browser data
# In browser console:
chrome.storage.local.clear()

# 2. Rebuild extension
npm run build

# 3. Reload extension
# Go to chrome://extensions/ → Click refresh

# 4. Sign in again
# Click extension icon → Sign in with Google
```

---

## 📞 Debug Contacts

- **Console Logs:** Look for 🔑, ✅, ❌ emojis
- **Network Tab:** Check calls to `supabase.co` and `portkey.ai`
- **Storage Tab:** Check `chrome.storage.local` → `auth_session`
- **Background Script:** Check service worker console

---

**Last Updated:** November 22, 2025





