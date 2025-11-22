# Session Persistence Issues - Root Cause Analysis

**Problem**: User gets logged out after closing/reopening extension 2-3 times, takes long time to show "logged in", sometimes auto-logs out.

---

## 🔍 Root Causes Identified

### Issue 1: ❌ StorageManager Auto-Clears Expired Sessions

**Location**: `lib/storage.ts` line 38-42

**Problem**:
```typescript
// Expiration check
if (sessionData.expiresAt && Date.now() > sessionData.expiresAt) {
  console.log('🕐 Session expired');
  await this.clearAuthSession();  // ❌ DELETES session immediately!
  return null;
}
```

**Impact**:
- When token expires (typically 1 hour), storage automatically clears the session
- User loses refresh token (which is still valid for 30 days!)
- No attempt to refresh before clearing
- User forced to log in again

**Why This Happens**:
1. User signs in → Token valid for 1 hour
2. User closes extension
3. 1+ hour passes
4. User reopens extension
5. `StorageManager.getAuthSession()` checks expiration
6. Token expired → **Entire session deleted** (including refresh token!)
7. User sees logged out state

---

### Issue 2: ❌ Background Script Clears Session on Refresh Errors

**Location**: `entrypoints/background.ts` line 387-404, 416-431

**Problem**:
```typescript
if (error) {
  console.error('❌ Token refresh failed:', error);
  // ... tries fallback ...
  if (!currentSession.data.session) {
    console.log('🚪 No valid session available, clearing storage');
    await StorageManager.clearAuthSession();  // ❌ Clears on ANY error!
  }
}
```

**Impact**:
- Any network hiccup during refresh → Session cleared
- Temporary Supabase API issues → User logged out
- Race conditions during popup open → Session cleared
- Too aggressive error handling

---

### Issue 3: ⚠️ Race Condition on Popup Open

**Sequence**:
1. User opens popup
2. `useAuth` hook initializes → Calls `AuthManager.initialize()`
3. `AuthManager` checks storage → Gets session
4. `AuthManager` sends message to background: `SUPABASE_GET_SESSION`
5. **Meanwhile**: Background script's 60-second interval runs
6. Background checks token expiry → Finds expired token
7. Background tries to refresh → Fails (network/timing)
8. Background clears session
9. `AuthManager` gets response: "No active session"
10. User sees logged out

**Why It Takes 2-3 Tries**:
- First open: Race condition, session cleared
- Second open: No session, user stays logged out
- Third open: Sometimes background refresh succeeds before popup checks

---

### Issue 4: ⚠️ No Grace Period for Token Expiry

**Problem**: Token expires at exact timestamp, no buffer for refresh

**Current Logic**:
```typescript
if (stored.expiresAt && Date.now() > stored.expiresAt) {
  // Expired! Clear everything!
}
```

**Better Logic**:
```typescript
if (stored.expiresAt && Date.now() > stored.expiresAt) {
  // Expired, but try to refresh first!
  if (stored.refreshToken) {
    const refreshed = await tryRefresh(stored.refreshToken);
    if (refreshed) return refreshed;
  }
  // Only clear if refresh also fails
}
```

---

## ✅ Solutions

### Fix 1: Don't Auto-Clear Expired Sessions

**Update `lib/storage.ts`**:

```typescript
static async getAuthSession(): Promise<AuthSession | null> {
  try {
    const sessionData = await this.storage.get<AuthSession>(this.KEY_AUTH_SESSION);
    if (!sessionData) return null;

    // ✅ Return session even if expired (let caller decide what to do)
    // Caller can attempt refresh with the refresh token
    if (sessionData.expiresAt && Date.now() > sessionData.expiresAt) {
      console.log('⚠️ Session token expired (but refresh token may still be valid)');
      // Don't clear! Return it so refresh can be attempted
    }

    return sessionData;
  } catch (err) {
    console.error('❌ Failed to get auth session:', err);
    return null;
  }
}
```

---

### Fix 2: Only Clear Session After Refresh Fails

**Update `entrypoints/background.ts`**:

```typescript
// Only clear if BOTH access token AND refresh token are invalid
if (error) {
  console.error('❌ Token refresh failed:', error);
  
  // Check if it's a refresh token error (401/403)
  if (error.message?.includes('refresh_token') || 
      error.message?.includes('invalid') ||
      error.status === 401 || error.status === 403) {
    console.log('🚪 Refresh token invalid, clearing session');
    await StorageManager.clearAuthSession();
  } else {
    // Network error or temporary issue - keep session for retry
    console.warn('⚠️ Temporary refresh error, will retry later');
  }
}
```

---

### Fix 3: Add Initialization Lock

**Update `lib/auth-manager.ts`**:

```typescript
private initializationPromise: Promise<void> | null = null;

async initialize(): Promise<void> {
  // Prevent concurrent initializations
  if (this.initializationPromise) {
    console.log('🔄 Auth initialization already in progress, waiting...');
    return this.initializationPromise;
  }

  if (this.isInitialized) {
    console.log('✅ Auth already initialized');
    return;
  }

  this.initializationPromise = this._doInitialize();
  
  try {
    await this.initializationPromise;
  } finally {
    this.initializationPromise = null;
  }
}

private async _doInitialize(): Promise<void> {
  // Existing initialization logic here
}
```

---

### Fix 4: Implement Proper Token Refresh Strategy

**New utility: `lib/token-refresh.ts`**:

```typescript
export async function refreshTokenIfNeeded(
  session: AuthSession
): Promise<AuthSession | null> {
  const timeUntilExpiry = session.expiresAt - Date.now();
  
  // If token valid for more than 5 minutes, no refresh needed
  if (timeUntilExpiry > 5 * 60 * 1000) {
    return session;
  }
  
  // Token expired or expiring soon, attempt refresh
  console.log('🔄 Token expired/expiring, attempting refresh...');
  
  if (!session.refreshToken) {
    console.error('❌ No refresh token available');
    return null;
  }
  
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'SUPABASE_REFRESH_TOKEN'
    });
    
    if (response?.success && response?.session) {
      console.log('✅ Token refreshed successfully');
      return response.session;
    }
    
    console.error('❌ Token refresh failed:', response?.error);
    return null;
  } catch (error) {
    console.error('❌ Token refresh error:', error);
    return null;
  }
}
```

---

## 📊 Impact Analysis

### Before Fixes

| Scenario | Result | User Experience |
|----------|--------|-----------------|
| Token expires (1 hour) | Session cleared | ❌ Forced re-login |
| Network hiccup during refresh | Session cleared | ❌ Forced re-login |
| Open popup while refresh running | Race condition | ⚠️ Sometimes works |
| Close/reopen 2-3 times | Eventually cleared | ❌ Unpredictable |

### After Fixes

| Scenario | Result | User Experience |
|----------|--------|-----------------|
| Token expires (1 hour) | Auto-refresh with refresh token | ✅ Stays logged in |
| Network hiccup during refresh | Retry on next check | ✅ Stays logged in |
| Open popup while refresh running | Initialization lock prevents race | ✅ Consistent |
| Close/reopen multiple times | Session persists | ✅ Stays logged in |

---

## 🧪 Testing Plan

### Test 1: Expired Token Handling

1. Sign in
2. Manually set `expiresAt` to past time in storage
3. Close and reopen popup
4. **Expected**: Auto-refresh, user stays logged in
5. **Current**: User logged out ❌

### Test 2: Network Error Resilience

1. Sign in
2. Disconnect internet
3. Wait for refresh interval
4. Reconnect internet
5. Open popup
6. **Expected**: Session persists, refresh retries
7. **Current**: Session cleared ❌

### Test 3: Rapid Open/Close

1. Sign in
2. Close popup
3. Immediately reopen (repeat 5 times quickly)
4. **Expected**: Stays logged in consistently
5. **Current**: Sometimes logs out ❌

### Test 4: Long-Term Session

1. Sign in
2. Keep extension open for 2+ hours
3. Interact with extension
4. **Expected**: Auto-refresh every hour, stays logged in
5. **Current**: Works if no errors ✅

---

## 🔧 Implementation Priority

1. **High Priority**: Fix StorageManager auto-clear (Fix 1)
   - Biggest impact
   - Simple change
   - Prevents data loss

2. **High Priority**: Improve error handling (Fix 2)
   - Prevents unnecessary logouts
   - Better user experience

3. **Medium Priority**: Add initialization lock (Fix 3)
   - Prevents race conditions
   - More complex change

4. **Low Priority**: Token refresh utility (Fix 4)
   - Nice to have
   - Can be added incrementally

---

## 📝 Additional Recommendations

### 1. Add Session Health Check

```typescript
async function checkSessionHealth(): Promise<boolean> {
  const session = await StorageManager.getAuthSession();
  if (!session) return false;
  
  // Check if refresh token is still valid
  if (session.refreshToken) {
    try {
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: session.refreshToken
      });
      return !error && !!data.session;
    } catch {
      return false;
    }
  }
  
  return false;
}
```

### 2. Add Retry Logic

```typescript
async function refreshWithRetry(
  refreshToken: string,
  maxRetries: number = 3
): Promise<Session | null> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: refreshToken
      });
      
      if (!error && data.session) {
        return data.session;
      }
      
      // Wait before retry (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
    } catch (error) {
      if (i === maxRetries - 1) throw error;
    }
  }
  
  return null;
}
```

### 3. Add Session Metrics

```typescript
interface SessionMetrics {
  lastRefresh: number;
  refreshCount: number;
  failedRefreshCount: number;
  lastError: string | null;
}

// Track metrics to identify patterns
const metrics: SessionMetrics = {
  lastRefresh: 0,
  refreshCount: 0,
  failedRefreshCount: 0,
  lastError: null
};
```

---

**Status**: ✅ Root causes identified  
**Next Step**: Implement fixes in priority order  
**Last Updated**: November 2025

