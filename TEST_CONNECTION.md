# Test Connection: Step-by-Step Guide

## Prerequisites

Before testing, ensure:
- Extension is built: `pnpm build`
- Extension is loaded in Chrome from `.output/chrome-mv3`
- You have access to Supabase project

---

## Test 1: Authentication Status

### In Extension Popup Console

1. Open extension popup
2. Right-click → "Inspect"
3. Go to Console tab
4. Run:

```javascript
// Check authentication
chrome.storage.local.get(['supabase-auth-token'], (result) => {
  const token = result['supabase-auth-token'];
  if (token && token.access_token) {
    console.log('✅ AUTHENTICATED');
    console.log('User:', token.user?.email);
    console.log('Expires:', new Date(token.expires_at * 1000));
  } else {
    console.log('❌ NOT AUTHENTICATED');
    console.log('Action: Sign in via popup');
  }
});
```

**Expected Result**: `✅ AUTHENTICATED` with user email

**If NOT authenticated**:
1. Close inspector
2. Click "Sign in with Google" in popup
3. Complete OAuth flow
4. Rerun test

---

## Test 2: Virtual Key Generation

### In Extension Popup Console

```javascript
// Test virtual key request
(async () => {
  try {
    const authData = await new Promise(resolve => {
      chrome.storage.local.get(['supabase-auth-token'], resolve);
    });
    
    const token = authData['supabase-auth-token'];
    if (!token) {
      console.error('❌ Not authenticated');
      return;
    }
    
    // Get Supabase URL from environment
    const supabaseUrl = 'YOUR_PROJECT_URL'; // Replace with actual URL
    
    const response = await fetch(
      `${supabaseUrl}/functions/v1/get-temp-key`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider: 'openai',
          expiresInHours: 1
        })
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ VIRTUAL KEY OBTAINED');
      console.log('Provider:', data.provider);
      console.log('Expires:', data.expiresAt);
      console.log('Quota:', data.quota);
    } else {
      const error = await response.text();
      console.error('❌ VIRTUAL KEY FAILED');
      console.error('Status:', response.status);
      console.error('Error:', error);
    }
  } catch (error) {
    console.error('❌ TEST FAILED:', error);
  }
})();
```

**Expected Result**: `✅ VIRTUAL KEY OBTAINED` with provider and expiry

**Common Issues**:
- 401: Not authenticated → Sign in
- 404: Edge Function not deployed → Deploy it
- Network error: Check Supabase URL

---

## Test 3: Content Script Loaded

### On Any Website (e.g., google.com)

1. Open website
2. Press F12 (open DevTools)
3. Go to Console tab
4. Run:

```javascript
// Check if content script loaded
console.log('Content script loaded:', 
  !!document.querySelector('.superprompt-trigger-container'));

// Check for global trigger
const trigger = document.querySelector('.superprompt-trigger-icon');
if (trigger) {
  console.log('✅ GLOBAL TRIGGER FOUND');
  console.log('Position:', trigger.getBoundingClientRect());
} else {
  console.log('❌ GLOBAL TRIGGER NOT FOUND');
  console.log('Check: Is site enabled in Integration tab?');
}
```

**Expected Result**: `✅ GLOBAL TRIGGER FOUND` with position

**If NOT found**:
- Check Integration tab in popup
- Enable current site
- Refresh page

---

## Test 4: Manual Refinement

### On Website Console

With text entered in any field on the page:

```javascript
// Test manual refinement
(async () => {
  try {
    console.log('🧪 Testing manual refinement...');
    
    // Import the service
    const module = await import(
      chrome.runtime.getURL('content-scripts/content-script.js')
    );
    
    // Get the function
    const { refineWithGlobalTrigger } = module;
    
    // Test refinement
    const result = await refineWithGlobalTrigger('write code to sort array');
    
    console.log('✅ REFINEMENT SUCCESSFUL');
    console.log('Original:', result.originalText);
    console.log('Refined:', result.refinedPrompt);
    console.log('Persona:', result.personaUsed);
    console.log('Time:', result.processingTime + 'ms');
    
  } catch (error) {
    console.error('❌ REFINEMENT FAILED:', error);
    console.error('Message:', error.message);
  }
})();
```

**Expected Result**: `✅ REFINEMENT SUCCESSFUL` with refined text

**Common Errors**:
- "Not authenticated": Sign in via popup
- "Virtual key failed": Check Edge Functions
- "Network error": Check connectivity

---

## Test 5: Full Flow (Double-Click)

### Manual Test

1. Navigate to any website (e.g., ChatGPT, Google Docs)
2. Enter text in a text field: "write code"
3. Double-click the floating SuperPrompt button
4. Watch console logs
5. Verify text is refined

**Expected Console Output**:

```
🚀 SuperPrompt Global Trigger - Prompt Engineering Ready
🔄 === STARTING PROMPT REFINEMENT PROCESS ===
🔍 Step 1: Detecting prompt text...
✅ Prompt text detected: "write code"
✨ Step 1.5: Applying shimmer animation...
🎭 Step 2: Refining prompt with AI...
🎭 === PERSONA-AWARE REFINEMENT (Secure Client) ===
📥 Input text: "write code"
🎭 Active template: Auto Detect
📝 Template prompt: How to write this prompt in a better way
🎯 Enhancement target: How to write this prompt in a better way
🔐 Using secure client with virtual keys...
🔑 Requesting new virtual key from Edge Function...
✅ Virtual key obtained: {...}
🚀 Making non-streaming request to Portkey...
✅ Request complete
📊 Reporting usage to Edge Function...
✅ Usage reported: {...}
✅ Received from secure client: "Write code to implement an array sorting algorithm..."
⏱️ Processing time: 1234ms
✅ Prompt refinement successful
🔧 Step 3: Inserting refined prompt...
✅ Refined prompt inserted successfully
🎯 Prompt refinement process completed successfully
```

**If it fails, note where it stops and check that section**

---

## Test 6: Usage Tracking

### In Extension Popup

1. Note current usage stats
2. Perform refinement (Test 5)
3. Refresh popup
4. Check stats increased

**Expected**: Token count should increase by ~150-300 tokens

---

## Troubleshooting Quick Reference

| Error | Solution |
|-------|----------|
| Not authenticated | Sign in via popup |
| Virtual key failed | Check Edge Functions deployed |
| Content script not found | Enable site in Integration tab |
| Trigger not visible | Refresh page after enabling |
| Network error | Check Supabase URL and connectivity |
| 401/403 error | Re-authenticate (sign out/in) |
| 404 error | Deploy Edge Functions |
| Timeout | Check network and Portkey API status |

---

## Success Criteria

All tests should pass:

- ✅ Test 1: Authenticated
- ✅ Test 2: Virtual key obtained
- ✅ Test 3: Global trigger found
- ✅ Test 4: Manual refinement works
- ✅ Test 5: Full flow completes
- ✅ Test 6: Usage tracked

**If all pass**: System working correctly! 🎉

**If any fail**: Follow troubleshooting for that specific test

