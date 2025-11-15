# 🔒 **SECURE VIRTUAL KEYS (v17)**

## ✅ **THE SECURITY PROBLEM & SOLUTION**

### **❌ Previous Approach (v15/16 - INSECURE):**
```typescript
// Edge Function returned BOTH keys to client
{
  virtualKey: portkeyApiKey,     // ⚠️ Portkey API key
  providerKey: providerApiKey,   // ❌ ACTUAL OpenAI API key exposed!
}

// Client sent provider key in requests
headers: {
  'x-portkey-api-key': '<portkey_key>',
  'Authorization': 'Bearer <openai_key>',  // ❌ Real key sent from client!
}
```

**Security Risk**: OpenAI API key was sent to the client-side extension code, which could be:
- Extracted from Chrome DevTools
- Read from extension storage
- Intercepted if HTTPS is compromised
- Stolen by malicious code injection

### **✅ Current Approach (v17 - SECURE):**
```typescript
// Edge Function creates virtual key in Portkey (server-side only!)
// Virtual key wraps the provider API key inside Portkey
{
  portkeyApiKey: '<portkey_key>',  // ✅ Public Portkey auth key
  virtualKey: '<slug>',            // ✅ Virtual key slug (safe reference)
}

// Client ONLY knows the virtual key slug
headers: {
  'x-portkey-api-key': '<portkey_key>',
  'x-portkey-virtual-key': '<slug>',  // ✅ Just a reference ID
}
```

**Security Improvement**: The actual OpenAI API key **never leaves the server**:
- Virtual key is created server-side
- Provider API key is stored inside Portkey (server-to-server)
- Client only receives a slug/reference ID
- Even if client is compromised, real API key is never exposed

---

## 📊 **ARCHITECTURE OVERVIEW**

```
┌─────────────────────────────────────────────────┐
│   USER TRIGGERS GLOBAL PROMPT                   │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│   CLIENT: Request virtual key                   │
│   → Calls: supabase.functions.invoke()         │
│       'get-temp-key'                            │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│   EDGE FUNCTION (v17 - Server-side)            │
│   1. Authenticate user                          │
│   2. Check quota/subscription                   │
│   3. Create virtual key in Portkey:             │
│      • POST to Portkey's /v1/virtual-keys      │
│      • Payload: { key: <openai_key>, ... }    │
│      • Portkey stores the provider key         │
│   4. Return to client:                          │
│      • portkeyApiKey (public auth)             │
│      • virtualKey slug (safe reference)        │
└──────────────────┬──────────────────────────────┘
                   │ Returns safe keys only
                   ▼
┌─────────────────────────────────────────────────┐
│   CLIENT: Make AI Request                       │
│   Headers:                                      │
│   • x-portkey-api-key: <portkey_key>           │
│   • x-portkey-virtual-key: <slug>              │
│   → POST to: api.portkey.ai/v1/chat/completions│
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────┐
│   PORTKEY (Gateway)                             │
│   • Validates Portkey API key                   │
│   • Looks up virtual key slug                   │
│   • Retrieves stored provider key (internal)   │
│   • Routes to OpenAI with real key             │
└──────────────────┬──────────────────────────────┘
                   │ (Server-to-server, real key)
                   ▼
┌─────────────────────────────────────────────────┐
│   OPENAI API                                    │
│   • Processes chat completion                   │
│   • Returns enhanced prompt                     │
└──────────────────┬──────────────────────────────┘
                   │ Enhanced prompt
                   ▼
┌─────────────────────────────────────────────────┐
│   CLIENT: Display Result ✅                     │
└─────────────────────────────────────────────────┘
```

---

## 🔑 **PORTKEY VIRTUAL KEY SYSTEM**

### **What is a Virtual Key?**

Per [Portkey's Config Object documentation](https://portkey.ai/docs/api-reference/inference-api/config-object):

> Virtual keys allow you to reference provider API keys stored server-side in Portkey, without exposing the actual keys to the client.

**Example from Portkey Docs:**
```json
{
  "virtual_key": "user-abc-slug-123"
}
```

### **How Virtual Keys Work:**

1. **Server-side creation** (Edge Function):
   ```typescript
   // POST to https://api.portkey.ai/v1/virtual-keys
   {
     name: "user-abc-123",
     key: "sk-proj-...",  // Real OpenAI key
     provider: "openai"
   }
   ```

2. **Portkey stores the key** and returns:
   ```json
   {
     "id": "vk-uuid-...",
     "slug": "user-abc-slug-123",  // This is what client uses
     "object": "virtual-key"
   }
   ```

3. **Client uses the slug** in requests:
   ```typescript
   headers: {
     'x-portkey-api-key': '<portkey_api_key>',
     'x-portkey-virtual-key': 'user-abc-slug-123'
   }
   ```

4. **Portkey resolves the slug** internally:
   - Looks up the slug in its database
   - Retrieves the stored provider API key
   - Makes the request to OpenAI with the real key
   - Returns the response to the client

**The client NEVER sees the real OpenAI API key!**

---

## 🔧 **IMPLEMENTATION DETAILS**

### **Edge Function (get-temp-key v17)**

**Location**: `supabase/functions/get-temp-key/index.ts`

**Key Changes:**
1. **Check for existing virtual key** (caching):
   ```typescript
   const { data: existingKey } = await supabaseClient
     .from('virtual_keys')
     .select('*')
     .eq('user_id', user.id)
     .eq('is_active', true)
     .gt('expires_at', new Date().toISOString())
     .maybeSingle();
   ```

2. **Create new virtual key if needed**:
   ```typescript
   const createKeyResponse = await fetch('https://api.portkey.ai/v1/virtual-keys', {
     method: 'POST',
     headers: {
       'x-portkey-api-key': portkeyApiKey,
     },
     body: JSON.stringify({
       name: `user-${user.id.slice(0, 8)}-${Date.now()}`,
       key: providerApiKey, // ✅ Provider key sent to Portkey (server-to-server)
       provider: provider,
     }),
   });
   ```

3. **Store virtual key in database** (for reuse):
   ```typescript
   await supabaseClient
     .from('virtual_keys')
     .insert({
       user_id: user.id,
       portkey_key_id: vkData.id,
       virtual_key: vkData.slug,  // Store the slug
       provider: provider,
       expires_at: expiresAt.toISOString(),
       is_active: true,
     });
   ```

4. **Return safe keys to client**:
   ```typescript
   return {
     success: true,
     portkeyApiKey: portkeyApiKey,    // ✅ Public Portkey auth key
     virtualKey: virtualKeySlug,       // ✅ Safe slug reference
     provider: provider,
     expiresAt: expiresAt.toISOString(),
     quota: { ... },
   };
   // ❌ Provider API key is NOT returned!
   ```

### **Client (portkey-secure-client.ts)**

**Key Changes:**
1. **Updated interface** to remove provider key:
   ```typescript
   export interface VirtualKeyResponse {
     success: boolean;
     portkeyApiKey?: string;  // Portkey API key
     virtualKey?: string;     // Virtual key slug (NOT provider key!)
     provider?: string;
     expiresAt?: string;
     quota?: { ... };
   }
   ```

2. **Cache both keys**:
   ```typescript
   this.portkeyApiKey = data.portkeyApiKey;
   this.virtualKey = data.virtualKey;
   // ❌ No provider key stored!
   ```

3. **Use virtual key in requests**:
   ```typescript
   const headers: Record<string, string> = {
     'Content-Type': 'application/json',
     'x-portkey-api-key': this.portkeyApiKey!,  // Portkey auth
     'x-portkey-virtual-key': virtualKey,        // Virtual key slug
   };
   // ❌ No Authorization header with provider key!
   ```

---

## 🛡️ **SECURITY BENEFITS**

### **1. Zero Client-Side Exposure**
- ✅ Provider API key **never sent to client**
- ✅ Virtual key slug is just a reference ID
- ✅ Even if extension is compromised, real key is safe

### **2. Server-Side Key Management**
- ✅ Virtual keys created server-side only
- ✅ Real keys stored in Portkey (encrypted)
- ✅ Communication is server-to-server (Supabase ↔ Portkey ↔ OpenAI)

### **3. Key Rotation & Revocation**
- ✅ Virtual keys can be revoked in Portkey dashboard
- ✅ Change provider API key without updating client
- ✅ Automatic expiration (configured per-key)

### **4. Usage Tracking & Limits**
- ✅ Portkey tracks usage per virtual key
- ✅ Can set budget/request limits per virtual key
- ✅ Quota enforcement before key issuance

### **5. Multi-Tenancy**
- ✅ Each user gets their own virtual key
- ✅ Keys are scoped to user + provider
- ✅ Easy to track and limit per-user usage

---

## 📊 **DATABASE SCHEMA**

The `virtual_keys` table stores virtual key references for caching and reuse:

```sql
CREATE TABLE virtual_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  portkey_key_id TEXT NOT NULL,        -- Portkey's internal key ID
  virtual_key TEXT NOT NULL,           -- The slug we use for requests
  provider TEXT NOT NULL,              -- 'openai', 'anthropic', etc.
  created_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  usage_limit INTEGER,
  is_active BOOLEAN DEFAULT true
);
```

**Benefits of caching**:
- Reduce Portkey API calls
- Faster key retrieval (no creation overhead)
- Better quota management

---

## 🔄 **KEY LIFECYCLE**

```
┌──────────────────────────────────────────────┐
│  1. User makes first request                 │
│     • No cached virtual key exists           │
└─────────────────┬────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────┐
│  2. Edge Function creates virtual key        │
│     • POST to Portkey API                    │
│     • Payload includes provider API key      │
│     • Portkey stores key, returns slug       │
└─────────────────┬────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────┐
│  3. Store virtual key in database            │
│     • Cache for 1 hour (default)             │
│     • Associate with user + provider         │
└─────────────────┬────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────┐
│  4. Return slug to client                    │
│     • Client caches in memory                │
│     • Client uses for subsequent requests    │
└─────────────────┬────────────────────────────┘
                  │
                  ▼
┌──────────────────────────────────────────────┐
│  5. User makes another request (< 1 hour)    │
│     • Client checks memory cache             │
│     • If expired, request new key            │
│     • Edge Function checks database cache    │
│     • Reuse existing virtual key if valid    │
└──────────────────────────────────────────────┘
```

---

## 🎯 **COMPARISON: v15/16 vs v17**

| Aspect | v15/16 (Insecure) | v17 (Secure) |
|--------|-------------------|--------------|
| **Provider Key Location** | ❌ Client-side | ✅ Server-side only |
| **Client Receives** | Both Portkey + Provider keys | Only Portkey + Virtual key slug |
| **Headers Sent** | `x-portkey-api-key`, `x-portkey-provider`, `Authorization` | `x-portkey-api-key`, `x-portkey-virtual-key` |
| **Security Risk** | ⚠️ High (real key exposed) | ✅ Low (only slug exposed) |
| **Key Rotation** | ❌ Requires client update | ✅ Server-side only |
| **Portkey Usage** | Gateway/proxy only | Full virtual key system |
| **Caching** | ❌ Not implemented | ✅ Database + memory cache |
| **Per-User Keys** | ❌ No | ✅ Yes |

---

## 🚀 **TESTING & DEPLOYMENT**

### **Test the New Flow:**

1. **Reload extension**:
   ```bash
   # Go to chrome://extensions
   # Click "Reload" on NuePrompt extension
   ```

2. **Trigger global prompt**:
   - Double-click on any website
   - Check console logs

3. **Expected logs**:
   ```
   🔑 Creating Portkey virtual key (v17 - Secure)
   ✅ Virtual key created, ID: vk-...
   ✅ Virtual key stored in database
   🔐 Using virtual key: user-abc-...
   🔐 Provider key is wrapped server-side (secure!)
   ✅ Enhanced prompt received
   ```

4. **Verify security**:
   - Open Chrome DevTools → Network tab
   - Check request to Portkey API
   - Verify NO `Authorization: Bearer sk-proj-...` header
   - Only `x-portkey-virtual-key` should be present

### **Edge Function Status:**

- **Version**: v17
- **Status**: Deployed ✅
- **Project**: viewbqiflcsrjltctnpa

---

## 📝 **REFERENCES**

1. **Portkey Config Object Docs**: https://portkey.ai/docs/api-reference/inference-api/config-object
2. **Portkey Virtual Keys**: Section on using `virtual_key` in config
3. **Our Implementation**:
   - Edge Function: `supabase/functions/get-temp-key/index.ts`
   - Client: `lib/services/portkey-secure-client.ts`
   - Database: `supabase/migrations/20250114_create_virtual_keys_table.sql`

---

## 🎉 **SUMMARY**

**v17 implements Portkey's virtual key system properly:**

✅ **Provider API keys never leave the server**  
✅ **Virtual keys wrap provider keys in Portkey**  
✅ **Client only receives safe slug references**  
✅ **Keys are cached for performance**  
✅ **Per-user key management**  
✅ **Easy rotation and revocation**  

**This is the correct, secure way to use Portkey!**

---

**Last Updated**: 2025-11-15  
**Version**: v17  
**Status**: ✅ **PRODUCTION READY & SECURE**

