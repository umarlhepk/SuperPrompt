# Legacy Authentication Implementations

**Status**: 🗄️ Archived - Not currently in use

These files contain alternative authentication implementations that were developed during the evolution of the SuperPrompt extension's auth system. They are preserved here for reference but are **NOT** actively used by the extension.

---

## ⚠️ Important Notice

**DO NOT import or use these files in active code.**

The current authentication system uses:
- `lib/auth-manager.ts`
- `lib/useAuth.ts`
- `entrypoints/background.ts` (performSupabaseGoogleOAuth)
- `lib/storage.ts`

See `/AUTHENTICATION.md` for the complete authentication system documentation.

---

## Files in This Directory

### 1. `google-auth.ts`
**Purpose**: Direct Google authentication using Chrome Identity API without Supabase

**Approach**:
- Uses `chrome.identity.getAuthToken()` for automatic OAuth
- Fetches user info directly from Google API
- No Supabase integration
- Simpler but lacks backend features

**Why Archived**:
- Current system uses Supabase for user management, subscriptions, and database
- Direct Google auth doesn't provide backend capabilities

---

### 2. `hybrid-auth.ts`
**Purpose**: Hybrid authentication with multiple fallback approaches

**Approach**:
- Tries multiple auth methods in sequence
- Falls back gracefully if one fails
- Includes diagnostic logging
- Uses SimpleChromeIdentity, FallbackOAuth, and direct Chrome Identity

**Why Archived**:
- Over-engineered for current needs
- Single Supabase approach is more reliable
- Multiple fallbacks add complexity

---

### 3. `simple-chrome-identity.ts`
**Purpose**: Simple Chrome Identity implementation following Supabase docs

**Approach**:
- Direct implementation of Supabase's Chrome extension auth guide
- Uses `launchWebAuthFlow` with id_token
- Minimal wrapper around Chrome Identity API

**Why Archived**:
- Functionality now integrated into background.ts `performSupabaseGoogleOAuth()`
- No need for separate module

---

### 4. `fallback-oauth.ts`
**Purpose**: Fallback OAuth implementation for when Chrome Identity fails

**Approach**:
- Manual OAuth flow construction
- Web-based OAuth as fallback
- Alternative to Chrome Identity API

**Why Archived**:
- Chrome Identity API is reliable enough
- Fallback adds unnecessary complexity
- Current implementation doesn't need it

---

### 5. `web-oauth.ts`
**Purpose**: Web-based OAuth flow for Chrome extensions

**Approach**:
- Uses web OAuth flow instead of Chrome Identity
- Manual URL construction and token parsing
- Browser-based authentication

**Why Archived**:
- Chrome Identity API is preferred for extensions
- Web OAuth less secure and more complex
- Not needed with current setup

---

### 6. `debug-oauth.ts`
**Purpose**: OAuth debugging and diagnostic utilities

**Features**:
- Manifest validation
- OAuth configuration checking
- Detailed error logging
- Setup diagnostics

**Why Archived**:
- Diagnostic needs handled by console logs in production code
- Not needed for runtime
- Development tool only

---

### 7. `oauth-test.ts`
**Purpose**: OAuth testing utilities and test flows

**Features**:
- Test OAuth flows
- Mock authentication
- Development testing

**Why Archived**:
- Not part of production code
- Testing handled by manual QA
- Development tool only

---

### 8. `auth-debug.ts`
**Purpose**: Authentication debugging utilities

**Features**:
- Auth state debugging
- Session inspection
- Token validation
- Error diagnostics

**Why Archived**:
- Debug features integrated into AuthManager
- Console logging sufficient for debugging
- Not needed as separate module

---

## When to Use These Files

### Use Case 1: Switching Auth Providers
If you need to move away from Supabase, these implementations provide working alternatives:
- Use `google-auth.ts` for direct Google auth
- Use `web-oauth.ts` for web-based OAuth

### Use Case 2: Troubleshooting
If you encounter issues with the current system:
- Review `debug-oauth.ts` for diagnostic approaches
- Use `simple-chrome-identity.ts` as reference implementation

### Use Case 3: Learning/Reference
If you're implementing auth for another extension:
- These files show multiple approaches
- Good examples of Chrome Identity API usage
- Different patterns for different needs

---

## Migration History

**Phase 1** (Early Development):
- Direct Chrome Identity (`google-auth.ts`)
- Simple and fast but no backend

**Phase 2** (Backend Integration):
- Hybrid approach (`hybrid-auth.ts`)
- Multiple fallbacks
- Over-engineered

**Phase 3** (Supabase Integration):
- Simple Chrome Identity (`simple-chrome-identity.ts`)
- Following Supabase docs
- Clean implementation

**Phase 4** (Current - Production):
- Integrated into `background.ts`
- Single, reliable flow
- AuthManager for state
- Production-ready

---

## Code Quality

These files are:
- ✅ Functional (worked at time of archiving)
- ✅ Well-documented
- ✅ Type-safe
- ⚠️ Not maintained
- ⚠️ May have outdated dependencies
- ⚠️ Not tested with current codebase

---

## Restoration Process

If you need to restore any of these implementations:

1. Review the current auth system first
2. Check if the archived approach is still needed
3. Update dependencies and types
4. Test thoroughly before using
5. Consider why it was archived
6. Document your decision

---

## Related Documentation

- `/docs/auth/AUTHENTICATION.md` - Current auth system (READ THIS FIRST!)
- `/docs/auth/AUTH_CLEANUP_SUMMARY.md` - Why these files were archived
- `/.cursor/rules/supabase-google-auth.mdc` - Supabase auth patterns

---

## Questions?

**Q: Can I delete these files?**  
A: Yes, if you're confident you won't need them. They're archived, not required.

**Q: Should I update these files?**  
A: No. They're archived. Update the current system instead.

**Q: Can I use code from these files?**  
A: Yes, as reference. But integrate into current system, don't import directly.

**Q: Why not just delete them?**  
A: Historical reference, learning resource, potential future needs.

---

**Archived**: October 30, 2025  
**Reason**: Superseded by integrated Supabase auth in background.ts  
**Status**: Preserved for reference, not maintained

