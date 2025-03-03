import { supabase } from '../supabase';

/**
 * Get the Google auth token from Chrome identity
 */
export async function getAuthToken(interactive = false): Promise<string | null> {
  console.log(`Requesting auth token (interactive: ${interactive})`);
  
  return new Promise((resolve) => {
    chrome.identity.getAuthToken({ interactive }, (token) => {
      if (chrome.runtime.lastError) {
        console.error('Error getting auth token:', chrome.runtime.lastError);
        resolve(null);
        return;
      }
      
      if (!token) {
        console.log('No token available');
        resolve(null);
        return;
      }
      
      console.log('Successfully got auth token');
      resolve(token);
    });
  });
}

/**
 * Check if the user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
    
    const isAuth = !!data.session;
    console.log(`User is ${isAuth ? 'authenticated' : 'not authenticated'}`);
    return isAuth;
  } catch (error) {
    console.error('Error in isAuthenticated:', error);
    return false;
  }
}

/**
 * Sign in with Google
 */
export async function signInWithGoogle(): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('Starting Google sign in process');
    
    // Get auth token from Chrome identity
    const token = await getAuthToken(true);
    
    if (!token) {
      console.error('Failed to get auth token');
      return { success: false, error: 'Failed to get auth token from Google' };
    }
    
    console.log('Successfully got auth token, fetching user info');
    
    // Get user info from Google
    const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (!userInfoResponse.ok) {
      const errorText = await userInfoResponse.text();
      console.error('Failed to get user info:', errorText);
      return { success: false, error: `Failed to get user info: ${userInfoResponse.statusText}` };
    }
    
    const userInfo = await userInfoResponse.json();
    console.log('Got user info from Google:', userInfo.email);
    
    // Sign in with Supabase using ID token
    const nonce = Math.random().toString(36).substring(2, 10);
    console.log('Signing in with Supabase using ID token');
    
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token,
      nonce,
    });
    
    if (error) {
      console.error('Supabase sign in error:', error);
      return { success: false, error: error.message };
    }
    
    console.log('Successfully signed in with Supabase');
    return { success: true };
  } catch (error) {
    console.error('Error in signInWithGoogle:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error during authentication' 
    };
  }
}

/**
 * Sign out
 */
export async function signOut(): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('Signing out');
    
    // Sign out from Supabase
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('Error signing out from Supabase:', error);
      return { success: false, error: error.message };
    }
    
    // Clear any cached Google auth tokens
    chrome.identity.clearAllCachedAuthTokens(() => {
      console.log('Cleared all cached auth tokens');
    });
    
    console.log('Signed out successfully');
    return { success: true };
  } catch (error) {
    console.error('Error in signOut:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error signing out' 
    };
  }
}

/**
 * Add a listener for authentication state changes
 */
export function addAuthStateChangeListener(callback: (event: any, session: any) => void): void {
  supabase.auth.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event);
    callback(event, session);
  });
} 