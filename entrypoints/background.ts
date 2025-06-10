import { defineBackground } from 'wxt/sandbox';
import { SyncService } from '../lib/background';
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
  console.log('Background script loaded');
  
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

  // Function to handle SuperPrompt optimization - REVOLUTIONARY UNIFIED SYSTEM
  async function handleSuperPromptOptimize(
    prompt: string, 
    options: any, 
    sendResponse: (response: any) => void
  ) {
    try {
      console.log('Background: Handling Unified Semantic Topology optimization for:', prompt);
      
      // Dynamic import of Unified SuperPrompt integration
      const { handleUnifiedOptimizationMessage } = await import('../lib/unified-superprompt-integration');
      
      // Create unified optimization message
      const requestId = `bg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const message = {
        type: 'SUPERPROMPT_TOPOLOGY_OPTIMIZE' as const,
        payload: {
          userInput: prompt,
          requestId,
          timestamp: Date.now(),
          contextInfo: options.contextInfo || {}
        }
      };
      
      const result = await handleUnifiedOptimizationMessage(message);
      
      if (result.payload.success) {
        console.log('Background: Unified SuperPrompt optimization successful');
        sendResponse({
          success: true,
          optimizedPrompt: result.payload.optimizedPrompt,
          metadata: {
            mathematicalAnalysis: result.payload.mathematicalAnalysis,
            domainAnalysis: result.payload.domainAnalysis,
            optimizationReasoning: result.payload.optimizationReasoning,
            processingTime: result.payload.processingTimeMs,
            systemType: 'SemanticTopologyEngine'
          }
        });
      } else {
        console.log('Background: Unified SuperPrompt optimization failed, using fallback');
        
        // Fallback to basic refinement
        const fallbackPrompt = createAdvancedFallback(prompt);
        sendResponse({
          success: false,
          optimizedPrompt: fallbackPrompt,
          error: result.payload.errorMessage || 'Unified SuperPrompt optimization failed',
          fallback: true
        });
      }
    } catch (error) {
      console.error('Background: Error in Unified SuperPrompt optimization:', error);
      
      // Final fallback to advanced enhancement
      const fallbackPrompt = createAdvancedFallback(prompt);
      sendResponse({
        success: false,
        optimizedPrompt: fallbackPrompt,
        error: error instanceof Error ? error.message : 'Unknown Unified SuperPrompt error',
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
  
  // Advanced fallback function - Enhanced with mathematical principles
  function createAdvancedFallback(prompt: string): string {
    if (!prompt || prompt.trim() === '') {
      return 'Please provide a clear description of what you want to accomplish, including any specific requirements or context.';
    }
    
    const trimmed = prompt.trim();
    let enhanced = trimmed;
    
    // Apply golden ratio structuring (61.8% main content, 38.2% enhancement)
    const originalLength = enhanced.length;
    const targetLength = Math.ceil(originalLength * 1.618); // Golden ratio expansion
    
    // Domain-specific enhancements
    if (/\b(code|function|script|program|app)\b/i.test(enhanced)) {
      enhanced += '\n\nRequirements:\n- Programming language: [specify]\n- Framework/library: [specify]\n- Performance requirements: [specify]\n- Testing approach: [specify]\n\nDeliverables:\n1. Complete implementation\n2. Code documentation\n3. Error handling\n4. Test cases';
    } else if (/\b(design|create|build|make)\b/i.test(enhanced)) {
      enhanced += '\n\nDesign Brief:\n- Style/aesthetic: [specify]\n- Target audience: [specify]\n- Brand guidelines: [specify]\n- Output format: [specify]\n\nSuccess Criteria:\n1. Visual impact\n2. User experience\n3. Brand alignment\n4. Technical specifications';
    } else if (/\b(business|strategy|marketing|grow)\b/i.test(enhanced)) {
      enhanced += '\n\nBusiness Context:\n- Industry: [specify]\n- Target market: [specify]\n- Current situation: [specify]\n- Budget: [specify]\n\nObjectives:\n1. Specific goals with metrics\n2. Timeline and milestones\n3. Success measurements\n4. Risk assessment';
    } else {
      // General enhancement with mathematical structuring
      enhanced += '\n\nContext & Requirements:\n- Specific goal: [define clearly]\n- Current situation: [describe]\n- Constraints: [list any]\n- Success criteria: [measurable outcomes]\n\nPlease provide:\n1. Detailed explanation\n2. Step-by-step approach\n3. Examples or references\n4. Quality assurance method';
    }
    
    // Ensure we reach optimal length using information theory
    while (enhanced.length < targetLength && enhanced.length < originalLength * 3) {
      if (!enhanced.includes('Please be specific')) {
        enhanced += '\n\nPlease be specific about your requirements and provide any relevant context.';
      } else {
        break;
      }
    }
    
    return enhanced;
  }
  
  // Basic refinement fallback function (kept for compatibility)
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
  
});
