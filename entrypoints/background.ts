import { defineBackground } from 'wxt/sandbox';
import { SyncService } from '../lib/background';
import { supabase } from '../lib/supabase';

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
    
    // Handle web auth flow requests
    if (message.type === 'LAUNCH_WEB_AUTH_FLOW') {
      handleWebAuthFlow(message.options, sendResponse);
      return true; // Keep the message channel open for the async response
    }
  });

  // Handle Google sign in
  async function handleSignInWithGoogle(sendResponse: (response: any) => void) {
    try {
      console.log('Background: Starting Google sign in process');
      
      // Get the client ID from the manifest
      const manifest = chrome.runtime.getManifest();
      const clientId = manifest.oauth2?.client_id;
      
      if (!clientId) {
        console.error('Missing OAuth2 client ID in manifest');
        sendResponse({ 
          success: false, 
          error: 'Missing OAuth2 client ID in manifest' 
        });
        return;
      }
      
      // Generate a random nonce for security
      const nonce = Math.random().toString(36).substring(2, 10);
      console.log('Generated nonce for authentication');
      
      // Create the auth URL with the correct parameters to get an ID token
      const redirectURL = chrome.identity.getRedirectURL();
      console.log('Using redirect URL:', redirectURL);
      
      const authURL = new URL('https://accounts.google.com/o/oauth2/auth');
      authURL.searchParams.append('client_id', clientId);
      authURL.searchParams.append('response_type', 'id_token');
      authURL.searchParams.append('redirect_uri', redirectURL);
      authURL.searchParams.append('scope', 'openid email profile');
      authURL.searchParams.append('nonce', nonce);
      
      console.log('Launching web auth flow with URL:', authURL.toString());
      
      // Launch the web auth flow to get the ID token
      chrome.identity.launchWebAuthFlow({
        url: authURL.toString(),
        interactive: true
      }, async (responseUrl) => {
        if (chrome.runtime.lastError) {
          console.error('Web auth flow error:', chrome.runtime.lastError);
          sendResponse({ 
            success: false, 
            error: chrome.runtime.lastError.message || 'Failed to launch web auth flow' 
          });
          return;
        }
        
        if (!responseUrl) {
          console.error('No response URL returned from auth flow');
          sendResponse({ 
            success: false, 
            error: 'No response URL returned from auth flow' 
          });
          return;
        }
        
        try {
          // Extract the ID token from the response URL
          const url = new URL(responseUrl);
          const hashParams = new URLSearchParams(url.hash.substring(1));
          const idToken = hashParams.get('id_token');
          
          if (!idToken) {
            throw new Error('No ID token found in response URL');
          }
          
          console.log('Successfully extracted ID token from response URL');
          
          // Sign in with Supabase using the ID token
          const { data, error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
            nonce: nonce,
          });
          
          if (error) {
            console.error('Supabase sign in error:', error);
            sendResponse({ success: false, error: error.message });
            return;
          }
          
          console.log('Background: Successfully signed in with Supabase');
          sendResponse({ success: true, data });
        } catch (error) {
          console.error('Error in Google sign in process:', error);
          sendResponse({ 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error during authentication' 
          });
        }
      });
    } catch (error) {
      console.error('Unexpected error in handleSignInWithGoogle:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unexpected error during authentication' 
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
      console.log('Background: Signing out');
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Error signing out from Supabase:', error);
        sendResponse({ success: false, error: error.message });
        return;
      }
      
      // Clear any cached Google auth tokens
      chrome.identity.clearAllCachedAuthTokens(() => {
        console.log('Cleared all cached auth tokens');
      });
      
      console.log('Signed out successfully');
      sendResponse({ success: true });
    } catch (error) {
      console.error('Error in handleSignOut:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error signing out' 
      });
    }
  }

  // Handle web auth flow
  function handleWebAuthFlow(options: any, sendResponse: (response: any) => void) {
    try {
      console.log('Background: Launching web auth flow with URL:', options.url);
      
      chrome.identity.launchWebAuthFlow({
        url: options.url,
        interactive: options.interactive || false
      }, (responseUrl) => {
        if (chrome.runtime.lastError) {
          console.error('launchWebAuthFlow error:', chrome.runtime.lastError);
          sendResponse({ 
            success: false, 
            error: chrome.runtime.lastError.message || 'Failed to launch web auth flow' 
          });
          return;
        }
        
        if (!responseUrl) {
          console.error('No response URL returned from auth flow');
          sendResponse({ 
            success: false, 
            error: 'No response URL returned from auth flow' 
          });
          return;
        }
        
        console.log('Background: Got response URL from auth flow');
        sendResponse({ success: true, responseUrl });
      });
    } catch (error) {
      console.error('Error in handleWebAuthFlow:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error launching web auth flow' 
      });
    }
  }
});
