import { defineContentScript } from 'wxt/sandbox';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    console.log('SuperPrompt content script loaded');
    
    let isEnabled = false;
    
    // Check if the current site is enabled
    chrome.runtime.sendMessage({ type: 'CHECK_PLATFORM_STATUS' }, (response) => {
      isEnabled = response.enabled;
      console.log('Current site is ' + (isEnabled ? 'enabled' : 'disabled') + ' for SuperPrompt');
      
      if (isEnabled) {
        initializeFeatures();
      }
    });
    
    // Listen for platform status updates
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'PLATFORM_STATUS_UPDATE') {
        isEnabled = message.enabled;
        console.log('Platform status updated: ' + (isEnabled ? 'enabled' : 'disabled'));
        
        if (isEnabled) {
          initializeFeatures();
        } else {
          disableFeatures();
        }
      }
    });
    
    // Initialize extension features
    function initializeFeatures() {
      // Removing the blue dot indicator as requested
      // No indicator will be shown now
      
      // Here you would initialize other features like text selection handlers, etc.
    }
    
    // Disable extension features
    function disableFeatures() {
      // No need to remove the indicator since it's not created anymore
      
      // Here you would disable other features
    }
  },
});
