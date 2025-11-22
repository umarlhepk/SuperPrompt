# Portkey 401 Error - Root Cause & Fix

## Problem Analysis

The Portkey 401 "Invalid API Key" error occurs because of a fundamental misunderstanding of how Portkey's Virtual Keys work.

### How Portkey Virtual Keys Actually Work:

1. **Server creates a virtual key** using the MASTER Portkey API key
2. **Server wraps a provider key** (OpenAI, Anthropic, etc.) inside the virtual key
3. **Portkey returns a virtual key object** with:
   - `id`: Internal Portkey ID
   - `slug`: The virtual key identifier (e.g., `vk-abc123...`)
4. **Client uses the virtual key** in API requests

### The Critical Mistake:

We're sending the virtual key slug as `x-portkey-api-key`, but **Portkey expects BOTH**:
- `x-portkey-api-key`: The MASTER Portkey API key (server-side only)
- `x-portkey-virtual-key`: The virtual key slug

**BUT** - we can't send the master API key to the client (security risk).

## The Real Solution

Portkey's virtual keys have TWO modes:

### Mode 1: Server-Side (Current - BROKEN)
```
Client → x-portkey-api-key: MASTER_KEY
Client → x-portkey-virtual-key: vk-slug
```
**Problem:** Can't send MASTER_KEY to client

### Mode 2: Standalone Virtual Keys (CORRECT)
```
Client → x-portkey-api-key: vk-slug (the slug IS the API key)
```
**Solution:** Configure virtual keys to work standalone

## Root Cause

When creating the virtual key in the Edge Function, we're not configuring it correctly. Portkey needs to know that this virtual key should work **standalone** (without requiring the master API key).

## The Fix

### Option A: Use Portkey's Standalone Virtual Key Mode

Update the virtual key creation to use standalone mode:

```typescript
// In get-temp-key Edge Function
const createKeyResponse = await fetch('https://api.portkey.ai/v1/virtual-keys', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-portkey-api-key': portkeyApiKey, // Master key (server-side only)
  },
  body: JSON.stringify({
    name: `user-${user.id.slice(0, 8)}-${Date.now()}`,
    key: providerApiKey, // Wrap the provider's API key
    provider: provider,
    // CRITICAL: Add these fields for standalone mode
    mode: 'standalone', // Allow VK to work without master key
    usage_limits: {
      max_requests: 100, // Per VK limit
      max_tokens: 50000, // Per VK limit
    },
  }),
});
```

### Option B: Proxy All Requests Through Edge Function

Instead of client → Portkey directly:
```
Client → Edge Function → Portkey (with master key)
```

**Pros:** More secure, easier rate limiting
**Cons:** Higher latency, more Edge Function costs

## Recommended Fix: Option A + Validation

1. **Update virtual key creation** to use standalone mode
2. **Add validation** that the slug is correct format
3. **Add retry logic** with exponential backoff
4. **Log detailed errors** (server-side only)

## Implementation

See the code changes in:
- `supabase/functions/get-temp-key/index.ts` (virtual key creation)
- `lib/services/portkey-secure-client.ts` (client usage)





