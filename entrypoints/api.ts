// API handler for Clerk operations
import { defineUnlistedScript } from 'wxt/sandbox';
import { getUser, updateUser, getUsers, deleteUser } from '../lib/clerk-api';

export default defineUnlistedScript(() => {
  console.log('API handler running');

  // Handle API requests
  chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
    if (message.type === 'API_REQUEST') {
      try {
        let response;
        
        // User operations
        if (message.endpoint === 'getUser') {
          response = await getUser(message.userId);
        } else if (message.endpoint === 'updateUser') {
          response = await updateUser(message.userId, message.data);
        } else if (message.endpoint === 'getUsers') {
          response = await getUsers(message.limit, message.offset);
        } else if (message.endpoint === 'deleteUser') {
          response = await deleteUser(message.userId);
        } else {
          throw new Error(`Unknown endpoint: ${message.endpoint}`);
        }
        
        sendResponse({ success: true, data: response });
      } catch (error) {
        console.error('API error:', error);
        sendResponse({ 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
      
      return true; // Required for async response
    }
  });
}); 