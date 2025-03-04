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
      // Add a small indicator to show the extension is active on this site
      const indicator = document.createElement('div');
      indicator.id = 'superprompt-indicator';
      indicator.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background-color: #3b82f6;
        z-index: 9999;
        opacity: 0.7;
        box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
      `;
      document.body.appendChild(indicator);
      
      // Here you would initialize other features like text selection handlers, etc.
    }
    
    // Disable extension features
    function disableFeatures() {
      // Remove the indicator
      const indicator = document.getElementById('superprompt-indicator');
      if (indicator) {
        indicator.remove();
      }
      
      // Here you would disable other features
    }
  },
});
