# 🔧 Authentication Issues - Diagnosis & Fix

**Date**: November 1, 2025  
**Issues**: NotificationService authentication error + Session not persisting

---

## 🐛 Issue #1: NotificationService "User not authenticated" Error

### Problem

After successful login, `NotificationService.fetchNotifications()` throws:
```
Error: User not authenticated
```

Despite console logs showing:
```
✅ Supabase session created
✅ Auth session stored via Plasmo storage
```

### Root Cause

**Supabase client context mismatch:**

1. **Background script** (`entrypoints/background.ts`):
   - Performs OAuth flow
   - Gets Supabase session
   - Stores in chrome.storage
   - Sets session in its Supabase client instance: `supabase.auth.setSession()`

2. **Popup script** (`entrypoints/popup/App.tsx`):
   - Has its OWN Supabase client instance (separate from background)
   - This client doesn't have the session set
   - NotificationService imports the popup's Supabase client
   - Calls `supabase.auth.getUser()` → returns null → "User not authenticated"

**The Problem**: Different JavaScript contexts = different Supabase client instances!

### Code Analysis

**NotificationService** (`lib/services/notification-service.ts:89-95`):
```typescript
private static async getCurrentUserId(): Promise<string> {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error('User not authenticated'); // ❌ THIS FAILS
  }
  return user.id;
}
```

**Why it fails**:
- `supabase` is imported from `lib/supabase.ts`
- In popup context, this client doesn't have the session
- Background script has the session, popup doesn't

### Solution Options

#### Option A: Initialize Supabase Session in Popup (Recommended)

Add session initialization when popup loads:

**Create**: `lib/init-supabase-session.ts`
```typescript
import { supabase } from './supabase';
import { StorageManager } from './storage';

/**
 * Initialize Supabase session from chrome.storage
 * Call this when popup/content script loads
 */
export async function initSupabaseSession(): Promise<boolean> {
  try {
    // Get session from storage
    const stored = await StorageManager.getAuthSession();
    
    if (stored && stored.accessToken) {
      // Set session in local Supabase client
      const { error } = await supabase.auth.setSession({
        access_token: stored.accessToken,
        refresh_token: stored.refreshToken || ''
      });
      
      if (error) {
        console.error('❌ Failed to set Supabase session:', error);
        return false;
      }
      
      console.log('✅ Supabase session initialized from storage');
      return true;
    }
    
    console.log('ℹ️ No stored session found');
    return false;
  } catch (error) {
    console.error('❌ Error initializing Supabase session:', error);
    return false;
  }
}
```

**Update**: `entrypoints/popup/App.tsx` (add to useEffect):
```typescript
useEffect(() => {
  // Initialize Supabase session before anything else
  initSupabaseSession().then(initialized => {
    if (!initialized) {
      console.warn('⚠️ Supabase session not initialized');
    }
  });

  // ... rest of useEffect code
}, []);
```

#### Option B: Use StorageManager Instead of Supabase Client

Modify NotificationService to get user ID from storage instead of Supabase:

**Update**: `lib/services/notification-service.ts:89-95`
```typescript
import { StorageManager } from '../storage';

private static async getCurrentUserId(): Promise<string> {
  // Get user ID from chrome.storage instead of Supabase client
  const session = await StorageManager.getAuthSession();
  if (!session || !session.user) {
    throw new Error('User not authenticated');
  }
  // Use google_id as it's the Supabase user ID
  return session.user.google_id;
}
```

**Pros**: 
- Simpler, no session initialization needed
- Works across all contexts
- Single source of truth (chrome.storage)

**Cons**:
- Storage could be out of sync with actual Supabase session

---

## 🐛 Issue #2: Session Not Persisting / Auto-Logout

### Problem

Users are automatically logged out after some time and must sign in again.

### Root Causes

#### 1. Token Expiry Without Refresh

**Current behavior** (from `entrypoints/background.ts:322-438`):
- Token refresh check runs every 60 seconds
- Refreshes if expiring within 15 minutes
- BUT: Only in background script context

**Problem**: 
- If background script is unloaded by Chrome (service worker lifecycle)
- Refresh interval stops
- Token expires
- User logged out

#### 2. Session Not Synced Across Contexts

**Current behavior**:
- Background has session
- Popup may not have session (different Supabase client)
- Popup thinks user is logged out

### Solution

#### Fix 1: Make Token Refresh More Robust

**Update**: `entrypoints/background.ts` (add alarm-based refresh):

```typescript
// Replace setInterval with chrome.alarms for reliability
chrome.alarms.create('token-refresh', { 
  periodInMinutes: 1 // Check every minute
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'token-refresh') {
    try {
      const stored = await StorageManager.getAuthSession();
      if (!stored || !stored.expiresAt) return;
      
      const timeUntilExpiry = stored.expiresAt - Date.now();
      
      // Refresh if expiring within 15 minutes
      if (timeUntilExpiry < 15 * 60 * 1000 && timeUntilExpiry > 0) {
        console.log('🔄 Token expiring soon, refreshing...');
        
        const { data, error } = await supabase.auth.refreshSession({
          refresh_token: stored.refreshToken
        });
        
        if (error) {
          console.error('❌ Token refresh failed:', error);
          // Clear session on refresh failure
          await StorageManager.clearAuthSession();
          return;
        }
        
        if (data.session) {
          console.log('✅ Token refreshed successfully');
          
          // Update stored session with new tokens
          const updatedSession = {
            ...stored,
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
            expiresAt: (data.session.expires_at || 0) * 1000
          };
          
          await StorageManager.setAuthSession(updatedSession);
          
          // Update Supabase client session
          await supabase.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token
          });
        }
      }
    } catch (error) {
      console.error('❌ Token refresh check failed:', error);
    }
  }
});
```

**Why this is better**:
- `chrome.alarms` survive service worker unload/reload
- More reliable than `setInterval`
- Persists across browser restarts

#### Fix 2: Session Sync on Popup Open

**Update**: `entrypoints/popup/App.tsx`:

```typescript
useEffect(() => {
  // Initialize Supabase session from storage
  const initSession = async () => {
    try {
      const stored = await StorageManager.getAuthSession();
      
      if (stored && stored.accessToken) {
        // Check if token is expired
        if (stored.expiresAt && Date.now() >= stored.expiresAt) {
          console.warn('⚠️ Stored token is expired, requesting refresh...');
          
          // Ask background to refresh
          chrome.runtime.sendMessage(
            { type: 'SUPABASE_REFRESH_TOKEN' },
            (response) => {
              if (response?.success) {
                // Initialize with new session
                initSupabaseSession();
              } else {
                // Clear expired session
                StorageManager.clearAuthSession();
              }
            }
          );
        } else {
          // Token still valid, initialize Supabase client
          await supabase.auth.setSession({
            access_token: stored.accessToken,
            refresh_token: stored.refreshToken || ''
          });
          console.log('✅ Supabase session restored in popup');
        }
      }
    } catch (error) {
      console.error('❌ Error restoring session:', error);
    }
  };
  
  initSession();
  
  // ... rest of useEffect
}, []);
```

#### Fix 3: Add Refresh Token Message Handler

**Update**: `entrypoints/background.ts` (add new handler):

```typescript
// Add to message listeners
else if (message.type === 'SUPABASE_REFRESH_TOKEN') {
  handleTokenRefresh(sendResponse);
  return true;
}

// Add handler function
async function handleTokenRefresh(sendResponse: (resp: any) => void) {
  try {
    const stored = await StorageManager.getAuthSession();
    
    if (!stored || !stored.refreshToken) {
      sendResponse({ success: false, error: 'No refresh token available' });
      return;
    }
    
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: stored.refreshToken
    });
    
    if (error || !data.session) {
      console.error('❌ Token refresh failed:', error);
      await StorageManager.clearAuthSession();
      sendResponse({ success: false, error: 'Token refresh failed' });
      return;
    }
    
    console.log('✅ Token refreshed successfully');
    
    // Update stored session
    const updatedSession = {
      ...stored,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: (data.session.expires_at || 0) * 1000
    };
    
    await StorageManager.setAuthSession(updatedSession);
    
    sendResponse({ success: true, session: updatedSession });
  } catch (error) {
    console.error('❌ Token refresh error:', error);
    sendResponse({ success: false, error: 'Token refresh error' });
  }
}
```

---

## 📋 Implementation Checklist

### Priority 1: Fix NotificationService (Immediate)

- [ ] Choose Option A or Option B (recommend Option B for simplicity)
- [ ] If Option A: Create `lib/init-supabase-session.ts`
- [ ] If Option B: Update `NotificationService.getCurrentUserId()` to use StorageManager
- [ ] Update `entrypoints/popup/App.tsx` to initialize session
- [ ] Test: Open popup, verify no "User not authenticated" error

### Priority 2: Fix Session Persistence

- [ ] Replace `setInterval` with `chrome.alarms` for token refresh
- [ ] Add session restoration in popup
- [ ] Add token expiry check before using stored session
- [ ] Add `SUPABASE_REFRESH_TOKEN` message handler
- [ ] Test: Wait for token to near expiry, verify auto-refresh
- [ ] Test: Close/reopen extension, verify session persists

### Priority 3: Verification

- [ ] Sign in successfully
- [ ] Open notifications, verify no auth error
- [ ] Close popup, wait 5 minutes, reopen
- [ ] Verify still authenticated
- [ ] Wait for token refresh interval
- [ ] Check background console for refresh logs
- [ ] Force token expiry (set `expiresAt` to past)
- [ ] Verify auto-refresh triggers

---

## 🧪 Testing Script

```javascript
// Run in background service worker console

// Test 1: Check current session
chrome.storage.local.get('auth-session', (result) => {
  const session = result['auth-session'];
  console.log('Current session:', {
    hasSession: !!session,
    hasAccessToken: !!session?.accessToken,
    expiresAt: session?.expiresAt ? new Date(session.expiresAt) : null,
    timeUntilExpiry: session?.expiresAt ? (session.expiresAt - Date.now()) / 1000 / 60 : null,
    expired: session?.expiresAt ? Date.now() >= session.expiresAt : null
  });
});

// Test 2: Check Supabase session
supabase.auth.getSession().then(({ data, error }) => {
  console.log('Supabase session:', {
    hasSession: !!data.session,
    hasUser: !!data.session?.user,
    expiresAt: data.session?.expires_at ? new Date(data.session.expires_at * 1000) : null,
    error
  });
});

// Test 3: Force token refresh
chrome.runtime.sendMessage({ type: 'SUPABASE_REFRESH_TOKEN' }, (response) => {
  console.log('Refresh result:', response);
});

// Test 4: Check alarms
chrome.alarms.getAll((alarms) => {
  console.log('Active alarms:', alarms);
});
```

---

## 🎯 Expected Results After Fix

### NotificationService
```
✅ User authenticated
✅ Fetching notifications successful
✅ No "User not authenticated" errors
```

### Session Persistence
```
✅ Session persists across popup close/open
✅ Token auto-refreshes before expiry
✅ No unexpected logouts
✅ Session survives browser restart (until token expiry)
```

### Console Logs
```
// Background
✅ Supabase session initialized from storage
🔄 Token expiring in 14 minutes, refreshing...
✅ Token refreshed successfully
✅ Alarm-based refresh working

// Popup
✅ Supabase session restored in popup
✅ NotificationService: User ID retrieved
✅ Notifications fetched successfully
```

---

## 📚 Related Files

- `lib/services/notification-service.ts` - NotificationService
- `entrypoints/background.ts` - Background script (OAuth + refresh)
- `entrypoints/popup/App.tsx` - Popup initialization
- `lib/storage.ts` - StorageManager
- `lib/supabase.ts` - Supabase client
- `lib/auth-manager.ts` - Auth state management

---

## 🔍 Debugging Tips

### Check if session is in storage
```javascript
chrome.storage.local.get('auth-session', console.log);
```

### Check if Supabase client has session
```javascript
supabase.auth.getSession().then(console.log);
```

### Check token expiry
```javascript
chrome.storage.local.get('auth-session', (r) => {
  const exp = r['auth-session']?.expiresAt;
  if (exp) {
    const now = Date.now();
    const remaining = (exp - now) / 1000 / 60;
    console.log(`Token expires in ${remaining.toFixed(1)} minutes`);
  }
});
```

### Force session sync
```javascript
// In popup console
import { initSupabaseSession } from '../lib/init-supabase-session';
initSupabaseSession().then(console.log);
```

---

**Status**: 🔧 Fixes documented, ready for implementation  
**Estimated Time**: 1-2 hours  
**Priority**: High (authentication is critical)


