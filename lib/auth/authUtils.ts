import { supabase } from '../supabase';

// Authentication flow tracing
const authSteps: {timestamp: string; step: string; details?: any}[] = [];

/**
 * Enable to trace detailed authentication flow
 */
const TRACE_ENABLED = true;

/**
 * Trace a step in the authentication flow
 */
function traceStep(step: string, details?: any) {
  if (!TRACE_ENABLED) return;
  
  const timestamp = new Date().toISOString();
  console.log(`[AUTH TRACE] ${timestamp} - ${step}`, details || '');
  authSteps.push({timestamp, step, details});
}

/**
 * Get the authentication flow trace
 */
export function getAuthTrace() {
  return authSteps;
}

/**
 * Debug authentication configuration
 * Call this function to log debugging information about the Chrome identity configuration
 */
export async function debugAuth(): Promise<{ success: boolean; diagnostics: Record<string, any>; error?: string }> {
  console.log('Running auth diagnostics...');
  const diagnostics: Record<string, any> = {};
  
  // Add auth trace to diagnostics
  diagnostics.authTrace = getAuthTrace();
  
  try {
    // Check if running in a Chrome extension context
    if (typeof chrome === 'undefined' || !chrome.runtime) {
      return {
        success: false,
        diagnostics: { context: 'Not running in a Chrome extension context' },
        error: 'Not running in a Chrome extension context'
      };
    }
    
    // Check manifest
    const manifest = chrome.runtime.getManifest();
    diagnostics.manifest = {
      permissions: manifest.permissions || [],
      oauth2: manifest.oauth2 ? {
        client_id: manifest.oauth2.client_id,
        scopes: manifest.oauth2.scopes,
      } : null,
      version: manifest.version,
    };
    
    // Check if identity API is available
    diagnostics.identity = {
      available: !!chrome.identity,
    };
    
    if (!chrome.identity) {
      return {
        success: false,
        diagnostics,
        error: 'Chrome identity API not available'
      };
    }
    
    // Check if we have the required permissions
    if (!manifest.permissions?.includes('identity')) {
      diagnostics.permissions = { 
        hasIdentity: false,
        error: 'Missing "identity" permission in manifest'
      };
      
      return {
        success: false,
        diagnostics,
        error: 'Missing "identity" permission in manifest'
      };
    }
    
    if (!manifest.permissions?.includes('identity.email')) {
      diagnostics.permissions = {
        ...diagnostics.permissions,
        hasIdentityEmail: false,
        warning: 'Missing "identity.email" permission in manifest (may be required for some use cases)'
      };
    } else {
      diagnostics.permissions = {
        ...diagnostics.permissions,
        hasIdentityEmail: true,
      };
    }
    
    // Check if we have a client ID
    if (!manifest.oauth2?.client_id) {
      diagnostics.oauth2 = {
        error: 'Missing OAuth2 client_id in manifest'
      };
      
      return {
        success: false,
        diagnostics,
        error: 'Missing OAuth2 client_id in manifest'
      };
    }
    
    // Try to check if token works (non-interactive)
    try {
      const tokenPromise = new Promise<string|null>((resolve) => {
        chrome.identity.getAuthToken({ interactive: false }, (token) => {
          if (chrome.runtime.lastError) {
            diagnostics.token = {
              error: chrome.runtime.lastError.message || 'Unknown error',
              available: false
            };
            resolve(null);
            return;
          }
          
          diagnostics.token = {
            available: !!token,
            partial: token ? token.substring(0, 5) + '...' : null
          };
          
          resolve(token || null);
        });
      });
      
      const token = await tokenPromise;
      
      // If we got a token, check if it works with Google
      if (token) {
        try {
          const userInfoResponse = await fetch(
            'https://www.googleapis.com/oauth2/v3/userinfo',
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          
          if (userInfoResponse.ok) {
            const userData = await userInfoResponse.json();
            diagnostics.googleApi = {
              success: true,
              email: userData.email,
            };
          } else {
            const errorText = await userInfoResponse.text();
            diagnostics.googleApi = {
              success: false,
              statusCode: userInfoResponse.status,
              error: errorText
            };
          }
        } catch (error) {
          diagnostics.googleApi = {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          };
        }
      }
      
      // Check Supabase session
      const { data, error } = await supabase.auth.getSession();
      diagnostics.supabase = {
        hasSession: !!data.session,
        error: error?.message
      };
      
      return {
        success: true,
        diagnostics
      };
    } catch (error) {
      return {
        success: false,
        diagnostics,
        error: error instanceof Error ? error.message : 'Unknown error in auth diagnostics'
      };
    }
  } catch (error) {
    return {
      success: false,
      diagnostics,
      error: error instanceof Error ? error.message : 'Unknown error in auth diagnostics'
    };
  }
}

/**
 * Get Google OAuth token using chrome.identity.getAuthToken
 * @param interactive Whether to show UI to the user
 * @returns Promise that resolves to the OAuth token
 */
export function getGoogleAuthToken(interactive: boolean = true): Promise<string> {
  console.log(`Getting Google auth token (interactive: ${interactive})`);
  
  return new Promise((resolve, reject) => {
    try {
      // Check if the identity API is available
      if (!chrome.identity) {
        console.error('Chrome identity API not available');
        reject(new Error('Chrome identity API not available - are you running in the correct context?'));
        return;
      }
      
      // Log that we're making the token request
      console.log('Calling chrome.identity.getAuthToken with interactive:', interactive);
      
      // Request the token
      chrome.identity.getAuthToken({ interactive }, (token) => {
        // Handle any chrome runtime errors
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message || 'Unknown error';
          console.error('Error getting auth token:', errorMsg);
          
          // Log additional debugging info
          if (errorMsg.includes('OAuth2')) {
            console.error('This may be an OAuth configuration issue. Check your manifest and Google Cloud Console settings.');
          } else if (errorMsg.includes('permission')) {
            console.error('This may be a permissions issue. Check your manifest permissions.');
          }
          
          reject(new Error(errorMsg));
          return;
        }
        
        // Validate the token
        if (!token) {
          console.error('No token returned from auth token request');
          reject(new Error('Failed to get auth token - no token returned'));
          return;
        }
        
        console.log('Successfully got auth token');
        resolve(token);
      });
    } catch (error) {
      console.error('Unexpected error in getGoogleAuthToken:', error);
      reject(error instanceof Error ? error : new Error('Unknown error in getGoogleAuthToken'));
    }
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
 * Sign in with Google using chrome.identity.getAuthToken
 */
export async function signInWithGoogle(): Promise<{ success: boolean; error?: string; session?: any; user?: any }> {
  try {
    traceStep('Starting Google sign in process');
    
    // Get a Google OAuth token
    traceStep('Requesting Google OAuth token with getAuthToken');
    const token = await getGoogleAuthToken(true);
    traceStep('Received Google OAuth token', { tokenLength: token.length });
    
    // Get user info from Google
    traceStep('Fetching user info from Google');
    const userInfoResponse = await fetch(
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    if (!userInfoResponse.ok) {
      const errorText = await userInfoResponse.text();
      traceStep('Failed to get user info from Google', { status: userInfoResponse.status, error: errorText });
      throw new Error(`Failed to get user info from Google: ${userInfoResponse.status} ${errorText}`);
    }
    
    const userData = await userInfoResponse.json();
    traceStep('Got user info from Google', { email: userData.email });
    
    // MODIFIED APPROACH: Instead of using OAuth flow, use email + password with magic link
    // This approach avoids redirect issues in Chrome extensions
    traceStep('Starting Supabase signInWithIdToken flow');
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token,
      nonce: Math.random().toString(36).substring(2, 10),
    });
    
    if (error) {
      traceStep('Supabase signInWithIdToken error', { error: error.message });
      
      // Try alternative approach if ID token sign-in fails
      traceStep('Trying alternative approach with custom ID token payload');
      const base64Token = btoa(JSON.stringify({
        sub: userData.sub || userData.id,
        email: userData.email,
        name: userData.name,
        picture: userData.picture,
        email_verified: userData.email_verified,
      }));
      
      const { data: data2, error: error2 } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: base64Token,
        nonce: Math.random().toString(36).substring(2, 10),
      });
      
      if (error2) {
        traceStep('Alternative approach failed', { error: error2.message });
        
        // Last resort: direct sign-in with credentials
        traceStep('Trying final approach: direct authentication with user info');
        const { data: data3, error: error3 } = await supabase.auth.signInWithPassword({
          email: userData.email,
          password: token.substring(0, 20), // Use part of the token as a temporary password
        });
        
        if (error3 && error3.message.includes('Invalid login credentials')) {
          // User doesn't exist, try to create the account
          traceStep('User not found, trying to create account');
          
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: userData.email,
            password: token.substring(0, 20),
            options: {
              data: {
                name: userData.name,
                avatar_url: userData.picture,
                provider: 'google',
              }
            }
          });
          
          if (signUpError) {
            traceStep('Failed to create user account', { error: signUpError.message });
            return { success: false, error: signUpError.message };
          }
          
          traceStep('Successfully created user account and signed in', { 
            session: !!signUpData.session,
            user: !!signUpData.user
          });
          
          return { 
            success: true, 
            session: signUpData.session,
            user: signUpData.user
          };
        }
        
        if (error3) {
          traceStep('Final approach failed', { error: error3.message });
          return { success: false, error: error3.message };
        }
        
        traceStep('Final approach successful', { 
          session: !!data3.session,
          user: !!data3.user
        });
        
        return { 
          success: true, 
          session: data3.session,
          user: data3.user
        };
      }
      
      traceStep('Alternative approach successful', { 
        session: !!data2.session,
        user: !!data2.user
      });
      
      return { 
        success: true, 
        session: data2.session,
        user: data2.user
      };
    }
    
    traceStep('Successfully signed in with Supabase', { 
      session: !!data.session,
      user: !!data.user
    });
    
    return { 
      success: true, 
      session: data.session,
      user: data.user
    };
  } catch (error) {
    traceStep('Error in signInWithGoogle', { error: error instanceof Error ? error.message : 'Unknown error' });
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
    
    // Revoke Google OAuth token
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
      if (token) {
        console.log('Revoking Google auth token');
        chrome.identity.removeCachedAuthToken({ token }, () => {
          console.log('Google auth token revoked');
        });
      }
    });
    
    // Sign out from Supabase
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('Error signing out from Supabase:', error);
      return { success: false, error: error.message };
    }
    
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