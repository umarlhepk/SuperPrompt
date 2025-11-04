# 🔧 Authentication Troubleshooting Fixes

**Date**: November 1, 2025  
**Issues Fixed**: Chrome tabs API errors, token refresh warnings, session initialization failures

---

## 🐛 Issues Resolved

### 1. ❌ `Unchecked runtime.lastError: No tab with id: 1282170934`

**Cause**: Chrome extension tried to send messages to tabs that were already closed or didn't exist.

**Fixed in**:
- `entrypoints/popup/App.tsx` - SettingsTab `chrome.tabs.sendMessage` calls
- `entrypoints/background.ts` - Tab update listeners and query handlers

**Solution**: Added error callback handlers to suppress harmless `runtime.lastError` warnings when tabs are closed.

```typescript
// Before
chrome.tabs.sendMessage(tab.id, message).catch(() => {});

// After  
chrome.tabs.sendMessage(tab.id, message, () => {
  if (chrome.runtime.lastError) {
    // Silently ignore errors (tab might be closed)
  }
});
```

---

### 2. ⚠️ `Token refresh failed or no token available`

**Cause**: Function was logging warnings even when user was simply not logged in (normal state).

**Fixed in**: `lib/init-supabase-session.ts` - `ensureTokenFresh()`

**Changes**:
- ✅ Better logging: Distinguishes between "no session" (normal) vs "refresh failed" (error)
- ✅ Handles missing `expiresAt` timestamp gracefully
- ✅ Suppresses `message port closed` errors (common Chrome extension quirk)
- ✅ More informative warnings

```typescript
// Before
if (!stored || !stored.expiresAt) {
  return false; // ❌ Silent failure
}

// After
if (!stored) {
  console.log('ℹ️ No stored session - user not logged in'); // ✅ Informative
  return false;
}

if (!stored.expiresAt) {
  console.warn('⚠️ Stored session missing expiresAt timestamp'); // ✅ Clear warning
  return false;
}
```

---

### 3. ⚠️ `Popup: Failed to initialize Supabase session`

**Cause**: Function was warning on every popup load, even when user wasn't logged in (normal state).

**Fixed in**: 
- `lib/init-supabase-session.ts` - `initSupabaseSession()`
- `entrypoints/popup/App.tsx` - Auth initialization logic

**Changes**:
- ✅ Early return if no session exists (no warning needed)
- ✅ Attempts token refresh if token is expired before giving up
- ✅ Only warns if session exists but fails to initialize (actual error)
- ✅ Better error messages

```typescript
// Before
const stored = await StorageManager.getAuthSession();
if (!stored || !stored.accessToken) {
  console.log('ℹ️ No stored session found');
  return false; // Then warns anyway
}

// After
const stored = await StorageManager.getAuthSession();
if (!stored || !stored.accessToken) {
  console.log('ℹ️ No stored session found - user may not be logged in yet');
  return false; // No warning if user just isn't logged in
}

// If expired, try to refresh first
if (stored.expiresAt && Date.now() >= stored.expiresAt) {
  console.warn('⚠️ Stored token is expired, attempting refresh...');
  const refreshed = await ensureTokenFresh();
  if (refreshed) {
    // Re-fetch and continue
  }
}
```

---

## 🔍 What Changed

### Files Modified

1. **`entrypoints/popup/App.tsx`**
   - ✅ Added `StorageManager` import
   - ✅ Added early session check before attempting initialization
   - ✅ Fixed `chrome.tabs.sendMessage` error handling
   - ✅ Better conditional warnings (only warn on actual errors)

2. **`lib/init-supabase-session.ts`**
   - ✅ Improved `ensureTokenFresh()` error handling
   - ✅ Better distinction between "no session" vs "error"
   - ✅ Suppressed harmless Chrome API errors
   - ✅ Enhanced `initSupabaseSession()` to attempt refresh on expired tokens

3. **`entrypoints/background.ts`**
   - ✅ Fixed `chrome.tabs.sendMessage` error handling in tab listeners
   - ✅ Added null check for `tab.id` in `handleGetCurrentTabInfo`

---

## ✅ Expected Behavior After Fix

### Normal Flow (User Not Logged In)
```
ℹ️ No stored session - user needs to log in
```
**No warnings** - This is expected behavior!

### Normal Flow (User Logged In)
```
✅ Token is fresh (expires in 45.2 min)
✅ Supabase session initialized successfully
👤 User: user@example.com
✅ Popup: Supabase session initialized
```

### Token Expiring Soon
```
🔄 Token expiring in 10.3 min, requesting refresh...
🔄 Token refresh requested...
✅ Token refreshed successfully
✅ Popup: Supabase session initialized
```

### Error Cases (Now Properly Handled)
```
⚠️ Stored token is expired, attempting refresh...
✅ Token refreshed successfully
✅ Popup: Supabase session initialized
```

OR if refresh fails:
```
⚠️ Stored token is expired, attempting refresh...
⚠️ Token refresh failed: Token refresh failed
⚠️ Popup: Failed to initialize Supabase session (may need to re-login)
```

---

## 🧪 Testing

### 1. Test Normal Login Flow
1. Open extension popup
2. Sign in with Google
3. Check console - should see:
   - ✅ `Token is fresh`
   - ✅ `Supabase session initialized`
   - ✅ `Popup: Supabase session initialized`

### 2. Test Not Logged In State
1. Log out or clear storage
2. Open extension popup
3. Check console - should see:
   - ℹ️ `No stored session - user needs to log in`
   - **No warnings** ✅

### 3. Test Token Refresh
1. Wait for token to expire (or manually set `expiresAt` in storage to past date)
2. Open extension popup
3. Check console - should see refresh attempt:
   - 🔄 `Token expiring in X min, requesting refresh...`
   - ✅ `Token refreshed successfully` (if refresh succeeds)

### 4. Test Tab Errors (Should Be Suppressed)
1. Open extension popup
2. Toggle "Prompt Refinement" setting
3. Check console - should **NOT** see:
   - ❌ `Unchecked runtime.lastError: No tab with id: ...`

---

## 🎯 Summary

### Before
- ❌ Console spam with harmless warnings
- ❌ Confusing error messages (logged even when user not logged in)
- ❌ Chrome tabs API errors visible to users

### After
- ✅ Clean console output (only real errors)
- ✅ Informative messages (distinguishes normal vs error states)
- ✅ Suppressed harmless Chrome API errors
- ✅ Better error recovery (attempts token refresh before failing)

---

## 📋 Additional Notes

### Chrome Extension Context Issues

Chrome extensions have different execution contexts:
- **Background Service Worker**: Persistent, handles auth
- **Popup**: Short-lived, needs session restored on mount
- **Content Scripts**: Page context, needs session from storage

The fixes ensure proper session synchronization between contexts without spamming console with warnings.

### Token Refresh Flow

1. Popup checks if session exists
2. If exists, checks if token is expiring soon (< 15 min)
3. If expiring, sends message to background script
4. Background script performs actual refresh
5. Updated session stored back to `chrome.storage.local`
6. Popup initializes Supabase client with fresh session

---

**Status**: ✅ All Issues Fixed  
**Next Step**: Test in browser and verify clean console output

