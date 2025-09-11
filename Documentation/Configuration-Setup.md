# SuperPrompt Configuration & Setup Guide

## Overview

This comprehensive guide covers all configuration and setup requirements for SuperPrompt, including environment variables, service integrations, database setup, and deployment configuration.

## Environment Configuration

### Required Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google OAuth Configuration
VITE_GOOGLE_CLIENT_ID=your_google_client_id

# PortkeyAI Configuration
VITE_PORTKEY_API_KEY=your_portkey_api_key
VITE_PORTKEY_VIRTUAL_KEY=your_portkey_virtual_key
VITE_PORTKEY_PROJECT_NAME=APG test

# Extension Configuration
VITE_EXTENSION_KEY=./keys/ext-key.pem
```

### Environment Variable Descriptions

#### Supabase Configuration
- **VITE_SUPABASE_URL**: Your Supabase project URL
- **VITE_SUPABASE_ANON_KEY**: Supabase anonymous key for client-side operations

#### Google OAuth Configuration
- **VITE_GOOGLE_CLIENT_ID**: Google OAuth client ID for Chrome extension authentication

#### PortkeyAI Configuration
- **VITE_PORTKEY_API_KEY**: PortkeyAI API key for AI services
- **VITE_PORTKEY_VIRTUAL_KEY**: Virtual key for AI provider selection
- **VITE_PORTKEY_PROJECT_NAME**: Must be set to "APG test" for proper functionality

#### Extension Configuration
- **VITE_EXTENSION_KEY**: RSA key file path for extension signing

## Service Integrations Setup

### Supabase Setup

#### 1. Create Supabase Project
1. Go to [Supabase](https://supabase.com/) and sign in
2. Create a new project
3. Wait for project initialization
4. Copy project URL and anon key from API settings

#### 2. Database Schema Setup
Run the following SQL in your Supabase SQL editor:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  avatar_url text,
  google_id text UNIQUE NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_name TEXT REFERENCES plans(name),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id)
);

-- Create prompt usage table
CREATE TABLE IF NOT EXISTS prompt_usage (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_start TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('month', NOW()),
  used INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, cycle_start)
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  priority text CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  is_read boolean DEFAULT false,
  category text CHECK (category IN ('system', 'security', 'billing', 'feature', 'maintenance')),
  action_url text,
  action_label text,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  read_at timestamp with time zone
);

-- Create plans table
CREATE TABLE IF NOT EXISTS plans (
  name TEXT PRIMARY KEY,
  price NUMERIC NOT NULL,
  prompt_limit INTEGER NOT NULL,
  template_limit INTEGER NOT NULL,
  support TEXT,
  features JSONB,
  duration_days INTEGER
);

-- Insert default plans
INSERT INTO plans (name, price, prompt_limit, template_limit, support, features, duration_days) VALUES
  ('Trial', 0, 50, 0, 'None', '["Basic access"]', 7),
  ('Starter', 9.99, 200, 2, 'Email support', '["Basic dashboard", "Usage analytics"]'),
  ('Plus', 24.99, 600, 4, 'Priority email support', '["Advanced dashboard", "Export capabilities", "API access"]'),
  ('Pro', 39.99, 1200, 8, 'Live chat + priority email', '["All Plus features", "Custom integrations", "White-label options"]')
ON CONFLICT (name) DO NOTHING;
```

#### 3. Row Level Security (RLS) Setup
```sql
-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prompt_usage ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "Allow user creation" ON public.users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (true);

-- Notifications table policies
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (true);
```

#### 4. Performance Indexes
```sql
-- Users table indexes
CREATE INDEX idx_users_customer_id ON public.users(customer_id);
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_google_id ON public.users(google_id);
CREATE INDEX idx_users_created_at ON public.users(created_at);

-- Notifications table indexes
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_notifications_priority ON public.notifications(priority);
CREATE INDEX idx_notifications_category ON public.notifications(category);
CREATE INDEX idx_notifications_user_read ON public.notifications(user_id, is_read);
```

#### 5. Helper Functions
```sql
-- Auto-update timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notifications_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Notification helper functions
CREATE OR REPLACE FUNCTION mark_all_notifications_read(user_uuid uuid)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE public.notifications
  SET is_read = true, read_at = now()
  WHERE user_id = user_uuid AND is_read = false;
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$;

CREATE OR REPLACE FUNCTION cleanup_old_notifications(days_old integer)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM public.notifications
  WHERE created_at < now() - interval '1 day' * days_old
    AND is_read = true;
    
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;
```

### Google OAuth Setup

#### 1. Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google+ API

#### 2. Create OAuth 2.0 Credentials
1. Navigate to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. **Important**: Select "Desktop application" (NOT Web application)
4. Configure:
   - **Name**: `SuperPrompt Extension`
   - **Application type**: Desktop application ✅
5. Click "Create"
6. Copy the Client ID

#### 3. Configure OAuth Consent Screen
1. Go to "OAuth consent screen"
2. Choose "External" user type
3. Fill in required information:
   - App name: `SuperPrompt`
   - User support email: Your email
   - Developer contact: Your email
4. Add scopes:
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
5. Add test users (for development)

#### 4. Why Desktop Application Works Better
- **No redirect URI validation** - Chrome handles OAuth flow internally
- **Works with ANY extension ID** - no configuration needed
- **Standard Chrome Identity API** - no custom implementation needed
- **Automatic token management** - Chrome handles refresh/expiry

### PortkeyAI Setup

#### 1. Create PortkeyAI Account
1. Go to [Portkey.ai](https://portkey.ai/)
2. Sign up for an account
3. Create a new project

#### 2. Configure AI Providers
1. Add OpenAI as a provider
2. Configure your OpenAI API key
3. Create a virtual key for OpenAI integration

#### 3. Project Configuration
**Critical**: Set project name to `APG test` in all configurations:

```typescript
// In lib/portkey-client.ts
const portkeyProjectName = import.meta.env.VITE_PORTKEY_PROJECT_NAME || 'APG test';

// In wxt.config.ts
'process.env.VITE_PORTKEY_PROJECT_NAME': JSON.stringify('APG test')
```

#### 4. API Key Configuration
```bash
# In .env file
VITE_PORTKEY_API_KEY=your_portkey_api_key
VITE_PORTKEY_VIRTUAL_KEY=open-ai-virtual-3bcb8c
VITE_PORTKEY_PROJECT_NAME=APG test
```

#### 5. Testing PortkeyAI Connection
```bash
# Test connection
pnpm test:portkey

# Or run test script directly
node scripts/test-portkey.mjs
```

## Extension Configuration

### WXT Configuration

The `wxt.config.ts` file contains all extension-specific configuration:

```typescript
import 'dotenv/config';
import { defineConfig } from 'wxt';
import { resolve } from 'path';

if (!process.env.VITE_EXTENSION_KEY) {
  throw new Error('VITE_EXTENSION_KEY is missing – generate an RSA key and add it to your environment');
}

if (!process.env.VITE_GOOGLE_CLIENT_ID) {
  throw new Error('VITE_GOOGLE_CLIENT_ID missing – set your Google OAuth client id');
}

export default defineConfig({
  extensionApi: 'chrome',
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'nueway.ai',
    description: 'AI-powered prompt enhancement for various platforms',
    version: '1.0.0',
    action: {
      default_popup: 'entrypoints/popup/index.html'
    },
    icons: {
      '16': 'icon.png',
      '32': 'icon.png',
      '48': 'icon.png',
      '128': 'icon.png'
    },
    background: {
      service_worker: 'entrypoints/background.ts',
      type: 'module'
    },
    permissions: [
      'storage',
      'identity',
      'tabs',
      'activeTab'
    ],
    oauth2: {
      client_id: process.env.VITE_GOOGLE_CLIENT_ID!,
      scopes: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile'
      ]
    },
    host_permissions: [
      "https://*.supabase.co/*",
      "https://*.googleapis.com/*",
      "https://api.portkey.ai/*",
      "https://accounts.google.com/*",
      "https://oauth2.googleapis.com/*",
      "<all_urls>"
    ],
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'; img-src 'self' data: https://*.googleusercontent.com https://*.googleapis.com;"
    },
    web_accessible_resources: [
      {
        resources: ['oauth-callback.html', 'icon.png'],
        matches: [
          'https://*.google.com/*',
          'https://*.googleusercontent.com/*',
          'https://*.chromiumapp.org/*',
          'https://accounts.google.com/*',
          '<all_urls>'
        ]
      }
    ],
    key: process.env.VITE_EXTENSION_KEY!,
  },
  publicDir: 'public',
  vite: () => ({
    define: {
      'process.env.VITE_SUPABASE_URL': JSON.stringify(process.env.VITE_SUPABASE_URL || 'https://viewbqiflcsrjltctnpa.supabase.co'),
      'process.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpZXdicWlmbGNzcmpsdGN0bnBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzgyMzMzNDEsImV4cCI6MjA1MzgwOTM0MX0.DLtm25zD0GLFq_bFZ_goSY4jq9CrTYdHJNbi5LqsEds'),
      'process.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(process.env.VITE_GOOGLE_CLIENT_ID!),
      'process.env.VITE_PORTKEY_API_KEY': JSON.stringify(process.env.VITE_PORTKEY_API_KEY || ''),
      'process.env.VITE_PORTKEY_VIRTUAL_KEY': JSON.stringify(process.env.VITE_PORTKEY_VIRTUAL_KEY || ''),
      'process.env.VITE_PORTKEY_PROJECT_NAME': JSON.stringify('APG test'),
    }
  }),
  srcDir: '.',
  outDir: '.output',
  alias: {
    '@': resolve(__dirname, './')
  }
});
```

### Extension Key Generation

#### 1. Generate RSA Key
```bash
# Generate private key
openssl genrsa -out keys/ext-key.pem 2048

# Generate public key
openssl rsa -in keys/ext-key.pem -pubout -out keys/ext-key.pub
```

#### 2. Update Environment
```bash
# Add to .env file
VITE_EXTENSION_KEY=./keys/ext-key.pem
```

## Development Setup

### Prerequisites
- Node.js 18+
- pnpm (recommended package manager)
- Chrome browser
- Git

### Installation Steps

#### 1. Clone Repository
```bash
git clone https://github.com/yourusername/superprompt.git
cd superprompt
```

#### 2. Install Dependencies
```bash
pnpm install
```

#### 3. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env
```

#### 4. Database Setup
```bash
# Run database migrations
psql -h your-supabase-host -U postgres -d postgres -f migrations/20240226_create_subscription_tables.sql
psql -h your-supabase-host -U postgres -d postgres -f migrations/20240227_increment_usage_fn.sql
psql -h your-supabase-host -U postgres -d postgres -f migrations/20240228_create_notifications_table.sql
```

#### 5. Build and Test
```bash
# Build extension
pnpm build

# Test PortkeyAI connection
pnpm test:portkey

# Test Global Trigger
pnpm test:global-trigger

# Test authentication
pnpm test:auth
```

## Production Deployment

### Chrome Web Store Preparation

#### 1. Build for Production
```bash
# Build optimized version
pnpm build

# Create distribution package
pnpm zip
```

#### 2. Chrome Web Store Checklist
- [ ] Extension builds without errors
- [ ] All environment variables configured
- [ ] Database migrations applied
- [ ] OAuth clients configured
- [ ] API keys validated
- [ ] Privacy policy created
- [ ] Terms of service created
- [ ] Screenshots prepared
- [ ] Store listing content written

#### 3. Upload to Chrome Web Store
1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
2. Click "Add new item"
3. Upload the `.zip` file from `.output/`
4. Fill in store listing information
5. Submit for review

### Environment-Specific Configuration

#### Development Environment
```bash
# Development .env
VITE_SUPABASE_URL=https://dev-project.supabase.co
VITE_SUPABASE_ANON_KEY=dev_anon_key
VITE_GOOGLE_CLIENT_ID=dev_client_id
VITE_PORTKEY_API_KEY=dev_portkey_key
NODE_ENV=development
```

#### Staging Environment
```bash
# Staging .env
VITE_SUPABASE_URL=https://staging-project.supabase.co
VITE_SUPABASE_ANON_KEY=staging_anon_key
VITE_GOOGLE_CLIENT_ID=staging_client_id
VITE_PORTKEY_API_KEY=staging_portkey_key
NODE_ENV=staging
```

#### Production Environment
```bash
# Production .env
VITE_SUPABASE_URL=https://prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=prod_anon_key
VITE_GOOGLE_CLIENT_ID=prod_client_id
VITE_PORTKEY_API_KEY=prod_portkey_key
NODE_ENV=production
```

## Testing Configuration

### Test Scripts

#### PortkeyAI Testing
```bash
# Test PortkeyAI connectivity
pnpm test:portkey

# Test with specific configuration
node scripts/test-portkey.mjs
```

#### Global Trigger Testing
```bash
# Test Global Trigger functionality
pnpm test:global-trigger

# Test content script refinement
pnpm test:content-refinement
```

#### Authentication Testing
```bash
# Test authentication system
pnpm test:auth

# Test OAuth flow
node scripts/test-oauth.js
```

### Configuration Validation

#### Environment Validation Script
```typescript
// scripts/validate-config.ts
import { config } from 'dotenv';

config();

const requiredVars = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'VITE_GOOGLE_CLIENT_ID',
  'VITE_PORTKEY_API_KEY',
  'VITE_PORTKEY_VIRTUAL_KEY',
  'VITE_EXTENSION_KEY'
];

const missingVars = requiredVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('Missing required environment variables:', missingVars);
  process.exit(1);
}

console.log('✅ All required environment variables are configured');
```

## Troubleshooting

### Common Configuration Issues

#### Supabase Connection Issues
```bash
# Test Supabase connection
curl -H "apikey: YOUR_ANON_KEY" \
     -H "Authorization: Bearer YOUR_ANON_KEY" \
     "https://YOUR_PROJECT.supabase.co/rest/v1/"
```

#### Google OAuth Issues
- Verify client ID is correct
- Ensure OAuth consent screen is configured
- Check redirect URIs in Google Cloud Console
- Verify scopes are properly configured

#### PortkeyAI Issues
- Verify project name is "APG test"
- Check API key is valid
- Ensure virtual key is configured
- Test connection with provided scripts

### Debug Configuration

#### Enable Debug Logging
```typescript
// Add to your component
useEffect(() => {
  localStorage.setItem('debug-mode', 'true');
}, []);
```

#### Configuration Validation
```bash
# Run configuration validation
node scripts/validate-config.ts

# Test all integrations
pnpm test:all
```

## Security Considerations

### Environment Security
- Never commit `.env` files to version control
- Use different API keys for different environments
- Rotate API keys regularly
- Monitor API key usage

### Extension Security
- Validate all user inputs
- Implement proper CSP policies
- Use HTTPS for all external requests
- Regular security audits

### Database Security
- Enable RLS on all tables
- Use least privilege principle
- Regular security updates
- Monitor database access

---

*This comprehensive configuration and setup guide provides complete coverage of SuperPrompt's configuration requirements, service integrations, and deployment procedures for developers and system administrators.*
