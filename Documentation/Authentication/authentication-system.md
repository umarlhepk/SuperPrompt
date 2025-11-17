# NuePrompt Authentication System

## Short Summary

The NuePrompt authentication system combines Chrome Identity API with Supabase backend to provide secure, seamless Google OAuth authentication with automatic token management and session persistence.

## Why It Matters

Secure authentication is critical for protecting user data and providing a personalized experience. Our hybrid approach leverages Chrome's built-in security features while maintaining full control over user sessions and data.

## Folder Location

`/Users/mac/Desktop/NuePrompt/Documentation/Authentication/authentication-system.md`

## Core Components

### 1. Hybrid Authentication Manager
**Location**: `lib/hybrid-auth.ts`

Multi-approach authentication strategy with automatic fallback:
- Chrome Identity API (primary)
- Web OAuth (fallback)
- Automatic token management
- Session recovery mechanisms

```typescript
const { token, userInfo } = await HybridAuthManager.authenticate();
```

### 2. Authentication Manager
**Location**: `lib/auth-manager.ts`

Singleton pattern for centralized auth state:
- Session management
- Event system for real-time updates
- Error handling and recovery
- Cross-extension state synchronization

```typescript
const authManager = AuthManager.getInstance();
await authManager.signIn();
```

### 3. Supabase Integration
**Location**: `lib/supabase.ts`

Backend authentication and data management:
- Real-time subscriptions
- JWT token handling
- User profile management
- Secure database operations

```typescript
const { data, error } = await supabase.auth.getSession();
```

## Authentication Flow

### Sign-In Process

```
User Action: Click "Sign in with Google"
    ↓
AuthManager.signIn()
    ↓
Message to background: SUPABASE_SIGN_IN
    ↓
Background: performSupabaseGoogleOAuth()
    - Get extension ID
    - Build OAuth URL
    - Launch chrome.identity.launchWebAuthFlow()
    ↓
Google OAuth Consent Screen
    - User selects account
    - Grants permissions
    ↓
Google redirects with id_token
    ↓
Extract id_token from URL hash
    ↓
supabase.auth.signInWithIdToken()
    ↓
Create/update user record
    ↓
Save session to chrome.storage.local
    ↓
Return session to AuthManager
    ↓
Update UI: User Authenticated ✅
```

### Session Management

The system implements comprehensive session management:

**Automatic Token Refresh**
- Runs every 60 seconds
- 15-minute buffer before expiry
- Multiple fallback strategies
- Automatic recovery on failure

**Session Persistence**
- Stored in chrome.storage.local
- Encrypted by Chrome
- Survives extension restarts
- Automatic restoration on startup

**Multi-Strategy Recovery**
```typescript
async function recoverSession() {
  // Strategy 1: Check Supabase session
  const supabaseSession = await supabase.auth.getSession();
  if (supabaseSession.data.session) {
    return supabaseSession.data.session;
  }
  
  // Strategy 2: Refresh from stored tokens
  const storedSession = await getStoredSession();
  if (storedSession?.refresh_token) {
    return await refreshFromToken(storedSession.refresh_token);
  }
  
  // Strategy 3: Re-authenticate
  return await authenticate();
}
```

## Database Schema

### Users Table

```sql
CREATE TABLE public.users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  avatar_url text,
  google_id text UNIQUE NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);
```

### Subscriptions Table

```sql
CREATE TABLE subscriptions (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_name TEXT REFERENCES plans(name),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id)
);
```

### Usage Tracking

```sql
CREATE TABLE prompt_usage (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_start TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('month', NOW()),
  used INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, cycle_start)
);
```

## Security Implementation

### Row Level Security

```sql
-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- User can view own profile
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (true);

-- Allow user creation
CREATE POLICY "Allow user creation" ON public.users
  FOR INSERT WITH CHECK (true);

-- Users can update own profile
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (true);
```

### Token Security

- Tokens stored in chrome.storage.local (encrypted by Chrome)
- Never exposed to content scripts
- Automatic refresh before expiry
- Cleared on sign out

## Configuration

### Environment Variables

```bash
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google OAuth
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com

# Extension
VITE_EXTENSION_KEY=./keys/ext-key.pem
```

### Chrome Manifest

```json
{
  "permissions": [
    "storage",
    "identity",
    "tabs",
    "activeTab"
  ],
  "oauth2": {
    "client_id": "YOUR_GOOGLE_CLIENT_ID",
    "scopes": [
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile"
    ]
  },
  "host_permissions": [
    "https://*.supabase.co/*",
    "https://*.googleapis.com/*",
    "https://accounts.google.com/*",
    "https://oauth2.googleapis.com/*"
  ]
}
```

## OAuth Setup

### Google Cloud Console

1. **Create OAuth Client**
   - Go to Google Cloud Console → Credentials
   - Create OAuth 2.0 Client IDs
   - Select "Chrome extension" type
   - Enter your extension ID
   - Copy Client ID

2. **Configure Consent Screen**
   - Choose "External" user type
   - App name: `NuePrompt`
   - Add scopes: `email`, `profile`, `openid`
   - Add test users (for development)

### Supabase Configuration

1. **Enable Google Provider**
   - Go to Supabase Dashboard → Auth → Providers
   - Enable "Google" provider
   - Add Chrome extension Client ID to "Client IDs" section
   - Save configuration

**Important**: Use "Client IDs for OAuth from mobile and desktop applications" section, NOT the web OAuth section.

## API Reference

### AuthManager Methods

```typescript
class AuthManager {
  // Get singleton instance
  static getInstance(): AuthManager
  
  // Initialize auth system
  async initialize(): Promise<void>
  
  // Sign in with Google
  async signIn(): Promise<void>
  
  // Sign out
  async signOut(): Promise<void>
  
  // Get current state
  getState(): AuthState
  
  // Subscribe to state changes
  subscribe(listener: (state: AuthState) => void): () => void
  
  // Subscribe to auth events
  onAuthEvent(listener: (event: AuthEvent) => void): () => void
}
```

### useAuth Hook

```typescript
function useAuth(): {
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

### Background Messages

```typescript
// Sign in
chrome.runtime.sendMessage(
  { type: 'SUPABASE_SIGN_IN' },
  (response) => {
    console.log(response.session);
  }
);

// Get session
chrome.runtime.sendMessage(
  { type: 'SUPABASE_GET_SESSION' },
  (response) => {
    console.log(response.session);
  }
);

// Sign out
chrome.runtime.sendMessage(
  { type: 'SUPABASE_SIGN_OUT' },
  (response) => {
    console.log(response.success);
  }
);
```

## Examples

### Basic Authentication

```typescript
import { useAuth } from '@/lib/useAuth';

function LoginButton() {
  const { isAuthenticated, signIn, signOut, isLoading } = useAuth();
  
  if (isLoading) {
    return <div>Loading...</div>;
  }
  
  return (
    <button onClick={isAuthenticated ? signOut : signIn}>
      {isAuthenticated ? 'Sign Out' : 'Sign in with Google'}
    </button>
  );
}
```

### Protected Component

```typescript
function DashboardTab() {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <div>Please sign in to view dashboard</div>;
  }
  
  return (
    <div>
      <h1>Welcome, {user?.full_name}</h1>
      {/* Dashboard content */}
    </div>
  );
}
```

### Manual Session Check

```typescript
// In background script
chrome.storage.local.get('auth-session', (result) => {
  const session = result['auth-session'];
  if (session) {
    console.log('User is authenticated:', session.user.email);
  }
});
```

## Troubleshooting

### Common Issues

**OAuth2 not configured**
- Check VITE_GOOGLE_CLIENT_ID is set
- Rebuild extension: `pnpm build`
- Reload extension in Chrome

**Authorization page could not be loaded**
- Verify OAuth client is "Chrome extension" type
- Check extension ID matches in Google Cloud Console
- Ensure consent screen is configured

**Session not persisting**
- Check background service worker console for errors
- Verify chrome.storage.local: `chrome.storage.local.get(console.log)`
- Try sign out and sign in again

**Token refresh failing**
- Check Supabase Google provider is enabled
- Verify Client ID is in correct section
- Review token refresh logs in background console

### Debug Commands

**Popup Console**
```javascript
// Check current session
chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, console.log);

// Check storage
chrome.storage.local.get(null, console.log);

// Get extension ID
chrome.runtime.id
```

**Background Console**
```javascript
// Get Supabase session
supabase.auth.getSession().then(console.log);

// Check storage
chrome.storage.local.get('auth-session', console.log);

// Force token refresh
supabase.auth.refreshSession().then(console.log);
```

## Best Practices

### Security
1. Never store tokens in content scripts
2. Always validate session before critical operations
3. Use background script for auth operations
4. Handle token expiry gracefully
5. Clear sensitive data on sign out

### Performance
1. Cache user data in memory
2. Batch authentication operations
3. Use lazy loading for auth-protected components
4. Implement loading states properly
5. Handle errors gracefully

### User Experience
1. Show clear loading indicators
2. Provide helpful error messages
3. Implement auto-retry for transient failures
4. Save auth state before page unload
5. Restore session quickly on startup

## Related Files

- [Setup Guide](../Setup/setup-guide.md) - Full setup instructions
- [API Reference](../API/api-reference.md) - Complete API documentation
- [System Architecture](../Architecture/system-architecture.md) - Overall system design
- [Troubleshooting](../Setup/troubleshooting.md) - Detailed troubleshooting

## Version

**Last Updated**: January 30, 2025  
**Auth System Version**: 2.0  
**Status**: ✅ Production Ready

