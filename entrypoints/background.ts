import { defineBackground } from 'wxt/sandbox';
import { supabase, signInWithGoogle } from '../lib/supabase';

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
      const { data, error } = await signInWithGoogle();
      
      if (error) {
        console.error('Error signing in with Google:', error);
        sendResponse({ success: false, error: error.message });
        return;
      }
      
      sendResponse({ success: true, data });
    } catch (error) {
      console.error('Error in Google sign in:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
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
      
      sendResponse({ success: true, session: data.session });
    } catch (error) {
      console.error('Error in get session:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }
  
  // Handle sign out
  async function handleSignOut(sendResponse: (response: any) => void) {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Error signing out:', error);
        sendResponse({ success: false, error: error.message });
        return;
      }
      
      sendResponse({ success: true });
    } catch (error) {
      console.error('Error in sign out:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }
  
  // Handle get auth token
  async function handleGetAuthToken(sendResponse: (response: any) => void) {
    try {
      const { data } = await supabase.auth.getSession();
      
      if (!data.session) {
        sendResponse({ token: null });
        return;
      }
      
      sendResponse({ token: data.session.access_token });
    } catch (error) {
      console.error('Error getting auth token:', error);
      sendResponse({ 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }
});
