import { createClient } from '@supabase/supabase-js';

// Get environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if environment variables are defined
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  throw new Error('Missing Supabase environment variables');
}

// Create a custom storage adapter for Chrome extensions
const chromeStorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        console.log(`Retrieved from storage: ${key}`, result[key] ? 'found' : 'not found');
        resolve(result[key] || null);
      });
    });
  },
  setItem: async (key: string, value: string): Promise<void> => {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => {
        console.log(`Saved to storage: ${key}`);
        resolve();
      });
    });
  },
  removeItem: async (key: string): Promise<void> => {
    return new Promise((resolve) => {
      chrome.storage.local.remove([key], () => {
        console.log(`Removed from storage: ${key}`);
        resolve();
      });
    });
  }
};

// Initialize Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // Important for Chrome extensions
    storage: chromeStorageAdapter,
    flowType: 'implicit', // Use implicit flow for Chrome extensions
    debug: true // Enable debug logs for troubleshooting
  }
});

console.log('Supabase client initialized with URL:', supabaseUrl);

/**
 * Get the current user session
 */
export async function getSession() {
  try {
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return { data: null, error };
    }
    
    console.log('Session data:', data.session ? 'Session exists' : 'No session');
    return { data, error: null };
  } catch (error) {
    console.error('Error in getSession:', error);
    return { data: null, error };
  }
}

/**
 * Sign out the current user
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      console.error('Error signing out:', error);
      return { error };
    }
    
    // Clear any cached Google auth tokens
    chrome.identity.clearAllCachedAuthTokens(() => {
      console.log('Cleared all cached auth tokens');
    });
    
    console.log('Signed out successfully');
    return { error: null };
  } catch (error) {
    console.error('Error in signOut:', error);
    return { error };
  }
}

/**
 * Check if a user is authenticated
 */
export async function isAuthenticated() {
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