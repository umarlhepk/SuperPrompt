# Auto-Logout Troubleshooting Guide

## 🔍 Problem Analysis

The auto-logout issue in Chrome extensions with Supabase auth typically stems from:

1. **Token Expiry**: Access tokens expire (default 1 hour) and refresh fails
2. **Session Desynchronization**: Mismatch between Supabase client and local storage
3. **Service Worker Lifecycle**: Chrome can terminate background scripts, losing in-memory state
4. **Storage Issues**: Chrome storage cleared or corrupted
5. **Network Issues**: Failed refresh requests due to connectivity

## 🛠️ Solutions Implemented

### 1. Enhanced Token Refresh System

**Background Script (`entrypoints/background.ts`)**:
- ✅ Increased refresh frequency to every 60 seconds (was 2 minutes)
- ✅ Extended refresh buffer to 15 minutes before expiry (was 10 minutes)
- ✅ Added fallback refresh strategy if primary fails
- ✅ Auto-sync between Supabase client and storage on desync detection
- ✅ Graceful handling of expired tokens with refresh attempts

### 2. Session Recovery System

**Auth Manager (`lib/auth-manager.ts`)**:
- ✅ Added session recovery before marking user as logged out
- ✅ Multi-strategy recovery: Supabase session check, token refresh, storage restoration

**Background Script**:
- ✅ New `RECOVER_SESSION` message handler
- ✅ Attempts to rebuild session from available tokens
- ✅ Falls back to refresh token if Supabase session missing

### 3. Comprehensive Diagnostics

**Auth Debugger (`lib/auth-debug.ts`)**:
- ✅ Full session state inspection across all layers
- ✅ Continuous monitoring with desync detection and auto-repair
- ✅ Detailed logging of logout causes
- ✅ Manual testing utilities for token refresh and persistence

### 4. Resilient Supabase Configuration

**Supabase Client (`lib/supabase.ts`)**:
- ✅ Optimized client settings for Chrome extensions
- ✅ Custom headers for better request tracking
- ✅ Disabled built-in persistence (handled by extension storage)

## 🔧 Debugging Tools

### Open Developer Console

Press `F12` in the extension popup and run these commands:

```javascript
// Full diagnostic scan
AuthDebugger.diagnoseAutoLogout()

// Start continuous monitoring (30s intervals)
AuthDebugger.startMonitoring()

// Stop monitoring
AuthDebugger.stopMonitoring()

// Test token refresh manually
AuthDebugger.testTokenRefresh()

// Test session persistence
AuthDebugger.testSessionPersistence()
```

### Monitor Background Script

1. Go to `chrome://extensions/`
2. Click "service worker" next to your extension
3. Watch console logs for auth events

### Check Storage Directly

```javascript
// Check Chrome storage
chrome.storage.local.get(null, console.log)

// Check specific auth session
chrome.storage.local.get('auth_session', console.log)
```

## 🚨 Common Issues & Fixes

### Issue 1: "User logged out after a few minutes"

**Symptoms**: User authenticated but gets logged out randomly
**Cause**: Token expiry without successful refresh
**Fix**: 
```javascript
// Check if tokens are refreshing properly
AuthDebugger.startMonitoring()
// Look for "Token expiring in X minutes, refreshing..." logs
```

### Issue 2: "Login state not persisting after extension reload"

**Symptoms**: User must re-login after extension restart
**Cause**: Session not being stored or restored properly
**Fix**:
```javascript
// Test storage persistence
AuthDebugger.testSessionPersistence()
// Check if Chrome storage has auth_session key
```

### Issue 3: "Background script not responding"

**Symptoms**: Popup shows loading forever or errors
**Cause**: Service worker terminated or crashed
**Fix**:
1. Go to `chrome://extensions/`
2. Click "Reload" on the extension
3. Check service worker console for errors

### Issue 4: "Token refresh failing"

**Symptoms**: Console shows "Token refresh failed" errors
**Cause**: Network issues or invalid refresh token
**Fix**:
```javascript
// Manual refresh test
AuthDebugger.testTokenRefresh()
// If fails, user needs to re-authenticate
```

## 📊 Monitoring in Production

### Enable Logging
The system logs all auth events with emojis for easy identification:
- 🔄 Token refresh events
- ✅ Successful operations
- ❌ Failures and errors
- ⚠️ Warnings about potential issues
- 🚪 Logout events with cause investigation

### Key Metrics to Watch
1. **Token Refresh Success Rate**: Should be >95%
2. **Session Recovery Success Rate**: Should handle most temporary issues
3. **Time Between Refresh Attempts**: Should be ~60 seconds
4. **Desync Detection Frequency**: Should be rare (<1% of checks)

## 🔬 Advanced Debugging

### Simulate Token Expiry
```javascript
// Force token to expire for testing
chrome.storage.local.get('auth_session', (data) => {
  const session = data.auth_session;
  session.expiresAt = Date.now() - 1000; // 1 second ago
  chrome.storage.local.set({ auth_session: session });
});
```

### Test Network Failure
```javascript
// Temporarily disable network and see recovery behavior
// Use Chrome DevTools Network tab to simulate offline
```

### Check Supabase Client State
```javascript
// In background script console
supabase.auth.getSession().then(console.log)
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth Event:', event, !!session);
});
```

## 🏥 Emergency Recovery

If users are stuck in login loops:

### Quick Fix #1: Clear Storage
```javascript
chrome.storage.local.clear()
// User will need to re-login but should work normally
```

### Quick Fix #2: Reset Auth Manager
```javascript
// In popup console
location.reload()
// Forces re-initialization of auth system
```

### Quick Fix #3: Background Script Reset
1. Go to `chrome://extensions/`
2. Click "Reload" on the extension
3. Open popup again

## 📈 Performance Optimizations

### Reduce Refresh Frequency
If battery usage is a concern, increase interval in background script:
```javascript
// Change from 60s to 120s
}, 2 * 60 * 1000); // Every 2 minutes
```

### Adjust Refresh Buffer
For users with slow connections, increase buffer time:
```javascript
// Change from 15 minutes to 20 minutes
if (timeUntilExpiry < 20 * 60 * 1000 && timeUntilExpiry > 0) {
```

## ✅ Success Indicators

Your auth system is working correctly when you see:
- ✅ Regular "Token refreshed successfully" logs every ~45 minutes
- ✅ "Session updated and stored" after each refresh
- ✅ No "AUTH DESYNC DETECTED" warnings
- ✅ Users staying logged in across browser sessions
- ✅ Quick recovery from temporary network issues

## 📞 Still Having Issues?

1. Run `AuthDebugger.diagnoseAutoLogout()` and share console output
2. Check background script console for error patterns
3. Test with a fresh Chrome profile to rule out browser-specific issues
4. Verify Supabase project settings and OAuth redirect URLs

## 🔄 Version History

- **v1.0**: Basic token refresh every 2 minutes
- **v2.0**: Enhanced refresh with desync detection (current)
- **v2.1**: Added session recovery system
- **v2.2**: Comprehensive diagnostics and monitoring tools 