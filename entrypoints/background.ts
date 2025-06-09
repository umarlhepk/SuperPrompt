import { defineBackground } from 'wxt/sandbox';
import { SyncService } from '../lib/background';
import { initializeRevolutionarySuperPrompt, revolutionizePrompt, setupRevolutionaryGlobalTrigger } from '../lib/superprompt-integration';
// Remove Supabase imports and disable auth functionality temporarily
// import { supabase } from '../lib/supabase';
// import { signInWithGoogle, signOut, debugAuth } from '../lib/auth/authUtils';

// Helper function to check if a URL is from an enabled platform
async function isEnabledPlatform(url: string): Promise<boolean> {
  if (!url) return false;
  
  try {
    // Get platforms from storage
    const result = await chrome.storage.local.get('integrations-storage');
    if (!result || !result['integrations-storage']) {
      return false;
    }
    
    // Parse the stored state
    const state = JSON.parse(result['integrations-storage'] || '{}');
    if (!state || !state.state || !state.state.platforms) {
      return false;
    }
    
    // Get the hostname from the URL
    const hostname = new URL(url).hostname;
    
    // Check if any platform with this hostname is enabled
    return state.state.platforms.some((platform: any) => {
      if (!platform.enabled) return false;
      
      try {
        const platformHostname = new URL(platform.url).hostname;
        return hostname.includes(platformHostname) || platformHostname.includes(hostname);
      } catch (e) {
        return false;
      }
    });
  } catch (error) {
    console.error('Error checking if platform is enabled:', error);
    return false;
  }
}

// Function to update the extension icon based on site status
async function updateExtensionIcon(tabId: number, url: string) {
  try {
    if (!url || !url.startsWith('http')) return;
    
    const isEnabled = await isEnabledPlatform(url);
    
    // Set the icon based on whether the site is enabled
    await chrome.action.setIcon({
      tabId,
      path: {
        16: isEnabled ? 'icon/icon-enabled-16.png' : 'icon/16.png',
        32: isEnabled ? 'icon/icon-enabled-32.png' : 'icon/32.png',
        48: isEnabled ? 'icon/icon-enabled-48.png' : 'icon/48.png',
        128: isEnabled ? 'icon/icon-enabled-128.png' : 'icon/128.png'
      }
    });
  } catch (error) {
    console.error('Error updating extension icon:', error);
  }
}

export default defineBackground(() => {
  console.log('🚀 Revolutionary SuperPrompt background script starting...');
  
  // Initialize Revolutionary SuperPrompt Engine
  const initialized = initializeRevolutionarySuperPrompt(
    'your-portkey-api-key', // You'll need to replace this
    'https://api.portkey.ai/v1'
  );
  
  if (initialized) {
    console.log('✅ Revolutionary SuperPrompt Engine ready for >100% effectiveness');
  } else {
    console.log('⚠️ Revolutionary SuperPrompt initialization failed, using fallback');
  }
  
  // Set up revolutionary global trigger system
  const revolutionaryTrigger = setupRevolutionaryGlobalTrigger();

  // Initialize services
  const syncService = new SyncService();
  syncService.init();
  
  // Listen for installation
  chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      console.log('Extension installed');
      
      // Open the welcome page
      chrome.tabs.create({
        url: chrome.runtime.getURL('entrypoints/popup/index.html')
      });
    } else if (details.reason === 'update') {
      console.log('Extension updated');
    }
  });

  // Listen for tab updates to check if we're on an enabled platform
  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
      await updateExtensionIcon(tabId, tab.url);
      
      // Let the content script know if this platform is enabled
      try {
        await chrome.tabs.sendMessage(tabId, { 
          type: 'PLATFORM_STATUS_UPDATE',
          enabled: await isEnabledPlatform(tab.url)
        });
      } catch (error) {
        // Content script may not be loaded yet, which is fine
      }
    }
  });

  // Listen for tab activation to update icon
  chrome.tabs.onActivated.addListener(async (activeInfo) => {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab?.url) {
      await updateExtensionIcon(activeInfo.tabId, tab.url);
    }
  });

  // Listen for messages from content scripts and popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // Handle different message types
    if (message.type === 'CHECK_PLATFORM_STATUS') {
      const tab = sender.tab;
      if (tab && tab.url) {
        // Check if platform is enabled
        isEnabledPlatform(tab.url)
          .then(enabled => {
            console.log(`Platform status check for ${tab.url}: ${enabled ? 'enabled' : 'disabled'}`);
            sendResponse({ enabled });
          })
          .catch(error => {
            console.error('Error checking platform status:', error);
            sendResponse({ enabled: false });
          });
        return true; // Indicates we'll respond asynchronously
      } else {
        sendResponse({ enabled: false });
      }
      return true; // Keep the message channel open for async response
    }
    
    // Handle OPEN_PROMPT_REFINEMENT message
    if (message.type === 'OPEN_PROMPT_REFINEMENT') {
      // Forward the message to the active tab's content script
      chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        if (tabs.length > 0 && tabs[0]?.id) {
          try {
            // First, try to inject the content script if not already present
            // This ensures our refinement UI will work even if the content script wasn't already loaded
            try {
              await chrome.scripting.executeScript({
                target: { tabId: tabs[0].id },
                files: ['entrypoints/prompt-refinement.content.js']
              });
              console.log('Injected prompt-refinement content script');
            } catch (err) {
              // Script might already be injected, which is fine
              console.log('Content script might already be injected:', err);
            }
            
            // Now send the message to open the refinement UI
            chrome.tabs.sendMessage(tabs[0].id, {
              type: 'OPEN_PROMPT_REFINEMENT',
              initialText: message.initialText || ''
            }, (response) => {
              if (chrome.runtime.lastError) {
                console.error('Error opening prompt refinement:', chrome.runtime.lastError);
              } else {
                console.log('Prompt refinement opened successfully:', response);
              }
            });
          } catch (error) {
            console.error('Error handling OPEN_PROMPT_REFINEMENT:', error);
          }
        }
      });
      sendResponse({ success: true });
      return true;
    }
    
    // Handle REFINE_PROMPT message
    if (message.type === 'REFINE_PROMPT') {
      handleRefinePrompt(message.prompt, sendResponse);
      return true; // Keep the message channel open for async response
    }
    
    // Handle SUPERPROMPT_OPTIMIZE message - NEW SuperPrompt Engine
    if (message.type === 'SUPERPROMPT_OPTIMIZE') {
      handleSuperPromptOptimize(message.prompt, message.options || {}, sendResponse);
      return true; // Keep the message channel open for async response
    }
    
    // Handle SUBMIT_PROMPT message
    if (message.type === 'SUBMIT_PROMPT') {
      console.log('Final prompt submitted:', message.prompt);
      // Here you would typically send the prompt to your AI service
      // or store it for later use
      sendResponse({ success: true });
      return true;
    }
    
    // Get current tab's URL
    else if (message.type === 'GET_CURRENT_TAB_INFO') {
      handleGetCurrentTabInfo(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle authentication requests
    else if (message.type === 'SIGN_IN_WITH_GOOGLE') {
      handleSignInWithGoogle(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle get session requests
    else if (message.type === 'GET_SESSION') {
      handleGetSession(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle sign out requests
    else if (message.type === 'SIGN_OUT') {
      handleSignOut(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle auth debugging requests
    else if (message.type === 'DEBUG_AUTH') {
      handleDebugAuth(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle revolutionary optimization requests
    if (message.type === 'REVOLUTIONARY_SUPERPROMPT_OPTIMIZE') {
      console.log('🎯 Revolutionary optimization request received:', message.input);
      
      revolutionaryTrigger.handleRevolutionaryOptimization({
        input: message.input,
        tabId: sender.tab?.id || 0
      }).then(result => {
        console.log('🚀 Revolutionary result:', {
          effectiveness: `${result.effectivenessScore}%`,
          transformations: result.transformations.length,
          addedValue: result.addedValue.length,
          success: result.success
        });
        
        sendResponse(result);
      }).catch(error => {
        console.error('❌ Revolutionary optimization error:', error);
        sendResponse({
          success: false,
          originalInput: message.input,
          revolutionaryPrompt: message.input,
          effectivenessScore: 0,
          transformations: [],
          addedValue: [],
          processingTime: 0,
          error: error.message
        });
      });
      
      return true; // Keep channel open for async response
    }
    
    return false;
  });
  
  // Handle platform status check
  async function handleCheckPlatformStatus(url: string, sendResponse: (response: any) => void) {
    try {
      const enabled = await isEnabledPlatform(url);
      sendResponse({ enabled });
    } catch (error) {
      console.error('Error checking platform status:', error);
      sendResponse({ enabled: false, error: 'Error checking platform status' });
    }
  }
  
  // Handle getting current tab info
  async function handleGetCurrentTabInfo(sendResponse: (response: any) => void) {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length > 0) {
        const tab = tabs[0];
        sendResponse({ 
          success: true, 
          tab: {
            id: tab.id,
            url: tab.url,
            title: tab.title,
            favIconUrl: tab.favIconUrl
          } 
        });
      } else {
        sendResponse({ success: false, error: 'No active tab found' });
      }
    } catch (error) {
      console.error('Error getting current tab:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error getting tab info' 
      });
    }
  }

  // Replace the auth-related handler functions with mock implementations
  async function handleSignInWithGoogle(sendResponse: (response: any) => void) {
    console.log('Supabase auth is temporarily disabled');
    sendResponse({ 
      success: false,
      error: 'Authentication is disabled until Supabase is properly configured' 
    });
  }

  async function handleGetSession(sendResponse: (response: any) => void) {
    console.log('Supabase session retrieval is temporarily disabled');
    sendResponse({ 
      success: true,
      session: null 
    });
  }

  async function handleSignOut(sendResponse: (response: any) => void) {
    console.log('Supabase sign out is temporarily disabled');
    sendResponse({ success: true });
  }

  async function handleDebugAuth(sendResponse: (response: any) => void) {
    console.log('Supabase auth debugging is temporarily disabled');
    sendResponse({ 
      success: true,
      authStatus: {
        isAuthenticated: false,
        message: 'Authentication is disabled until Supabase is properly configured'
      }
    });
  }

  // Function to handle SuperPrompt optimization
  async function handleSuperPromptOptimize(
    prompt: string, 
    options: any, 
    sendResponse: (response: any) => void
  ) {
    try {
      console.log('Background: Handling SuperPrompt optimization for:', prompt);
      
      // Dynamic import of SuperPrompt integration to avoid service worker issues
      const { optimizeWithSuperPrompt } = await import('../lib/superprompt-integration-simple');
      
      const result = await optimizeWithSuperPrompt(prompt, options);
      
      if (result.success) {
        console.log('Background: SuperPrompt optimization successful');
        sendResponse({
          success: true,
          optimizedPrompt: result.optimizedPrompt,
          metadata: result.metadata,
          processingTime: result.metadata?.processingTime
        });
      } else {
        console.log('Background: SuperPrompt optimization failed, using fallback');
        
        // Fallback to basic refinement
        const fallbackPrompt = createBasicRefinement(prompt);
        sendResponse({
          success: false,
          optimizedPrompt: fallbackPrompt,
          error: result.error || 'SuperPrompt optimization failed',
          fallback: true
        });
      }
    } catch (error) {
      console.error('Background: Error in SuperPrompt optimization:', error);
      
      // Final fallback to basic enhancement
      const fallbackPrompt = createBasicRefinement(prompt);
      sendResponse({
        success: false,
        optimizedPrompt: fallbackPrompt,
        error: error instanceof Error ? error.message : 'Unknown SuperPrompt error',
        fallback: true
      });
    }
  }

  // Function to handle prompt refinement - basic fallback for background script context
  async function handleRefinePrompt(prompt: string, sendResponse: (response: any) => void) {
    try {
      console.log('Background: Handling prompt refinement fallback for:', prompt);
      
      // Since PortkeyAI doesn't work well in service worker context,
      // we'll provide a basic enhancement and recommend using the content script directly
      const basicRefinement = createBasicRefinement(prompt);
      
      sendResponse({ 
        success: true, 
        refinedPrompt: basicRefinement,
        note: 'Basic enhancement applied - for advanced AI refinement, use the global trigger icon directly'
      });
    } catch (error) {
      console.error('Background: Error in prompt refinement:', error);
      
      // Fallback to minimal enhancement
      const fallbackRefinement = prompt.trim() || 'Please provide a clear description of what you want to accomplish.';
      sendResponse({ 
        success: true, 
        refinedPrompt: fallbackRefinement,
        error: 'Minimal enhancement applied due to service limitations'
      });
    }
  }
  
  // Basic refinement fallback function
  function createBasicRefinement(prompt: string): string {
    if (!prompt || prompt.trim() === '') {
      return 'Please provide a clear description of what you want to accomplish, including any specific requirements or context.';
    }
    
    const trimmed = prompt.trim();
    let enhanced = trimmed;
    
    // Add basic enhancements
    if (enhanced.length < 30) {
      enhanced += '. Please provide detailed explanations with examples.';
    }
    
    if (/\b(code|function|script)\b/i.test(enhanced) && !enhanced.includes('comment')) {
      enhanced += ' Include code comments and documentation.';
    }
    
    if (enhanced.endsWith('?') && !enhanced.includes('example')) {
      enhanced = enhanced.slice(0, -1) + ', with relevant examples?';
    }
    
    return enhanced;
  }
  
  // Global keyboard shortcut for revolutionary optimization
  chrome.commands.onCommand.addListener(async (command) => {
    if (command === 'revolutionary-optimize') {
      console.log('⚡ Revolutionary global trigger activated');
      
      try {
        // Get active tab
        const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (activeTab?.id) {
          // Inject content script to get selected text or input
          const results = await chrome.scripting.executeScript({
            target: { tabId: activeTab.id },
            func: () => {
              // Get selected text or focused input
              const selection = window.getSelection()?.toString();
              if (selection) return selection;
              
              const activeElement = document.activeElement;
              if (activeElement && (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement)) {
                return activeElement.value;
              }
              
              return null;
            }
          });
          
          const userInput = results[0]?.result;
          
          if (userInput) {
            console.log('🎯 Revolutionary optimization triggered for:', userInput);
            
            const result = await revolutionizePrompt(userInput);
            
            if (result.success) {
              // Inject the revolutionary result back
              await chrome.scripting.executeScript({
                target: { tabId: activeTab.id },
                func: (revolutionaryPrompt: string) => {
                  const activeElement = document.activeElement;
                  if (activeElement && (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement)) {
                    activeElement.value = revolutionaryPrompt;
                    activeElement.dispatchEvent(new Event('input', { bubbles: true }));
                  }
                },
                args: [result.revolutionaryPrompt]
              });
              
              console.log(`🚀 Revolutionary optimization complete! Effectiveness: ${result.effectivenessScore}%`);
            }
          }
        }
      } catch (error) {
        console.error('❌ Revolutionary global trigger error:', error);
      }
    }
  });

  console.log('🎉 Revolutionary SuperPrompt background script ready!');
});
