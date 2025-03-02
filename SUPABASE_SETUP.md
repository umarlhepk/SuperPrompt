# Supabase Setup for Chrome Extension

This guide will help you set up Supabase authentication for your Chrome extension.

## Prerequisites

1. A Supabase account and project
2. A Google Cloud project with OAuth credentials

## Step 1: Create a Supabase Project

1. Go to [Supabase](https://supabase.com/) and sign in or create an account
2. Create a new project
3. Once your project is created, go to the project dashboard
4. Copy your project URL and anon key from the API settings

## Step 2: Configure Google OAuth in Google Cloud Console

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Select "Chrome extension" as the application type
6. For "Item ID", provide your Chrome extension's unique ID
   - You can get this by calling `chrome.runtime.id` within your extension
   - Or from the Chrome Web Store URL after publishing
7. Configure the OAuth Consent Screen with your app information

## Step 3: Configure Supabase Auth

1. In your Supabase dashboard, go to Authentication > Providers
2. Enable Google provider
3. Add your Google OAuth client ID in the "Client IDs" section
4. Save the configuration

## Step 4: Update Environment Variables

Update your `.env` file with the following variables:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## Step 5: Update manifest.json

Make sure your `manifest.json` (via wxt.config.ts) includes:

```json
{
  "permissions": ["identity"],
  "oauth2": {
    "client_id": "YOUR_GOOGLE_CLIENT_ID",
    "scopes": ["openid", "email", "profile"]
  }
}
```

## Step 6: Using Supabase in Your Extension

The Supabase client is set up in `lib/supabase.ts`. You can use the following functions:

- `signInWithGoogle()`: Sign in with Google
- `getSession()`: Get the current user session
- `signOut()`: Sign out the current user

Example usage:

```tsx
import { signInWithGoogle, signOut, isAuthenticated } from '../lib/auth';

// Sign in
const { success, data, error } = await signInWithGoogle();

// Check if authenticated
const isAuth = await isAuthenticated();

// Sign out
const { success, error } = await signOut();
```

## Troubleshooting

- If you're having issues with authentication, check the browser console for errors
- Make sure your Google OAuth client ID is correctly configured
- Verify that your Supabase project URL and anon key are correct
- Check that the required permissions are included in your manifest 