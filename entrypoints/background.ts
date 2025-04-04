import { defineBackground } from 'wxt/sandbox';
import { SyncService } from '../lib/background';
import { supabase } from '../lib/supabase';
import { signInWithGoogle, signOut, debugAuth } from '../lib/auth/authUtils';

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

  // Handle Google sign in using the improved authUtils functions
  async function handleSignInWithGoogle(sendResponse: (response: any) => void) {
    try {
      console.log('Background: Starting Google sign in process using authUtils');
      
      // Use the improved authUtils signInWithGoogle function
      const result = await signInWithGoogle();
      
      console.log('Background: Sign in result:', result.success ? 'SUCCESS' : 'FAILURE', result.error || '');
      
      if (result.success && result.session) {
        console.log('Background: Successfully signed in and got session');
        
        // Store the session in Chrome storage for persistence
        chrome.storage.local.set({ 
          'supabase.auth.token': JSON.stringify({
            currentSession: result.session,
            expiresAt: Math.floor(Date.now() / 1000) + 3600,
          }) 
        }, () => {
          console.log('Background: Saved session to Chrome storage');
        });
      } else if (result.success) {
        console.log('Background: Sign in successful but no session returned, attempting to retrieve session');
        
        // If no session was returned but auth was successful, try to get the session
        try {
          const { data, error } = await supabase.auth.getSession();
          if (error) {
            console.error('Background: Error getting session after successful auth:', error);
          } else if (data.session) {
            console.log('Background: Retrieved session after successful auth');
            result.session = data.session;
            result.user = data.session.user;
            
            // Store the session in Chrome storage
            chrome.storage.local.set({ 
              'supabase.auth.token': JSON.stringify({
                currentSession: data.session,
                expiresAt: Math.floor(Date.now() / 1000) + 3600,
              }) 
            });
          }
        } catch (sessionError) {
          console.error('Background: Error retrieving session after auth:', sessionError);
        }
      }
      
      // Pass the result directly back to the caller
      sendResponse(result);
    } catch (error) {
      console.error('Background: Error initiating sign in:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error initiating sign in' 
      });
    }
  }

  // Handle get session
  async function handleGetSession(sendResponse: (response: any) => void) {
    try {
      console.log('Background: Getting session');
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error getting session:', error);
        sendResponse({ success: false, error: error.message });
        return;
      }
      
      console.log('Session data:', data.session ? 'Session exists' : 'No session');
      sendResponse({ success: true, data });
    } catch (error) {
      console.error('Error in handleGetSession:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error getting session' 
      });
    }
  }

  // Handle sign out
  async function handleSignOut(sendResponse: (response: any) => void) {
    try {
      console.log('Background: Signing out using authUtils');
      
      // Use the improved authUtils signOut function
      const result = await signOut();
      
      // Pass the result directly back to the caller
      sendResponse(result);
    } catch (error) {
      console.error('Background: Error in handleSignOut:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error signing out' 
      });
    }
  }
  
  // Handle auth debugging
  async function handleDebugAuth(sendResponse: (response: any) => void) {
    try {
      console.log('Background: Running auth diagnostics');
      
      // Use the authUtils debugAuth function
      const result = await debugAuth();
      
      // Log the diagnostics to the console
      console.log('Auth diagnostics:', result);
      
      // Pass the result back to the caller
      sendResponse(result);
    } catch (error) {
      console.error('Background: Error in handleDebugAuth:', error);
      sendResponse({ 
        success: false, 
        diagnostics: {},
        error: error instanceof Error ? error.message : 'Unknown error in auth diagnostics' 
      });
    }
  }

  // Function to handle prompt refinement
  async function handleRefinePrompt(prompt: string, sendResponse: (response: any) => void) {
    try {
      // In a production environment, this would call an AI service API
      // Here we'll implement more sophisticated prompt refinement logic
      
      if (!prompt || prompt.trim() === '') {
        // Default suggestion for empty prompts
        const refinedPrompt = 'Generate a detailed explanation with examples and code snippets.';
        sendResponse({ success: true, refinedPrompt });
        return;
      }
      
      const trimmedPrompt = prompt.trim();
      
      // More sophisticated refinement logic
      // The goal is to make the prompt more specific, actionable, and clear
      
      // Analyze the prompt to determine its type
      const isQuestion = trimmedPrompt.endsWith('?') || 
                          /^(what|how|why|when|where|who|can|could|would|should|is|are|will|do)/i.test(trimmedPrompt);
      
      const isCodeRequest = /code|function|script|implement|develop|create a|build a|write a/i.test(trimmedPrompt);
      
      const isExplanationRequest = /explain|describe|clarify|elaborate|detail|tell me about/i.test(trimmedPrompt);
      
      // Generate an improved prompt based on the type
      let refinedPrompt = '';
      
      if (isCodeRequest) {
        // Code generation improvements
        refinedPrompt = enhanceCodePrompt(trimmedPrompt);
      } else if (isExplanationRequest) {
        // Explanation improvements
        refinedPrompt = enhanceExplanationPrompt(trimmedPrompt);
      } else if (isQuestion) {
        // Question improvements
        refinedPrompt = enhanceQuestionPrompt(trimmedPrompt);
      } else {
        // General improvements
        refinedPrompt = enhanceGeneralPrompt(trimmedPrompt);
      }
      
      // Send the refined prompt back
      sendResponse({ success: true, refinedPrompt });
    } catch (error) {
      console.error('Error refining prompt:', error);
      sendResponse({ success: false, error: 'Failed to refine prompt' });
    }
  }
  
  // Helper functions for different prompt types
  function enhanceCodePrompt(prompt: string): string {
    let enhanced = prompt;
    
    // If it doesn't specify language, we won't add it as we don't know the user's preference
    
    // If it doesn't specify requirements, add some common ones
    if (!/(require|specification|constraint|must|should)/i.test(enhanced)) {
      enhanced += '. The code should be efficient, well-documented, and follow best practices.';
    }
    
    // If it doesn't ask for examples, add that
    if (!/(example|sample|demonstrate)/i.test(enhanced)) {
      enhanced += ' Include usage examples.';
    }
    
    // If it's a complex functionality, suggest breaking it down
    if (/(complex|advanced|sophisticated|multiple|several)/i.test(enhanced) && 
        !/(step by step|breakdown|break down)/i.test(enhanced)) {
      enhanced += ' Break down the implementation into step-by-step phases.';
    }
    
    return enhanced;
  }
  
  function enhanceExplanationPrompt(prompt: string): string {
    let enhanced = prompt;
    
    // Make it more detailed if not already specified
    if (!/(detailed|comprehensive|thorough|in depth|in-depth)/i.test(enhanced)) {
      enhanced += ' Provide a comprehensive and detailed explanation.';
    }
    
    // Add examples request if not present
    if (!/(example|instance|illustration|demonstrate)/i.test(enhanced)) {
      enhanced += ' Include practical examples to illustrate key points.';
    }
    
    // If technical topic, ask for diagrams/visuals description
    if (/(technical|technology|system|architecture|process|workflow)/i.test(enhanced) && 
        !/(diagram|visual|illustration|graph)/i.test(enhanced)) {
      enhanced += ' Describe any relevant diagrams or visual representations that would help understanding.';
    }
    
    return enhanced;
  }
  
  function enhanceQuestionPrompt(prompt: string): string {
    let enhanced = prompt;
    
    // Remove unnecessary politeness to make question more direct
    enhanced = enhanced.replace(/^(can you|could you|please|i would like to|i want to|i'd like to|i need to)/i, '');
    enhanced = enhanced.trim();
    
    // If it's a "what is" question, ask for examples
    if (/^what is|^what are/i.test(enhanced) && !/(example|instance|case)/i.test(enhanced)) {
      enhanced += ' Include examples.';
    }
    
    // For "how to" questions, ask for step-by-step
    if (/^how (to|do|can|would)/i.test(enhanced) && !/(step by step|procedure|process)/i.test(enhanced)) {
      enhanced += ' Provide a step-by-step approach.';
    }
    
    // For comparison questions, ask for a structured comparison
    if (/(vs|versus|compared to|difference between|similarities? between)/i.test(enhanced) && 
        !/(table|chart|structured comparison)/i.test(enhanced)) {
      enhanced += ' Present the comparison in a structured format highlighting key differences and similarities.';
    }
    
    return enhanced;
  }
  
  function enhanceGeneralPrompt(prompt: string): string {
    let enhanced = prompt;
    
    // For general prompts, make them more specific
    if (!/(specific|exactly|precisely)/i.test(enhanced)) {
      enhanced += ' Be specific and comprehensive in your response.';
    }
    
    // Add context request if applicable
    if (/(concept|idea|term|topic)/i.test(enhanced) && !/(context|background|history)/i.test(enhanced)) {
      enhanced += ' Provide relevant context and background information.';
    }
    
    // For creative prompts, enhance creativity aspects
    if (/(creative|imagine|story|narrative|design)/i.test(enhanced) && 
        !/(innovative|unique|original|unconventional)/i.test(enhanced)) {
      enhanced += ' Be innovative and original in your approach.';
    }
    
    return enhanced;
  }
});
