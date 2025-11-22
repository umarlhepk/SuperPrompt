# Diagnose Portkey 401 Error

## Quick Diagnosis Steps

### Step 1: Deploy the diagnostic function

```bash
cd /Users/mac/Desktop/SuperPrompt
supabase functions deploy diagnose-portkey
```

### Step 2: Run the diagnostic

```bash
curl -X POST \
  https://YOUR_PROJECT.supabase.co/functions/v1/diagnose-portkey \
  -H "apikey: YOUR_ANON_KEY" \
  -H "Content-Type: application/json"
```

### Step 3: Check the output

The diagnostic will tell you:
1. ✅ If Portkey API key is configured
2. ✅ If virtual key creation works
3. ✅ Which header format Portkey expects

## Most Likely Issues

### Issue #1: Virtual Key Format Changed
**Symptom:** Virtual key is created but API calls fail with 401

**Fix:** Portkey changed their API. Use BOTH headers:
```typescript
headers: {
  'x-portkey-api-key': MASTER_PORTKEY_KEY, // Server-side only!
  'x-portkey-virtual-key': virtualKeySlug,
}
```

**Problem:** Can't send master key to client.

**Solution:** Proxy all requests through Edge Function.

### Issue #2: Virtual Key Not Configured as Standalone
**Symptom:** Virtual key works on server but not from client

**Fix:** When creating virtual key, add:
```typescript
{
  name: 'user-key',
  key: providerApiKey,
  provider: 'openai',
  mode: 'standalone', // ← Add this
}
```

### Issue #3: Virtual Key Expired/Invalid
**Symptom:** Worked before, now 401

**Fix:** Clear cache and regenerate:
```typescript
// In portkey-secure-client.ts
portkeySecureClient.clearCache();
```

## The Real Fix (Based on Portkey's Latest API)

After running the diagnostic, you'll know which approach works. Then:

### If diagnostic says "Use master key + virtual key header":

**You MUST proxy through Edge Function** (can't expose master key to client).

Create new Edge Function: `supabase/functions/ai-completion/index.ts`

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

serve(async (req) => {
  // 1. Authenticate user
  // 2. Get/create virtual key
  // 3. Make Portkey request WITH MASTER KEY
  // 4. Return response to client
});
```

### If diagnostic says "Use virtual key slug as API key":

**Current approach is correct**, just need to fix the slug format.

Update `get-temp-key` to ensure slug is valid:
```typescript
const virtualKeySlug = createData.slug || createData.id;
if (!virtualKeySlug || !virtualKeySlug.startsWith('vk-')) {
  throw new Error('Invalid virtual key format');
}
```

## Next Steps

1. Run the diagnostic
2. Check the logs
3. Apply the appropriate fix based on results
4. Test with Global Trigger
5. Monitor for 401 errors

## Emergency Workaround

If you need to ship NOW and can't wait for diagnosis:

**Option A: Use OpenAI directly (temporary)**
```typescript
// In secure client, bypass Portkey temporarily
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  headers: {
    'Authorization': `Bearer ${OPENAI_KEY}`, // From Edge Function
  },
  // ...
});
```

**Option B: Proxy everything through Edge Function**
- Client calls Edge Function
- Edge Function calls Portkey with master key
- Higher latency but guaranteed to work





