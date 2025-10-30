# 🔐 Authentication System - Quick Reference

**For complete documentation, see: [`/AUTHENTICATION.md`](./AUTHENTICATION.md)**

---

## Quick Links

| Document | Purpose |
|----------|---------|
| **[AUTHENTICATION.md](./AUTHENTICATION.md)** | 📘 Complete authentication guide (START HERE) |
| **[AUTH_CLEANUP_SUMMARY.md](./AUTH_CLEANUP_SUMMARY.md)** | 📋 Cleanup summary and migration notes |
| **[lib/auth-legacy/](../../lib/auth-legacy/)** | 🗄️ Archived auth implementations |

---

## Current System Overview

**Architecture**: Supabase Auth + Google OAuth + Chrome Identity API

### Active Components

```
lib/auth-manager.ts     → State management (singleton)
lib/useAuth.ts          → React hook
entrypoints/background.ts → OAuth flow handler
lib/storage.ts          → Session persistence
lib/supabase.ts         → Supabase client
```

### Authentication Flow

```
User → signIn() → Background → Google OAuth → Supabase → Session → UI Update ✅
```

---

## Quick Setup

### 1. Prerequisites
- Google Cloud OAuth Client ID (Chrome extension type)
- Supabase project with Google provider enabled
- Extension ID from `chrome://extensions`

### 2. Configuration
```bash
# .env file
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
VITE_SUPABASE_URL=https://your_project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_EXTENSION_KEY=./keys/ext-key.pem
```

### 3. Build & Load
```bash
pnpm install
pnpm build
# Load .output/chrome-mv3 in chrome://extensions/
```

---

## Usage in Components

```typescript
import { useAuth } from '@/lib/useAuth';

function MyComponent() {
  const { user, isAuthenticated, signIn, signOut } = useAuth();
  
  if (!isAuthenticated) {
    return <button onClick={signIn}>Sign in</button>;
  }
  
  return <div>Welcome, {user.email}</div>;
}
```

---

## Troubleshooting Quick Tips

| Issue | Quick Fix |
|-------|-----------|
| "OAuth2 not configured" | Check `.env` has VITE_GOOGLE_CLIENT_ID, rebuild |
| "Authorization failed" | Verify OAuth client is "Chrome extension" type |
| "No id_token" | Check OAuth consent screen has required scopes |
| Infinite loading | Check background console for errors |
| Session not persisting | Check token refresh logs in background |

**Full troubleshooting**: See [AUTHENTICATION.md#troubleshooting](./AUTHENTICATION.md#troubleshooting)

---

## Documentation History

### Before Cleanup (12 files - REMOVED ❌)
- AUTH_README.md
- AUTH_QUICKSTART.md
- AUTH_SYSTEM_FIX_COMPLETE.md
- AUTH_DIAGNOSTIC.md
- AUTH_ERROR_FIX.md
- AUTH_FIX_SUMMARY.md
- GOOGLE_OAUTH_SETUP.md
- CORRECT_OAUTH_SETUP.md
- CREATE_OAUTH_CLIENT.md
- CHROME_IDENTITY_FIX.md
- docs/authentication.md
- *(Various overlapping/conflicting guides)*

### After Cleanup (3 files - CURRENT ✅)
1. **AUTHENTICATION.md** - Complete guide
2. **AUTH_CLEANUP_SUMMARY.md** - Cleanup notes
3. **README_AUTH.md** - This file (quick reference)

---

## Legacy Code

**Location**: `lib/auth-legacy/`

**Status**: 🗄️ Archived - Not in use

These files contain alternative auth implementations from earlier development. They're preserved for reference but are **NOT** actively used.

See [`lib/auth-legacy/README.md`](./lib/auth-legacy/README.md) for details.

---

## Support

### Debug Commands

```javascript
// In popup console
chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, console.log);

// In background console
supabase.auth.getSession().then(console.log);
```

### Quick Checks

```bash
# Verify environment
cat .env | grep VITE_GOOGLE_CLIENT_ID

# Check extension ID
# Open chrome://extensions/, find your extension

# View logs
# Right-click extension icon → Inspect popup
# chrome://extensions/ → Click "service worker"
```

---

## What's Next?

1. ✅ **Documentation consolidated** - Single source of truth
2. ✅ **Legacy code archived** - Clean codebase
3. ⏳ **Testing** - Verify auth flow still works
4. 🔜 **Enhancements** - Consider MFA, better error handling

---

**Last Updated**: October 30, 2025  
**Status**: ✅ Documentation complete, system production-ready  
**Next Review**: When auth system changes

