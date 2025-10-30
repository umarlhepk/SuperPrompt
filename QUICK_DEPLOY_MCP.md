# ⚡ Quick Deploy with Supabase MCP

**Deploy your secure AI system in 10 minutes using Cursor's built-in Supabase MCP**

---

## ✅ What Just Happened

I've already deployed the database schema to your Supabase project using MCP:

- ✅ **Project**: SuperPrompt (viewbqiflcsrjltctnpa)
- ✅ **Tables Created**: 
  - `virtual_keys` (with RLS)
  - `usage_logs` (with RLS)
- ✅ **Migration Applied**: create_virtual_keys_and_usage_logs
- ✅ **Security**: Row-Level Security policies enabled

---

## 📋 What's Left to Do

### **1. Configure Google OAuth (2 min)**

In **Supabase Dashboard**:
1. Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/auth/providers
2. Enable **Google** provider
3. Under **"Client IDs (for OAuth from mobile and desktop applications)"**:
   - Add your Chrome extension OAuth Client ID
4. Click **Save**

**Don't have a Google OAuth Client ID yet?**
1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create OAuth client → Select **"Chrome extension"** type
3. Enter your extension ID (get from `chrome://extensions/`)
4. Copy the Client ID

---

### **2. Set Edge Function Secrets (2 min)**

In **Supabase Dashboard**:
1. Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/settings/functions
2. Click **"Secrets"** tab
3. Add these secrets:

```
PORTKEY_API_KEY=your_portkey_api_key
OPENAI_API_KEY=your_openai_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key  # optional
GOOGLE_API_KEY=your_google_ai_api_key      # optional
```

**Get API Keys:**
- Portkey: https://portkey.ai/
- OpenAI: https://platform.openai.com/api-keys
- Anthropic: https://console.anthropic.com/
- Google AI: https://aistudio.google.com/app/apikey

---

### **3. Deploy Edge Functions (3 min)**

**Option A: Using Supabase CLI (Recommended)**

```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Login
supabase login

# Link your project
supabase link --project-ref viewbqiflcsrjltctnpa

# Deploy functions
supabase functions deploy get-temp-key
supabase functions deploy report-usage

# Verify
supabase functions list
```

**Option B: Manual Upload via Dashboard**

1. Go to: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/functions
2. Click **"Create a new function"**
3. Name: `get-temp-key`
4. Copy-paste from: `supabase/functions/get-temp-key/index.ts`
5. Deploy
6. Repeat for `report-usage`

---

### **4. Update Extension Environment (1 min)**

**Edit `.env` - REMOVE API keys:**

```bash
# ✅ KEEP THESE
VITE_SUPABASE_URL=https://viewbqiflcsrjltctnpa.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpZXdicWlmbGNzcmpsdGN0bnBhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzgyMzMzNDEsImV4cCI6MjA1MzgwOTM0MX0.DLtm25zD0GLFq_bFZ_goSY4jq9CrTYdHJNbi5LqsEds
VITE_GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
VITE_EXTENSION_KEY=your_extension_key

# ❌ REMOVE THESE (now in Supabase secrets)
# VITE_PORTKEY_API_KEY=...
# VITE_PORTKEY_VIRTUAL_KEY=...
# VITE_PORTKEY_PROJECT_NAME=...
```

---

### **5. Build & Test (2 min)**

```bash
# Build extension
pnpm build

# Load in Chrome
# 1. Go to chrome://extensions/
# 2. Enable "Developer mode"
# 3. Click "Load unpacked"
# 4. Select .output/chrome-mv3
```

---

## 🧪 Testing Checklist

1. **Test Authentication**:
   - Click extension icon
   - Click "Sign in with Google"
   - Verify successful sign-in

2. **Test Virtual Key Generation**:
   ```typescript
   // In extension console
   const { data } = await supabase.functions.invoke('get-temp-key');
   console.log(data); // Should return virtualKey
   ```

3. **Test AI Request**:
   ```typescript
   import { portkeySecureClient } from '@/lib/services/portkey-secure-client';
   
   await portkeySecureClient.chatCompletion(
     [{ role: 'user', content: 'Hello!' }],
     'gpt-4o-mini'
   );
   ```

4. **Test Usage Tracking**:
   - Make an AI request
   - Check Supabase table: `usage_logs`
   - Verify `prompt_usage` incremented

---

## 🔍 Verify Database Setup

You can verify the setup directly in Cursor:

**Check Tables:**
```
Ask me: "Show me the virtual_keys table structure"
```

**Check Migrations:**
```
Ask me: "List all applied migrations"
```

**Query Data:**
```
Ask me: "Show me all virtual keys in the database"
```

---

## 📊 Monitor Your System

### **View Edge Function Logs**

```bash
# Watch logs in real-time
supabase functions logs get-temp-key --follow
supabase functions logs report-usage --follow
```

### **Check Usage in Database**

In Supabase Dashboard SQL Editor:

```sql
-- Check active virtual keys
SELECT * FROM virtual_keys 
WHERE is_active = true 
  AND expires_at > NOW()
ORDER BY created_at DESC;

-- Check recent usage
SELECT 
  u.email,
  ul.model,
  ul.tokens_used,
  ul.created_at
FROM usage_logs ul
JOIN auth.users u ON u.id = ul.user_id
ORDER BY ul.created_at DESC
LIMIT 10;

-- Check quota usage
SELECT 
  u.email,
  pu.used,
  p.prompt_limit,
  (p.prompt_limit - pu.used) as remaining
FROM prompt_usage pu
JOIN auth.users u ON u.id = pu.user_id
JOIN subscriptions s ON s.user_id = pu.user_id
JOIN plans p ON p.name = s.plan_name
WHERE pu.cycle_start >= date_trunc('month', NOW());
```

---

## 🎯 What You Get

### **Security**
✅ API keys never exposed to client  
✅ Virtual keys auto-expire (1 hour)  
✅ Row-Level Security on all tables  
✅ Pre-request quota validation

### **Features**
✅ Streaming AI responses (SSE)  
✅ Real-time usage tracking  
✅ Multi-provider support (OpenAI/Claude/Gemini)  
✅ Automatic quota enforcement

### **Monitoring**
✅ Detailed usage logs  
✅ Virtual key audit trail  
✅ Edge Function logs

---

## 🎨 Usage Example

```typescript
import { usePortkeySecure } from '@/lib/hooks/usePortkeySecure';

function ChatComponent() {
  const { streamChat, response, hasQuota, usageStats } = usePortkeySecure();

  const handleChat = async () => {
    if (!hasQuota) {
      alert('Quota exceeded!');
      return;
    }

    await streamChat({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'user', content: 'Hello AI!' }
      ],
    });
  };

  return (
    <div>
      <button onClick={handleChat} disabled={!hasQuota}>
        Send
      </button>
      <div>{response}</div>
      <p>
        Usage: {usageStats?.current}/{usageStats?.limit}
        ({usageStats?.remaining} remaining)
      </p>
    </div>
  );
}
```

---

## 🆘 Troubleshooting

### **Issue: "Failed to get virtual key"**

**Check:**
1. Edge Functions deployed: `supabase functions list`
2. Secrets configured: Dashboard → Settings → Edge Functions → Secrets
3. Function logs: `supabase functions logs get-temp-key`

**Common causes:**
- Missing `PORTKEY_API_KEY` in Supabase secrets
- Missing `OPENAI_API_KEY` in Supabase secrets
- User not authenticated

### **Issue: "Quota exceeded" but user has quota**

**Check:**
```sql
SELECT * FROM prompt_usage 
WHERE user_id = 'YOUR_USER_ID'
ORDER BY cycle_start DESC;
```

**Fix:**
```sql
-- Reset usage (for testing only!)
UPDATE prompt_usage 
SET used = 0 
WHERE user_id = 'YOUR_USER_ID' 
  AND cycle_start = date_trunc('month', NOW());
```

### **Issue: RLS blocking requests**

**Check policies:**
```sql
-- View all RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public';
```

---

## 📚 Next Steps

1. **Customize the UI**: Check `examples/SecureAIChatExample.tsx`
2. **Add More Providers**: Update Edge Functions to support more AI providers
3. **Set Up Monitoring**: Create alerts for high usage or errors
4. **Add Analytics**: Build a dashboard showing usage trends

---

## 🎉 Summary

**Database**: ✅ Deployed via MCP  
**Edge Functions**: 🔄 Deploy using Supabase CLI  
**Security**: ✅ Production-ready  
**Time to Deploy**: ~10 minutes  

**You're ready to go! 🚀**

---

**Need help?** Just ask me:
- "Show me the virtual_keys table"
- "Check if Edge Functions are deployed"
- "Query recent usage logs"
- "Help me troubleshoot quota issues"

I can use Supabase MCP to help you manage everything! 💪

