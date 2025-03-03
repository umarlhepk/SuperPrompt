import { supabase } from '../supabase';

/**
 * Launch web auth flow for OAuth authentication
 * @param url The URL to launch the auth flow with
 * @param interactive Whether to show UI to the user
 * @returns Promise that resolves to the response URL
 */
export async function launchWebAuthFlow(url: string, interactive: boolean = true): Promise<string | null> {
  console.log(`Launching web auth flow (interactive: ${interactive})`);
  
  return new Promise((resolve, reject) => {
    chrome.identity.launchWebAuthFlow({ url, interactive }, (responseUrl) => {
      if (chrome.runtime.lastError) {
        console.error('Error launching web auth flow:', chrome.runtime.lastError);
        reject(new Error(chrome.runtime.lastError.message || 'Failed to launch web auth flow'));
        return;
      }
      
      if (!responseUrl) {
        console.log('No response URL returned from auth flow');
        resolve(null);
        return;
      }
      
      console.log('Successfully got response URL from auth flow');
      resolve(responseUrl);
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
    
    // Get the client ID from the manifest
    const manifest = chrome.runtime.getManifest();
    const clientId = manifest.oauth2?.client_id;
    
    if (!clientId) {
      console.error('Missing OAuth2 client ID in manifest');
      return { success: false, error: 'Missing OAuth2 client ID in manifest' };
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
    const responseUrl = await launchWebAuthFlow(authURL.toString(), true);
    
    if (!responseUrl) {
      return { success: false, error: 'No response URL returned from auth flow' };
    }
    
    // Extract the ID token from the response URL
    const url = new URL(responseUrl);
    const hashParams = new URLSearchParams(url.hash.substring(1));
    const idToken = hashParams.get('id_token');
    
    if (!idToken) {
      return { success: false, error: 'No ID token found in response URL' };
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