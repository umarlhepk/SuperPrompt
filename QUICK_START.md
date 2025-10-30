# ⚡ Quick Start Guide

**Get your secure AI chat extension running in 15 minutes**

---

## 🎯 What You're Building

A Chrome extension with:
- ✅ Google OAuth authentication
- ✅ Secure AI API access (OpenAI, Claude, Gemini)
- ✅ Real-time usage tracking
- ✅ Zero client-side API keys

---

## 📋 Prerequisites

Before starting, have these ready:
- [ ] Supabase account ([sign up](https://supabase.com))
- [ ] Portkey.ai account ([sign up](https://portkey.ai))
- [ ] Google Cloud Console access ([console](https://console.cloud.google.com))
- [ ] OpenAI API key ([get key](https://platform.openai.com/api-keys))

---

## 🚀 5-Step Setup

### **Step 1: Google OAuth (5 min)**

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials)
2. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
3. Select **"Chrome extension"** type
4. Enter your extension ID (you'll get this after first build)
5. Copy the **Client ID**

### **Step 2: Supabase Setup (5 min)**

```bash
# Clone or navigate to your project
cd /path/to/SuperPrompt

# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Run database setup
./setup-database.sh
```

**In Supabase Dashboard:**
1. Go to **Authentication → Providers → Google**
2. Enable Google
3. Add your Chrome extension Client ID to **"Client IDs"** field
4. Save

### **Step 3: Configure Secrets (3 min)**

In **Supabase Dashboard → Settings → Edge Functions → Secrets**, add:

```
PORTKEY_API_KEY=your_portkey_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

### **Step 4: Deploy Edge Functions (2 min)**

```bash
./deploy-edge-functions.sh
```

### **Step 5: Build Extension (2 min)**

Create `.env` file:
```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
VITE_EXTENSION_KEY=your_extension_key
```

Build:
```bash
pnpm install
pnpm build
```

Load in Chrome:
1. Go to `chrome://extensions/`
2. Enable **"Developer mode"**
3. Click **"Load unpacked"**
4. Select `.output/chrome-mv3`

---

## ✅ Test It

1. Click your extension icon
2. Click **"Sign in with Google"**
3. Try the AI chat!

---

## 📖 Next Steps

- Read [`IMPLEMENTATION_GUIDE.md`](./IMPLEMENTATION_GUIDE.md) for full documentation
- Check [`DEPLOYMENT_SUMMARY.md`](./DEPLOYMENT_SUMMARY.md) for deployment details
- Review [`examples/SecureAIChatExample.tsx`](./examples/SecureAIChatExample.tsx) for usage examples

---

## 🆘 Troubleshooting

**Issue:** "Failed to get virtual key"  
**Fix:** Check Edge Functions are deployed: `supabase functions list`

**Issue:** "Quota exceeded"  
**Fix:** Check your usage: Run this SQL in Supabase:
```sql
SELECT * FROM prompt_usage WHERE user_id = 'YOUR_USER_ID';
```

**Issue:** "OAuth error"  
**Fix:** Verify Client ID is added to Supabase Google provider settings

---

**Need Help?** Check the [Troubleshooting](./IMPLEMENTATION_GUIDE.md#troubleshooting) section in the full guide.

