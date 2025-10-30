# Authentication System Documentation

**SuperPrompt Chrome Extension - Comprehensive Authentication Guide**

Last Updated: October 30, 2025

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup Guide](#setup-guide)
4. [Authentication Flow](#authentication-flow)
5. [Configuration](#configuration)
6. [Troubleshooting](#troubleshooting)
7. [API Reference](#api-reference)

---

## Overview

The SuperPrompt extension uses **Supabase Authentication** with **Google OAuth** via the **Chrome Identity API** for secure, seamless user authentication.

### Key Features
- ✅ Google OAuth integration
- ✅ Automatic session persistence
- ✅ Token refresh handling
- ✅ Customer record management
- ✅ Cross-extension state synchronization

### Technology Stack
- **Auth Provider**: Supabase Auth
- **OAuth Provider**: Google
- **Chrome API**: chrome.identity.launchWebAuthFlow
- **Storage**: chrome.storage.local
- **State Management**: AuthManager singleton + React hooks

---

## Architecture

### Components

#### 1. **AuthManager** (`lib/auth-manager.ts`)
Singleton class managing authentication state and orchestrating auth flows.

**Key Methods:**
- `initialize()` - Initialize auth system, check for existing session
- `signIn()` - Start Google OAuth flow
- `signOut()` - Clear session and sign out
- `subscribe()` - Subscribe to auth state changes

#### 2. **useAuth Hook** (`lib/useAuth.ts`)
React hook providing auth state and actions to UI components.

**Returns:**
```typescript
{
  user: DatabaseUser | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  clearError: () => void
  refresh: () => Promise<void>
}
```

#### 3. **Background Script** (`entrypoints/background.ts`)
Handles OAuth flow, session management, and token refresh.

**Key Functions:**
- `performSupabaseGoogleOAuth()` - Execute OAuth flow
- `handleSupabaseSignIn()` - Message handler for sign in
- `handleSupabaseGetSession()` - Message handler for session retrieval
- `handleSupabaseSignOut()` - Message handler for sign out

#### 4. **StorageManager** (`lib/storage.ts`)
Manages session persistence in chrome.storage.local.

**Key Methods:**
- `getAuthSession()` - Retrieve stored session
- `setAuthSession()` - Store session
- `clearAuthSession()` - Clear session

---

## Setup Guide

### Prerequisites
- Google Cloud Console account
- Supabase account and project
- Chrome extension installed locally (to get extension ID)

### Step 1: Google Cloud Console Setup

#### 1.1 Create OAuth Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. Select **"Chrome extension"** as application type
4. Enter your **Extension ID** (get from `chrome://extensions`)
5. Click **"CREATE"**
6. **Save the Client ID** (format: `XXXXXXXXXX-xxxxx.apps.googleusercontent.com`)

> **Note**: Chrome extension OAuth clients don't require redirect URIs - Chrome handles this automatically.

#### 1.2 Configure OAuth Consent Screen

1. Go to [OAuth Consent Screen](https://console.cloud.google.com/apis/credentials/consent)
2. Choose **"External"** user type
3. Fill in:
   - **App name**: `SuperPrompt`
   - **User support email**: Your email
   - **Developer contact**: Your email
4. Click **"SAVE AND CONTINUE"**
5. Add scopes:
   - `openid`
   - `email`
   - `profile`
6. Click **"SAVE AND CONTINUE"**
7. Add test users (if in testing mode)

### Step 2: Supabase Configuration

#### 2.1 Enable Google Provider

1. Go to [Supabase Dashboard → Auth → Providers](https://supabase.com/dashboard/project/_/auth/providers)
2. Find **"Google"** provider
3. Toggle **"Enable"**
4. Under **"Client IDs (for OAuth from mobile and desktop applications)"**:
   - Paste your **Chrome extension Client ID**
5. Click **"Save"**

> **Important**: Do NOT add the client secret for Chrome extension OAuth. Use the "Client IDs" section, not the web OAuth section.

#### 2.2 Database Setup

Run this SQL in your Supabase SQL Editor:

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create customers table
create table if not exists customers (
  id uuid primary key default uuid_generate_v4(),
  supabase_user_id uuid not null unique,
  customer_id uuid not null unique default uuid_generate_v4(),
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create index for faster lookups
create index idx_customers_supabase_user_id on customers(supabase_user_id);
create index idx_customers_email on customers(email);
```

### Step 3: Extension Configuration

#### 3.1 Environment Variables

Create/update `.env` file in project root:

```bash
# Supabase
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# Google OAuth
VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com

# Extension Key (for stable extension ID)
VITE_EXTENSION_KEY=./keys/ext-key.pem
```

#### 3.2 Build and Load

```bash
# Install dependencies
pnpm install

# Build extension
pnpm build

# Load in Chrome
# 1. Go to chrome://extensions/
# 2. Enable "Developer mode"
# 3. Click "Load unpacked"
# 4. Select .output/chrome-mv3 directory
```

### Step 4: Verification

1. Click extension icon in Chrome toolbar
2. Click **"Sign in with Google"**
3. Select Google account in popup
4. Grant permissions
5. Should redirect back with user authenticated ✅

---

## Authentication Flow

### Sign-In Flow

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  1. User clicks "Sign in with Google"                      │
│     ↓                                                       │
│  2. AuthManager.signIn() called                            │
│     ↓                                                       │
│  3. Message sent to background: SUPABASE_SIGN_IN           │
│     ↓                                                       │
│  4. Background: performSupabaseGoogleOAuth()               │
│     • Get extension ID and manifest oauth2 config          │
│     • Build OAuth URL with extension redirect              │
│     • Launch chrome.identity.launchWebAuthFlow()           │
│     • User selects Google account                          │
│     • Google redirects to extension with id_token          │
│     ↓                                                       │
│  5. Extract id_token from URL hash                         │
│     ↓                                                       │
│  6. Call supabase.auth.signInWithIdToken()                 │
│     ↓                                                       │
│  7. Supabase validates and creates session                 │
│     ↓                                                       │
│  8. Create/update customer record in database              │
│     ↓                                                       │
│  9. Save session to chrome.storage.local                   │
│     ↓                                                       │
│  10. Return session to AuthManager                         │
│     ↓                                                       │
│  11. AuthManager updates state, notifies subscribers       │
│     ↓                                                       │
│  12. UI updates - user authenticated! ✅                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Session Persistence

The background script automatically:
- Restores session on extension startup
- Refreshes tokens before expiry (15 min buffer)
- Syncs Supabase session with chrome.storage
- Handles token refresh failures gracefully

### Sign-Out Flow

```
1. User clicks "Sign out"
2. AuthManager.signOut() called
3. Message sent to background: SUPABASE_SIGN_OUT
4. Background calls supabase.auth.signOut()
5. Clear chrome.storage.local session
6. AuthManager updates state
7. UI updates - user signed out ✅
```

---

## Configuration

### Manifest Configuration (wxt.config.ts)

```typescript
manifest: {
  permissions: [
    'storage',    // Session persistence
    'identity',   // Google OAuth
    'tabs',       // Tab management
    'activeTab'   // Current tab access
  ],
  oauth2: {
    client_id: process.env.VITE_GOOGLE_CLIENT_ID!,
    scopes: ['openid', 'email', 'profile']
  },
  host_permissions: [
    "https://*.supabase.co/*",
    "https://*.googleapis.com/*",
    "https://accounts.google.com/*",
    "https://oauth2.googleapis.com/*"
  ]
}
```

### OAuth URL Parameters

The background script builds the OAuth URL with:

```typescript
{
  client_id: manifest.oauth2.client_id,
  response_type: 'id_token',           // ID token for Supabase
  access_type: 'offline',              // Refresh token support
  redirect_uri: `https://${extensionId}.chromiumapp.org`,
  scope: 'openid email profile'
}
```

### Session Storage Format

```typescript
{
  user: {
    id: string                  // Customer UUID
    customer_id: string         // Customer UUID (for billing)
    email: string
    full_name: string
    avatar_url: string | null
    google_id: string          // Google user ID
    created_at: string
    updated_at: string
  },
  accessToken: string
  refreshToken: string
  expiresAt: number            // Unix timestamp (ms)
}
```

---

## Troubleshooting

### Common Issues

#### Issue: "OAuth2 not configured in manifest"

**Cause**: VITE_GOOGLE_CLIENT_ID not set or build failed

**Solution**:
1. Check `.env` file exists with VITE_GOOGLE_CLIENT_ID
2. Rebuild extension: `pnpm build`
3. Reload extension in Chrome

#### Issue: "Authorization page could not be loaded"

**Cause**: OAuth client type mismatch or wrong extension ID

**Solution**:
1. Verify OAuth client is **"Chrome extension"** type (not Web application)
2. Verify extension ID matches in Google Cloud Console
3. Get extension ID: `chrome://extensions/` or run `chrome.runtime.id` in console

#### Issue: "No id_token received from Google"

**Cause**: OAuth flow incomplete or scope issues

**Solution**:
1. Check OAuth consent screen has required scopes (openid, email, profile)
2. Verify test users added if app is in testing mode
3. Check console logs for detailed error

#### Issue: "Failed to sign in with ID token"

**Cause**: Supabase Google provider not configured correctly

**Solution**:
1. Verify Google provider is **enabled** in Supabase
2. Verify Client ID is in **"Client IDs"** section (for mobile/desktop)
3. Do NOT add it to web OAuth section

#### Issue: Session not persisting across restarts

**Cause**: Token refresh failing or storage issues

**Solution**:
1. Open background service worker console: `chrome://extensions/` → "service worker"
2. Look for token refresh errors
3. Check chrome.storage.local: `chrome.storage.local.get(console.log)`
4. Try sign out and sign in again

#### Issue: Infinite loading on popup

**Cause**: AuthManager initialization stuck

**Solution**:
1. Check background service worker console for errors
2. Safety timeout (10s) should stop loading automatically
3. Clear storage and reload: `chrome.storage.local.clear()`

### Debug Commands

Run in extension popup console (right-click extension → Inspect):

```javascript
// Check current session
chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, console.log);

// Check all storage
chrome.storage.local.get(null, console.log);

// Test sign in
chrome.runtime.sendMessage({ type: 'SUPABASE_SIGN_IN' }, console.log);

// Get extension ID
chrome.runtime.id

// Check auth state
authManager.getState()
```

Run in background service worker console:

```javascript
// Get current Supabase session
supabase.auth.getSession().then(console.log);

// Check storage
chrome.storage.local.get('auth-session', console.log);

// Force token refresh
supabase.auth.refreshSession().then(console.log);
```

### Verification Checklist

Before reporting issues, verify:

- [ ] `.env` file exists with all required variables
- [ ] Extension built successfully: `pnpm build`
- [ ] Extension loaded in Chrome
- [ ] OAuth client is **"Chrome extension"** type
- [ ] Client ID matches in Google Cloud Console and .env
- [ ] Extension ID matches in Google Cloud Console
- [ ] Google provider **enabled** in Supabase
- [ ] Client ID in correct Supabase section (Client IDs for mobile/desktop)
- [ ] OAuth consent screen configured with required scopes
- [ ] Test users added (if app in testing mode)
- [ ] No errors in background service worker console
- [ ] No errors in popup console

---

## API Reference

### AuthManager

```typescript
class AuthManager {
  // Singleton access
  static getInstance(): AuthManager
  
  // State management
  getState(): AuthState
  subscribe(listener: (state: AuthState) => void): () => void
  onAuthEvent(listener: (event: AuthEvent) => void): () => void
  
  // Authentication
  initialize(): Promise<void>
  signIn(): Promise<void>
  signOut(): Promise<void>
  
  // Utilities
  clearError(): void
  getCurrentUser(): DatabaseUser | null
  isAuthenticated(): boolean
  isLoading(): boolean
  getError(): string | null
}
```

### useAuth Hook

```typescript
function useAuth(): {
  // State
  user: DatabaseUser | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  
  // Actions
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  clearError: () => void
  refresh: () => Promise<void>
}
```

### Message Types

Background script listens for these messages:

```typescript
// Sign in
{ type: 'SUPABASE_SIGN_IN' | 'SIGN_IN_WITH_GOOGLE' }
// Response: { success: boolean, session?: AuthSession, error?: string }

// Get session
{ type: 'SUPABASE_GET_SESSION' | 'GET_SESSION' }
// Response: { success: boolean, session?: AuthSession, error?: string }

// Sign out
{ type: 'SUPABASE_SIGN_OUT' | 'SIGN_OUT' }
// Response: { success: boolean, error?: string }

// Recover session
{ type: 'RECOVER_SESSION' }
// Response: { success: boolean, session?: AuthSession, error?: string }
```

### StorageManager

```typescript
class StorageManager {
  static async getAuthSession(): Promise<AuthSession | null>
  static async setAuthSession(session: AuthSession): Promise<void>
  static async clearAuthSession(): Promise<void>
  static isAvailable(): boolean
}
```

---

## Security Considerations

### Token Security
- Access tokens stored in chrome.storage.local (encrypted by Chrome)
- Tokens never exposed to content scripts
- Automatic token refresh before expiry
- Session cleared on sign out

### OAuth Security
- Uses Chrome Identity API (secure, sandboxed)
- ID token validation by Supabase
- No client secret exposed (not needed for Chrome extensions)
- PKCE flow via Supabase

### Best Practices
- Always use background script for auth operations
- Never store sensitive data in content scripts
- Validate session on critical operations
- Handle token expiry gracefully

---

## Additional Resources

### Official Documentation
- [Supabase Auth with Google](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Chrome Identity API](https://developer.chrome.com/docs/extensions/reference/identity/)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)

### Project Files
- `lib/auth-manager.ts` - Auth state management
- `lib/useAuth.ts` - React hook
- `entrypoints/background.ts` - OAuth flow implementation
- `lib/storage.ts` - Session persistence
- `lib/supabase.ts` - Supabase client
- `lib/types.ts` - Type definitions

---

## Support

### Quick Links
- [Google Cloud Console](https://console.cloud.google.com/)
- [Google Cloud Credentials](https://console.cloud.google.com/apis/credentials)
- [Supabase Dashboard](https://supabase.com/dashboard)
- [Chrome Extensions Page](chrome://extensions/)

### Getting Help

1. Check troubleshooting section above
2. Review console logs (popup + background)
3. Verify configuration checklist
4. Test with debug commands

---

**Last Updated**: October 30, 2025  
**Auth System Version**: 2.0 (Supabase + Chrome Identity)  
**Status**: ✅ Production Ready

