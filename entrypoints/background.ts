import { defineBackground } from 'wxt/sandbox';
import { SyncService } from '../lib/background';
import { supabase } from '../lib/supabase';
import { signInWithGoogle, signOut, debugAuth } from '../lib/auth/authUtils';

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

  // Listen for messages from content scripts or popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Background received message:', message.type);
    
    // Handle authentication requests
    if (message.type === 'SIGN_IN_WITH_GOOGLE') {
      handleSignInWithGoogle(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle get session requests
    if (message.type === 'GET_SESSION') {
      handleGetSession(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle sign out requests
    if (message.type === 'SIGN_OUT') {
      handleSignOut(sendResponse);
      return true; // Keep the message channel open for the async response
    }
    
    // Handle auth debugging requests
    if (message.type === 'DEBUG_AUTH') {
      handleDebugAuth(sendResponse);
      return true; // Keep the message channel open for the async response
    }
  });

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
});
