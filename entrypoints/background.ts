import { defineBackground } from 'wxt/sandbox';
import { supabase } from '../lib/supabase';

export default defineBackground(() => {
  // Handle extension installation
  chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      console.log('Extension installed');
    } else if (details.reason === 'update') {
      console.log('Extension updated');
    }
  });

  // Listen for messages from content scripts or popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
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
    
    // Handle get auth token requests
    if (message.type === 'GET_AUTH_TOKEN') {
      handleGetAuthToken(sendResponse);
      return true; // Keep the message channel open for the async response
    }
  });

  // Handle Google sign in
  async function handleSignInWithGoogle(sendResponse: (response: any) => void) {
    try {
      console.log('Background: Starting Google sign in process');
      
      // Use chrome.identity.getAuthToken to get a Google OAuth token
      chrome.identity.getAuthToken({ interactive: true }, async (token) => {
        if (chrome.runtime.lastError) {
          console.error('Chrome identity error:', chrome.runtime.lastError);
          sendResponse({ 
            success: false, 
            error: chrome.runtime.lastError.message || 'Chrome identity error' 
          });
          return;
        }
        
        if (!token) {
          console.error('No token returned from chrome.identity.getAuthToken');
          sendResponse({ 
            success: false, 
            error: 'No token returned from Google authentication' 
          });
          return;
        }
        
        console.log('Background: Successfully obtained Google auth token');
        
        try {
          // Get user info from Google
          const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (!userInfoResponse.ok) {
            throw new Error(`Failed to get user info: ${userInfoResponse.statusText}`);
          }
          
          const userInfo = await userInfoResponse.json();
          console.log('Background: Got user info from Google');
          
          // Sign in with Supabase using OAuth
          const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: chrome.identity.getRedirectURL(),
              queryParams: {
                access_token: token
              }
            }
          });
          
          if (error) {
            console.error('Supabase sign in error:', error);
            sendResponse({ success: false, error: error.message });
            return;
          }
          
          console.log('Background: Successfully initiated OAuth flow with Supabase');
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
      const { data, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error getting session:', error);
        sendResponse({ success: false, error: error.message });
        return;
      }
      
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
      
      // Clear local storage
      chrome.storage.local.remove(['supabase.auth.token'], () => {
        console.log('Cleared auth token from storage');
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

  // Handle get auth token
  function handleGetAuthToken(sendResponse: (response: any) => void) {
    try {
      chrome.identity.getAuthToken({ interactive: false }, (token) => {
        if (chrome.runtime.lastError) {
          console.error('Chrome identity error:', chrome.runtime.lastError);
          sendResponse({ 
            success: false, 
            error: chrome.runtime.lastError.message || 'Chrome identity error',
            token: null
          });
          return;
        }
        
        sendResponse({ success: true, token });
      });
    } catch (error) {
      console.error('Error in handleGetAuthToken:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error getting auth token',
        token: null
      });
    }
  }
});
