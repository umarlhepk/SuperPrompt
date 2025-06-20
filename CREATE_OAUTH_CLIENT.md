# 🔧 Create Chrome Extension OAuth Client - CORRECT WAY

## The Issue
Google doesn't allow `chrome-extension://` URLs for Web Application OAuth clients. We need to create a **Desktop Application** OAuth client instead.

## ✅ SOLUTION: Create Desktop Application OAuth Client

### Step 1: Create New OAuth Client
1. Go to [Google Cloud Console > Credentials](https://console.cloud.google.com/apis/credentials)
2. Click **"+ CREATE CREDENTIALS"**
3. Select **"OAuth 2.0 Client IDs"**

### Step 2: Select Application Type
**IMPORTANT:** Choose **"Desktop application"** (NOT Web application)

### Step 3: Configure Desktop Application
1. **Name**: `SuperPrompt Extension`
2. **Application type**: Desktop application ✅
3. Click **"CREATE"**

### Step 4: No URLs Required!
Desktop applications don't need redirect URIs or JavaScript origins. Google handles this automatically for Chrome extensions.

### Step 5: Copy Client ID
Copy the generated Client ID (it will look like: `123456789-abc123def456.apps.googleusercontent.com`)

## Why This Works ✅

1. **Desktop applications** are designed for native apps (including browser extensions)
2. **No redirect URI validation** - Chrome handles the OAuth flow internally
3. **Works with ANY extension ID** - no configuration needed
4. **Standard Chrome Identity API** - no custom implementation needed

## Alternative: Use Existing Client ID in Manifest Only

Since your current Client ID works, we can also use it directly in the manifest without configuring redirect URIs at all.

## 🚀 Implementation

Update your `wxt.config.ts` with the Desktop Application Client ID:

```typescript
oauth2: {
  client_id: "YOUR_NEW_DESKTOP_CLIENT_ID_HERE",
  scopes: [
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile'
  ]
}
```

## Current Working Solution

Your existing Client ID `122092267992-9j7k62ibdl07pm1eq1v6qu35b9l2m5dk.apps.googleusercontent.com` should work if we:

1. **Remove all redirect URIs** from Google Cloud Console
2. **Keep it as Web Application** but with NO URLs configured
3. **Use Chrome Identity API** (which we already implemented)

Let me know your new Client ID and I'll update the extension immediately! 🎉 