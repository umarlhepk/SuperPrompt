import { defineBackground } from 'wxt/sandbox';

export default defineBackground(() => {
  console.log('Background script running');

  // Listen for messages from content scripts or popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_AUTH_TOKEN') {
      chrome.storage.local.get(['clerkToken'], (result) => {
        sendResponse({ token: result.clerkToken || null });
      });
      return true; // Required for async response
    }
    
    if (message.type === 'SET_AUTH_TOKEN') {
      chrome.storage.local.set({ clerkToken: message.token }, () => {
        sendResponse({ success: true });
      });
      return true; // Required for async response
    }
    
    if (message.type === 'CLEAR_AUTH_TOKEN') {
      chrome.storage.local.remove('clerkToken', () => {
        sendResponse({ success: true });
      });
      return true; // Required for async response
    }

    // Forward API requests to the API handler
    if (message.type === 'API_REQUEST') {
      // Re-broadcast the message to be handled by the API handler
      chrome.runtime.sendMessage(message, (response) => {
        sendResponse(response);
      });
      return true; // Required for async response
    }
  });
});
