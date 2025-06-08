# Service Worker Fetch Issue Fix

## Problem

The Global Trigger integration with PortkeyAI was failing with the following error:

```
Global Trigger - Refinement failed: Error: Could not instantiate the Portkey client. You can either add a valid 'apiKey' parameter (from https://app.portkey.ai/api-keys) or check the 'baseURL' parameter in the Portkey client, for your AI Gateway's instance's URL. CAUSE: TypeError: Failed to execute 'fetch' on 'WorkerGlobalScope': Illegal invocation MESSAGE: undefined
```

## Root Cause

**Service Worker Context Limitations**: In Chrome Extension Manifest V3, the background script runs in a Service Worker context which has different fetch behavior and limitations compared to regular web pages or content scripts.

The PortkeyAI client was trying to make HTTP requests using `fetch()` from within the service worker context, which caused the "Illegal invocation" error due to how fetch is bound in service workers.

## Solution

**Move PortkeyAI Calls to Content Script Context**: Instead of making PortkeyAI calls from the background script (service worker), we moved them to the content script context where fetch works normally.

### Architecture Changes

#### Before (❌ Broken)
```
Global Trigger Click
    ↓
Content Script sends OPEN_PROMPT_REFINEMENT
    ↓
Content Script sends REFINE_PROMPT to Background Script
    ↓
Background Script uses PortkeyAI (❌ Service Worker fetch issue)
    ↓
Returns result to Content Script
```

#### After (✅ Fixed)
```
Global Trigger Click
    ↓
Content Script sends OPEN_PROMPT_REFINEMENT
    ↓
Content Script directly uses Global Trigger Service
    ↓
Global Trigger Service uses PortkeyAI (✅ Content Script context)
    ↓
Results processed locally in Content Script
```

## Implementation Details

### 1. Updated Content Script (`entrypoints/prompt-refinement.content.ts`)

**Before:**
```typescript
const handleRefinementRequest = async (prompt: string): Promise<string> => {
  // Send message to background script to get refinement
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: 'REFINE_PROMPT', prompt }, (response) => {
      // Handle response from background script
    });
  });
};
```

**After:**
```typescript
const handleRefinementRequest = async (prompt: string): Promise<string> => {
  // Use the Global Trigger Service directly in content script context
  const { refineWithGlobalTrigger } = await import('../lib/services/global-trigger-service');
  
  const result = await refineWithGlobalTrigger(prompt);
  return result.refinedPrompt;
};
```

### 2. Simplified Background Script (`entrypoints/background.ts`)

The background script now only provides basic fallback refinement and no longer attempts to use PortkeyAI:

```typescript
async function handleRefinePrompt(prompt: string, sendResponse: (response: any) => void) {
  // Since PortkeyAI doesn't work well in service worker context,
  // we provide a basic enhancement and recommend using the content script directly
  const basicRefinement = createBasicRefinement(prompt);
  
  sendResponse({ 
    success: true, 
    refinedPrompt: basicRefinement,
    note: 'Basic enhancement applied - for advanced AI refinement, use the global trigger icon directly'
  });
}
```

## Benefits of This Approach

1. **✅ Eliminates Service Worker Fetch Issues**: PortkeyAI runs in content script context where fetch works normally
2. **✅ Faster Performance**: Direct calls without background script message passing
3. **✅ Better Error Handling**: Can catch and handle PortkeyAI errors directly
4. **✅ Maintains Compatibility**: Background script still provides basic fallbacks
5. **✅ Cleaner Architecture**: Reduces unnecessary message passing

## Testing

### Verify the Fix
```bash
# Test in content script context (should work)
pnpm test:content-refinement

# Test basic background script functionality
pnpm test:global-trigger

# Test original PortkeyAI setup
pnpm test:portkey
```

### Manual Testing
1. Open extension on any website
2. Click in a text input field
3. Type some text (e.g., "create a React component")
4. Click the global trigger icon
5. Should see refined prompt appear without errors

## Alternative Solutions Considered

### 1. Fix Service Worker Fetch Context
- **Issue**: Complex workarounds needed for PortkeyAI client
- **Rejected**: Would require modifying third-party library behavior

### 2. Use Extension Background Offscreen API
- **Issue**: Requires additional permissions and complexity
- **Rejected**: Overkill for this use case

### 3. Proxy Through Content Script
- **Issue**: Adds unnecessary complexity and latency
- **Rejected**: Direct approach is simpler and faster

## Environment Variables

The content script context properly has access to build-time environment variables through `import.meta.env`:

```typescript
const portkeyApiKey = import.meta.env.VITE_PORTKEY_API_KEY || '';
const portkeyVirtualKey = import.meta.env.VITE_PORTKEY_VIRTUAL_KEY || 'gemini-f56a0f';
const portkeyProjectName = import.meta.env.VITE_PORTKEY_PROJECT_NAME || 'APG test';
```

## Future Considerations

- **Content Script Injection**: Ensure content scripts are properly injected on all target pages
- **Error Monitoring**: Add proper error reporting for PortkeyAI failures
- **Performance Monitoring**: Track refinement speed and success rates
- **Fallback Strategy**: Maintain robust fallbacks for offline or API failure scenarios

## Related Files

- `entrypoints/prompt-refinement.content.ts` - Updated to use direct service calls
- `entrypoints/background.ts` - Simplified to basic fallback only
- `lib/services/global-trigger-service.ts` - PortkeyAI integration service
- `scripts/test-content-script-refinement.ts` - Testing in content script context

This fix ensures the Global Trigger feature works reliably across all supported browsers and contexts. 