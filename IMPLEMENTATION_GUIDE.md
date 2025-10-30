# 🚀 Complete Authentication & API Implementation Guide

**Chrome Extension with Secure AI API Access**

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup Instructions](#setup-instructions)
4. [Deployment](#deployment)
5. [Usage Examples](#usage-examples)
6. [Security Best Practices](#security-best-practices)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This implementation provides a **production-ready, secure** authentication and API request system for your Chrome extension with:

✅ **Secure Authentication** - Google OAuth via Supabase  
✅ **Zero Client-Side API Keys** - All keys managed server-side  
✅ **Virtual Key System** - Temporary, quota-limited API keys via Portkey.ai  
✅ **Real-Time Usage Tracking** - Supabase Realtime for live quota updates  
✅ **Streaming Support** - SSE streaming for AI responses  
✅ **Quota Enforcement** - Pre-request validation with plan-based limits

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY ARCHITECTURE                      │
└─────────────────────────────────────────────────────────────────┘

[CLIENT SIDE - Chrome Extension]
  ├── Auth Manager (Supabase JWT)
  ├── Portkey Secure Client (Virtual Keys only)
  ├── Usage Tracker (Real-time updates)
  └── UI Components (React hooks)

[SERVER SIDE - Supabase Edge Functions]
  ├── /get-temp-key
  │   ├── Validate JWT
  │   ├── Check quota in Postgres
  │   ├── Create Portkey Virtual Key
  │   ├── Store VK metadata
  │   └── Return VK + quota info
  │
  └── /report-usage
      ├── Validate JWT
      ├── Verify VK ownership
      ├── Increment usage count
      ├── Broadcast via Realtime
      └── Return updated stats

[EXTERNAL SERVICES]
  ├── Google OAuth (chrome.identity API)
  ├── Supabase (Auth + Database + Realtime)
  └── Portkey.ai (AI Gateway with Virtual Keys)

[SECURITY LAYERS]
  ✅ API keys never exposed to client
  ✅ JWT-based authentication
  ✅ Row-Level Security (RLS) on all tables
  ✅ Virtual keys auto-expire (1 hour)
  ✅ Per-key usage limits
  ✅ Pre-request quota validation
```

---

## 🛠️ Setup Instructions

### **Prerequisites**

- Node.js 18+ and pnpm
- Supabase account
- Portkey.ai account
- Google Cloud Console access

---

### **Step 1: Database Setup**

1. **Run migrations in Supabase SQL Editor:**

```bash
# In Supabase Dashboard → SQL Editor
# Run in this order:

1. migrations/20240226_create_subscription_tables.sql
2. migrations/20240227_increment_usage_fn.sql
3. migrations/20240228_create_notifications_table.sql
4. supabase/migrations/20241030_create_virtual_keys_table.sql
```

2. **Verify tables created:**
   - `plans` (subscription plans)
   - `subscriptions` (user subscriptions)
   - `prompt_usage` (usage tracking)
   - `virtual_keys` (Portkey virtual keys)
   - `usage_logs` (detailed usage logs)

---

### **Step 2: Supabase Configuration**

#### **2.1 Enable Google OAuth**

1. Go to **Supabase Dashboard → Authentication → Providers**
2. Enable **Google** provider
3. Under **"Client IDs (for OAuth from mobile and desktop)"**:
   - Add your Chrome extension's OAuth Client ID (see Step 3)
4. **DO NOT** add Client Secret (not needed for Chrome extensions)
5. Click **Save**

#### **2.2 Set Environment Variables (for Edge Functions)**

1. Go to **Supabase Dashboard → Settings → Edge Functions → Secrets**
2. Add these secrets:

```bash
PORTKEY_API_KEY=your_portkey_api_key
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key  # optional
GOOGLE_API_KEY=your_google_ai_api_key      # optional
```

---

### **Step 3: Google Cloud Console Setup**

#### **3.1 Create OAuth Client**

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. Select application type: **"Chrome extension"**
4. Enter your **Extension ID** (from `chrome://extensions`)
5. Click **"CREATE"**
6. **Save the Client ID** (format: `xxxxx.apps.googleusercontent.com`)

#### **3.2 Configure OAuth Consent Screen**

1. Go to [OAuth Consent Screen](https://console.cloud.google.com/apis/credentials/consent)
2. Choose **"External"** user type
3. Fill in app information:
   - App name: `Your Extension Name`
   - User support email: your email
4. Add scopes:
   - `openid`
   - `email`
   - `profile`
5. Add test users (if in testing mode)
6. Click **"SAVE AND CONTINUE"**

---

### **Step 4: Extension Configuration**

#### **4.1 Environment Variables**

Create/update `.env` file:

```bash
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# Google OAuth
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com

# Extension Key (for stable extension ID)
VITE_EXTENSION_KEY=your_extension_key_pem

# DO NOT ADD PORTKEY OR OPENAI KEYS HERE!
# They should ONLY be in Supabase Edge Function secrets
```

#### **4.2 Build Extension**

```bash
# Install dependencies
pnpm install

# Build for production
pnpm build

# Load extension in Chrome
# 1. Go to chrome://extensions/
# 2. Enable "Developer mode"
# 3. Click "Load unpacked"
# 4. Select .output/chrome-mv3 directory
```

---

### **Step 5: Deploy Edge Functions**

#### **5.1 Install Supabase CLI**

```bash
npm install -g supabase
```

#### **5.2 Login to Supabase**

```bash
supabase login
```

#### **5.3 Link Your Project**

```bash
supabase link --project-ref your-project-ref
```

#### **5.4 Deploy Functions**

```bash
# Deploy both Edge Functions
supabase functions deploy get-temp-key
supabase functions deploy report-usage

# Verify deployment
supabase functions list
```

---

## 🚀 Deployment

### **Production Checklist**

- [ ] All migrations applied to production database
- [ ] RLS policies enabled on all tables
- [ ] Edge Functions deployed and tested
- [ ] Environment variables set in Supabase
- [ ] Google OAuth configured for production
- [ ] Extension built in production mode
- [ ] API keys rotated and secured
- [ ] Usage limits configured in `plans` table
- [ ] Test authentication flow end-to-end
- [ ] Test quota enforcement
- [ ] Monitor Edge Function logs

---

## 📝 Usage Examples

### **Example 1: Basic Chat Request (Streaming)**

```typescript
import { usePortkeySecure } from '@/lib/hooks/usePortkeySecure';

function ChatComponent() {
  const { streamChat, response, isLoading, hasQuota, usageStats } = usePortkeySecure();

  const handleSubmit = async () => {
    if (!hasQuota) {
      alert('Quota exceeded!');
      return;
    }

    await streamChat({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'user', content: 'Hello, how are you?' }
      ],
      temperature: 0.7,
      maxTokens: 1000,
    });
  };

  return (
    <div>
      <button onClick={handleSubmit} disabled={isLoading || !hasQuota}>
        {isLoading ? 'Loading...' : 'Send'}
      </button>
      <div>{response}</div>
      <div>
        Usage: {usageStats?.current}/{usageStats?.limit} ({usageStats?.remaining} remaining)
      </div>
    </div>
  );
}
```

### **Example 2: Non-Streaming Chat**

```typescript
import { portkeySecureClient } from '@/lib/services/portkey-secure-client';

async function getAIResponse() {
  try {
    const response = await portkeySecureClient.chatCompletion(
      [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'What is TypeScript?' }
      ],
      'gpt-4o-mini',
      0.7
    );
    
    console.log('AI Response:', response);
    return response;
  } catch (error) {
    console.error('AI request failed:', error);
    throw error;
  }
}
```

### **Example 3: Usage Tracking Component**

```typescript
import { useState, useEffect } from 'react';
import { usageTracker } from '@/lib/services/usage-tracker';

function UsageDisplay() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const unsubscribe = usageTracker.subscribeToUsageUpdates({
      onUpdate: (newStats) => {
        setStats(newStats);
      },
      onQuotaExceeded: () => {
        alert('You have reached your usage limit!');
      },
    });

    return unsubscribe;
  }, []);

  if (!stats) return <div>Loading usage...</div>;

  return (
    <div>
      <h3>Usage: {stats.planName} Plan</h3>
      <progress value={stats.current} max={stats.limit} />
      <p>{stats.remaining} prompts remaining ({stats.percentUsed.toFixed(1)}% used)</p>
    </div>
  );
}
```

### **Example 4: Provider Switching**

```typescript
import { portkeySecureClient } from '@/lib/services/portkey-secure-client';

// Switch to Anthropic Claude
portkeySecureClient.setProvider('anthropic');

await portkeySecureClient.chatCompletion(
  [{ role: 'user', content: 'Hello!' }],
  'claude-3-sonnet-20240229'
);

// Switch to Google Gemini
portkeySecureClient.setProvider('google');

await portkeySecureClient.chatCompletion(
  [{ role: 'user', content: 'Hello!' }],
  'gemini-pro'
);

// Switch back to OpenAI
portkeySecureClient.setProvider('openai');
```

---

## 🔒 Security Best Practices

### **Implemented Security Measures**

✅ **No Client-Side API Keys**  
   - All API keys stored in Supabase Edge Function secrets
   - Virtual keys auto-expire after 1 hour

✅ **JWT Authentication**  
   - Every Edge Function request validates JWT
   - User identity verified before key generation

✅ **Row-Level Security (RLS)**  
   - Enabled on all tables
   - Users can only access their own data

✅ **Quota Pre-Validation**  
   - Quota checked BEFORE generating virtual key
   - Prevents unauthorized API usage

✅ **Usage Limits on Virtual Keys**  
   - Virtual keys limited to remaining quota
   - Budget limits set on Portkey side

✅ **Audit Trail**  
   - `usage_logs` table tracks all API calls
   - Virtual key metadata stored with timestamps

### **Additional Recommendations**

1. **Rotate API Keys Regularly**
   ```bash
   # Update in Supabase Edge Function secrets every 90 days
   ```

2. **Monitor Usage Logs**
   ```sql
   -- Check for unusual patterns
   SELECT user_id, COUNT(*), SUM(tokens_used)
   FROM usage_logs
   WHERE created_at > NOW() - INTERVAL '1 day'
   GROUP BY user_id
   ORDER BY COUNT(*) DESC;
   ```

3. **Set Up Alerts**
   - Configure Supabase alerts for high usage
   - Monitor Edge Function error rates

4. **Rate Limiting**
   - Consider adding rate limiting in Edge Functions
   - Portkey provides built-in rate limiting

---

## 🔧 Troubleshooting

### **Issue: "Failed to get virtual key"**

**Cause**: Edge Function not deployed or environment variables missing

**Solution**:
```bash
# Check function deployment
supabase functions list

# Check logs
supabase functions logs get-temp-key

# Redeploy
supabase functions deploy get-temp-key
```

### **Issue: "Quota exceeded" but user has remaining quota**

**Cause**: Usage count not synced or billing cycle mismatch

**Solution**:
```sql
-- Check current usage
SELECT * FROM prompt_usage
WHERE user_id = 'user-id-here'
ORDER BY cycle_start DESC;

-- Reset usage for testing (CAREFUL!)
UPDATE prompt_usage
SET used = 0
WHERE user_id = 'user-id-here' AND cycle_start = date_trunc('month', NOW());
```

### **Issue: "Portkey API error: 401 Unauthorized"**

**Cause**: Invalid or expired virtual key

**Solution**:
```typescript
// Clear cached key and retry
portkeySecureClient.clearCache();
await portkeySecureClient.getVirtualKey(true); // Force refresh
```

### **Issue: Real-time updates not working**

**Cause**: Realtime not enabled or RLS blocking subscriptions

**Solution**:
1. Enable Realtime in Supabase Dashboard → Settings → API
2. Check RLS policies allow SELECT for authenticated users
3. Verify subscription in console:
   ```typescript
   const channel = supabase.channel('test');
   channel.subscribe((status) => console.log(status));
   ```

---

## 📊 Testing

### **Test Checklist**

- [ ] User can sign in with Google
- [ ] Virtual key is generated on first API call
- [ ] Streaming responses work
- [ ] Usage increments after each call
- [ ] Real-time updates show in UI
- [ ] Quota exceeded error when limit reached
- [ ] User cannot bypass quota limit
- [ ] Virtual keys expire after 1 hour
- [ ] Sign out clears all tokens
- [ ] Session persists across extension restarts

---

## 🎉 Summary

You now have a **production-ready, secure** authentication and API system with:

✅ Google OAuth authentication via Supabase  
✅ Server-side API key management (zero client exposure)  
✅ Portkey.ai Virtual Keys with automatic expiry  
✅ Real-time usage tracking and quota enforcement  
✅ Streaming AI responses (SSE)  
✅ Comprehensive audit logs  
✅ Row-Level Security on all tables  

**Next Steps:**
1. Complete the setup steps above
2. Deploy Edge Functions to production
3. Test the authentication flow
4. Monitor usage and adjust quotas as needed

For support, check the troubleshooting section or review Supabase Edge Function logs.

---

**Last Updated**: October 30, 2025  
**Status**: ✅ Implementation Complete & Production-Ready

