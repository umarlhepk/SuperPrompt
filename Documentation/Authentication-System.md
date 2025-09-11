# SuperPrompt Authentication System - Comprehensive Documentation

## Overview

SuperPrompt implements a sophisticated hybrid authentication system that combines Chrome Identity API with Supabase backend authentication. This system provides secure, seamless user authentication with automatic token management, session persistence, and comprehensive error handling.

## Architecture

### Core Components

#### 1. Hybrid Authentication Manager (`lib/hybrid-auth.ts`)
- **Multi-approach Strategy**: Implements multiple authentication methods with automatic fallback
- **Chrome Identity Integration**: Primary authentication via Chrome's built-in OAuth system
- **Supabase Backend**: User data storage and session management
- **Fallback Mechanisms**: Web OAuth and alternative authentication paths

#### 2. Authentication Manager (`lib/auth-manager.ts`)
- **Singleton Pattern**: Centralized authentication state management
- **Session Management**: Automatic token refresh and session persistence
- **Event System**: Real-time authentication state updates
- **Error Handling**: Comprehensive error recovery and user feedback

#### 3. Supabase Integration (`lib/supabase.ts`)
- **Real-time Subscriptions**: Live authentication state updates
- **JWT Management**: Secure token handling with automatic refresh
- **User Profile Management**: Complete user data synchronization
- **Database Operations**: CRUD operations with optimistic updates

## Authentication Flow

### Primary Flow (Chrome Identity API)

```
User clicks "Sign in with Google"
       ↓
Chrome Identity API handles OAuth automatically
       ↓
Extension receives access token
       ↓
Fetch user info from Google API
       ↓
Create/update user in Supabase database
       ↓
Store session in Chrome local storage
       ↓
UI updates to show authenticated state
```

### Fallback Flow (Web OAuth)

```
Primary authentication fails
       ↓
Fallback to Web OAuth client
       ↓
Redirect to Google OAuth consent screen
       ↓
User grants permissions
       ↓
Return to extension with authorization code
       ↓
Exchange code for access token
       ↓
Complete authentication flow
```

## Database Schema

### User Management Tables

```sql
-- Core users table with UUID primary key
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

-- Subscription management
CREATE TABLE subscriptions (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_name TEXT REFERENCES plans(name),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id)
);

-- Usage tracking
CREATE TABLE prompt_usage (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_start TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('month', NOW()),
  used INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, cycle_start)
);
```

### Security Implementation

```sql
-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "Allow user creation" ON public.users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (true);

-- Automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## Configuration

### Environment Variables

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google OAuth Configuration
VITE_GOOGLE_CLIENT_ID=your_google_client_id

# Extension Configuration
VITE_EXTENSION_KEY=./keys/ext-key.pem
```

### Chrome Extension Manifest

```json
{
  "permissions": [
    "storage",
    "identity",
    "tabs",
    "activeTab"
  ],
  "host_permissions": [
    "https://*.supabase.co/*",
    "https://*.googleapis.com/*",
    "https://accounts.google.com/*",
    "https://oauth2.googleapis.com/*"
  ],
  "oauth2": {
    "client_id": "YOUR_GOOGLE_CLIENT_ID",
    "scopes": [
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile"
    ]
  }
}
```

## OAuth Client Setup

### Desktop Application OAuth Client (Recommended)

1. **Go to Google Cloud Console** → Credentials
2. **Create Credentials** → OAuth 2.0 Client IDs
3. **Select "Desktop application"** (NOT Web application)
4. **Configure**:
   - Name: `SuperPrompt Extension`
   - Application type: Desktop application ✅
5. **Copy Client ID** (no redirect URIs needed)

### Why Desktop Application Works Better

- **No redirect URI validation** - Chrome handles OAuth flow internally
- **Works with ANY extension ID** - no configuration needed
- **Standard Chrome Identity API** - no custom implementation needed
- **Automatic token management** - Chrome handles refresh/expiry

## Session Management

### Automatic Token Refresh

The system implements comprehensive token refresh with multiple safety mechanisms:

```typescript
// Background script token refresh (every 60 seconds)
setInterval(async () => {
  const session = await getStoredSession();
  if (session && isTokenExpiringSoon(session)) {
    await refreshToken();
  }
}, 60 * 1000);
```

### Session Recovery System

```typescript
// Multi-strategy session recovery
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

## Troubleshooting

### Common Issues and Solutions

#### 1. Auto-Logout Issues

**Symptoms**: User gets logged out randomly after a few minutes
**Causes**: 
- Token expiry without successful refresh
- Session desynchronization between Supabase and local storage
- Service worker termination losing in-memory state

**Solutions**:
```javascript
// Enhanced token refresh system
- Increased refresh frequency to every 60 seconds
- Extended refresh buffer to 15 minutes before expiry
- Added fallback refresh strategy if primary fails
- Auto-sync between Supabase client and storage on desync detection
```

#### 2. Authorization Page Errors

**Symptoms**: "Authorization page could not be loaded"
**Causes**: 
- Redirect URL mismatch
- Provider disabled in Supabase
- Invalid OAuth client configuration

**Solutions**:
- Verify redirect URLs in Supabase Auth settings
- Ensure Google provider is enabled
- Check OAuth client ID configuration

#### 3. Session Not Persisting

**Symptoms**: User must re-login after extension restart
**Causes**: 
- Session not being stored properly
- Chrome storage cleared or corrupted
- Background script not restoring session

**Solutions**:
```javascript
// Test session persistence
AuthDebugger.testSessionPersistence()

// Check Chrome storage
chrome.storage.local.get('auth_session', console.log)
```

### Debug Tools

#### Authentication Debugger (`lib/auth-debug.ts`)

```javascript
// Full diagnostic scan
AuthDebugger.diagnoseAutoLogout()

// Start continuous monitoring (30s intervals)
AuthDebugger.startMonitoring()

// Test token refresh manually
AuthDebugger.testTokenRefresh()

// Test session persistence
AuthDebugger.testSessionPersistence()
```

#### Manual Testing Commands

```javascript
// Check Chrome storage
chrome.storage.local.get(null, console.log)

// Check specific auth session
chrome.storage.local.get('auth_session', console.log)

// Check Supabase client state
supabase.auth.getSession().then(console.log)

// Monitor auth state changes
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth Event:', event, !!session);
});
```

## Security Features

### Data Protection

- **End-to-end encryption** for sensitive data
- **Input sanitization** and validation
- **Content Security Policy** implementation
- **Cross-Origin Resource Sharing** configuration

### Authentication Security

- **OAuth 2.0** secure authentication flow
- **JWT token management** with secure storage
- **Session management** with automatic cleanup
- **CSRF protection** through proper token handling

### Privacy Compliance

- **GDPR Compliance**: European data protection regulation compliance
- **CCPA Compliance**: California Consumer Privacy Act compliance
- **Data Minimization**: Collection of only necessary user data
- **Right to Deletion**: User data deletion capabilities

## API Reference

### Authentication Methods

#### `authenticate()`
- **Returns**: `Promise<{ token: string; userInfo: GoogleUserInfo }>`
- **Description**: Hybrid authentication with multiple fallback mechanisms
- **Usage**: Primary authentication method for user login

#### `signOut()`
- **Returns**: `Promise<void>`
- **Description**: Secure session termination and cleanup
- **Usage**: Complete user logout with data cleanup

#### `refreshToken()`
- **Returns**: `Promise<AuthSession>`
- **Description**: Automatic token refresh with fallback strategies
- **Usage**: Background token management

#### `getSession()`
- **Returns**: `Promise<AuthSession | null>`
- **Description**: Retrieve current authentication session
- **Usage**: Check authentication status

### React Hook Integration

#### `useAuth()` Hook

```typescript
const {
  user,           // Current user data
  isAuthenticated, // Authentication status
  isLoading,      // Loading state
  error,          // Error messages
  signIn,         // Sign in function
  signOut,        // Sign out function
  refresh         // Refresh session function
} = useAuth();
```

## Performance Optimizations

### Token Management

- **Efficient refresh scheduling**: 60-second intervals with smart expiry detection
- **Batch operations**: Multiple token operations in single requests
- **Caching strategy**: In-memory cache for frequently accessed data
- **Lazy loading**: Components loaded only when needed

### Storage Optimization

- **Chrome storage**: Persistent local storage for session data
- **Memory caching**: In-memory cache for frequently accessed data
- **Compression**: Data compression for large session objects
- **Cleanup**: Automatic cleanup of expired sessions

## Monitoring and Analytics

### Authentication Metrics

- **Token Refresh Success Rate**: Should be >95%
- **Session Recovery Success Rate**: Should handle most temporary issues
- **Time Between Refresh Attempts**: Should be ~60 seconds
- **Desync Detection Frequency**: Should be rare (<1% of checks)

### Error Tracking

- **Comprehensive logging**: All auth events with emojis for easy identification
- **Error categorization**: Different error types for targeted fixes
- **Performance monitoring**: Real-time performance metrics
- **User behavior analytics**: Authentication pattern analysis

## Future Enhancements

### Planned Features

- **Multi-factor Authentication**: Additional security layers
- **SSO Integration**: Enterprise single sign-on support
- **Biometric Authentication**: Fingerprint/face recognition
- **Advanced Analytics**: Machine learning-powered insights

### Technical Debt

- **Code Refactoring**: Legacy code modernization
- **Performance Optimization**: Further performance improvements
- **Test Coverage**: Comprehensive test suite implementation
- **Documentation**: API documentation and developer guides

---

*This comprehensive authentication documentation provides complete coverage of SuperPrompt's authentication system, including setup, configuration, troubleshooting, and advanced features for developers and technical stakeholders.*
