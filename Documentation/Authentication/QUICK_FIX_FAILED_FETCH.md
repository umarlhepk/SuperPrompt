# Quick Fix: Failed to Fetch Error

**Error**: `TypeError: Failed to fetch` during Supabase sign-in

**Root Cause**: Wrong Supabase URL in extension build

---

## ⚡ 30-Second Fix

### Step 1: Update `.env` File

Create or update `.env` in project root:

```bash
VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Get your anon key**: [Supabase Dashboard](https://supabase.com/dashboard/project/senpipxiwgpigxtxrfem/settings/api)

---

### Step 2: Rebuild Extension

```bash
pnpm build
```

---

### Step 3: Reload Extension

1. Go to `chrome://extensions/`
2. Find your extension
3. Click **Reload** 🔄
4. Test sign-in again

---

## ✅ Verify Fix

After rebuilding, check the built code:

```bash
grep -o "senpipxiwgpigxtxrfem" .output/chrome-mv3/background.js | head -1
```

**Should output**: `senpipxiwgpigxtxrfem`

**If empty**: Environment variable not set correctly

---

## 🔍 What Was Wrong?

The `wxt.config.ts` had a hardcoded fallback URL:
- ❌ Old: `https://viewbqiflcsrjltctnpa.supabase.co` (wrong project)
- ✅ New: `https://senpipxiwgpigxtxrfem.supabase.co` (your project)

**Fixed**: Updated the fallback URL to match your actual project.

**But**: You still need to set `VITE_SUPABASE_URL` in `.env` to ensure it's always correct.

---

## 📋 Complete Checklist

- [ ] `.env` file exists with `VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co`
- [ ] `.env` has correct `VITE_SUPABASE_ANON_KEY`
- [ ] Ran `pnpm build`
- [ ] Verified built code has correct URL
- [ ] Reloaded extension in Chrome
- [ ] Tested sign-in

---

## 🆘 Still Not Working?

### Check Console Logs

Open extension popup → Right-click → Inspect → Console

**Look for**:
```
🔄 Calling Edge Function to exchange code (server-side)...
```

**Then check Network tab**:
- Find request to `exchange-oauth-code`
- Check the **Request URL**:
  - ✅ Should be: `https://senpipxiwgpigxtxrfem.supabase.co/functions/v1/exchange-oauth-code`
  - ❌ If different: URL still wrong

---

### Test Edge Function Directly

```bash
curl -X POST https://senpipxiwgpigxtxrfem.supabase.co/functions/v1/exchange-oauth-code \
  -H "Content-Type: application/json" \
  -H "apikey: YOUR_ANON_KEY" \
  -d '{"code":"test","codeVerifier":"test","redirectUri":"test"}'
```

**Expected**: `400 Bad Request` (function exists, just needs valid params)

**If connection refused**: Network/firewall issue

---

## 📚 More Help

- **Full troubleshooting**: See `docs/auth/FAILED_TO_FETCH_TROUBLESHOOTING.md`
- **OAuth setup**: See `docs/auth/OAUTH_CONFIGURATION_GUIDE.md`

---

**Status**: ✅ Fixed in code  
**Action Required**: Set `.env` and rebuild

