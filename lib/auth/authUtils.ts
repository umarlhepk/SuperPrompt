import { supabase } from '../supabase';

/**
 * Get the authentication token from the background service worker
 * @returns Promise that resolves to the authentication token
 */
export async function getAuthToken(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: 'GET_AUTH_TOKEN' }, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
        return;
      }
      
      if (response?.error) {
        reject(new Error(response.error));
        return;
      }
      
      resolve(response?.token || null);
    });
  });
}

/**
 * Check if the user is authenticated
 * @returns Promise that resolves to true if the user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  try {
    const { data } = await supabase.auth.getSession();
    return !!data.session;
  } catch (error) {
    console.error('Error checking authentication:', error);
    return false;
  }
}

/**
 * Sign in with Google
 * @returns Promise that resolves to the result of the sign in
 */
export async function signInWithGoogle(): Promise<{
  success: boolean;
  error?: string;
}> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'SIGN_IN_WITH_GOOGLE' }, (response) => {
      if (chrome.runtime.lastError) {
        resolve({ 
          success: false, 
          error: chrome.runtime.lastError.message || 'Chrome runtime error' 
        });
        return;
      }
      
      resolve(response || { success: false, error: 'No response from background script' });
    });
  });
}

/**
 * Sign out the current user
 * @returns Promise that resolves to the result of the sign out
 */
export async function signOut(): Promise<{
  success: boolean;
  error?: string;
}> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: 'SIGN_OUT' }, (response) => {
      if (chrome.runtime.lastError) {
        resolve({ 
          success: false, 
          error: chrome.runtime.lastError.message || 'Chrome runtime error' 
        });
        return;
      }
      
      resolve(response || { success: false, error: 'No response from background script' });
    });
  });
}

/**
 * Add an authentication state change listener
 * @param callback Function to call when the authentication state changes
 * @returns Function to remove the listener
 */
export function addAuthStateChangeListener(
  callback: (isAuthenticated: boolean) => void
): () => void {
  // Set up Supabase auth state change listener
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(!!session);
  });
  
  // Return a function to remove the listener
  return () => {
    data.subscription.unsubscribe();
  };
} 