# SuperPrompt Authentication Components with Clerk

This directory contains authentication components for the SuperPrompt Chrome extension, powered by Clerk.

## Setup

1. Create a Clerk account at [clerk.com](https://clerk.com)
2. Create a new application in the Clerk dashboard
3. Get your API keys from the dashboard
4. Add the following environment variables to your `.env` file:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your-publishable-key
CLERK_SECRET_KEY=sk_test_your-secret-key
```

5. For Google OAuth, create a Google Cloud project and get your OAuth client ID
6. Add the client ID to your `.env` file:

```
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

## Components

### Authentication Providers

- `ClerkProvider`: Wraps your application with Clerk authentication context
- `AuthProvider`: Provides authentication state and user information

### Authentication Dialogs

- `SignupDialog`: Dialog for user registration
- `LoginDialog`: Dialog for user login
- `ConfirmationCodeDialog`: Dialog for verification codes

### Utility Components

- `BlurOverlay`: Blurs content until the user is authenticated
- `Protected`: Wrapper component to protect content behind authentication
- `UserProfile`: Displays user information and sign out button

## Usage Examples

### Basic Usage

```tsx
import { ClerkProvider, AuthProvider } from '@/components/ui/auth';

export default function App() {
  return (
    <ClerkProvider>
      <AuthProvider>
        <YourApp />
      </AuthProvider>
    </ClerkProvider>
  );
}
```

### Authentication Dialogs

```tsx
import { SignupDialog, LoginDialog } from '@/components/ui/auth';

export function AuthButtons() {
  return (
    <div className="flex gap-3">
      <LoginDialog />
      <SignupDialog />
    </div>
  );
}
```

### Protected Content

```tsx
import { Protected } from '@/components/ui/auth';

export function ProtectedFeature() {
  return (
    <Protected>
      <div className="p-4 border rounded-lg">
        <h3>Premium Feature</h3>
        <p>This content is only visible to authenticated users.</p>
      </div>
    </Protected>
  );
}
```

### User Profile

```tsx
import { UserProfile } from '@/components/ui/auth';

export function ProfileSection() {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Your Profile</h2>
      <UserProfile />
    </div>
  );
}
```

## API Utilities

The extension includes API utilities for interacting with the Clerk API:

```tsx
import { getUser, updateUser } from '@/lib/api-client';

// Get user data
const userData = await getUser('user_123');

// Update user data
await updateUser('user_123', { firstName: 'John' });
```

## Features

- Modern UI with Tailwind CSS
- Responsive design
- Multiple authentication options:
  - Email/password
  - Magic link
  - Google OAuth
- Token persistence across sessions
- Protected content with blur overlay
- User profile management 