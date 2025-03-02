import { createClient } from '@supabase/supabase-js';

// Initialize the Supabase client
// These environment variables should be set in your .env file
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    storage: {
      getItem: (key) => {
        return new Promise((resolve) => {
          chrome.storage.local.get([key], (result) => {
            resolve(result[key] || null);
          });
        });
      },
      setItem: (key, value) => {
        return new Promise((resolve) => {
          chrome.storage.local.set({ [key]: value }, () => {
            resolve(undefined);
          });
        });
      },
      removeItem: (key) => {
        return new Promise((resolve) => {
          chrome.storage.local.remove([key], () => {
            resolve(undefined);
          });
        });
      },
    },
  },
});

/**
 * Sign in with Google using Chrome extension's identity API
 */
export async function signInWithGoogle(): Promise<{
  data: any;
  error: Error | null;
}> {
  try {
    const manifest = chrome.runtime.getManifest();
    
    // Check if oauth2 is defined in the manifest
    if (!manifest.oauth2 || !manifest.oauth2.client_id || !manifest.oauth2.scopes) {
      return { 
        data: null, 
        error: new Error('OAuth2 configuration missing in manifest') 
      };
    }
    
    const url = new URL('https://accounts.google.com/o/oauth2/auth');
    url.searchParams.set('client_id', manifest.oauth2.client_id);
    url.searchParams.set('response_type', 'id_token');
    url.searchParams.set('access_type', 'offline');
    url.searchParams.set('redirect_uri', `https://${chrome.runtime.id}.chromiumapp.org`);
    url.searchParams.set('scope', manifest.oauth2.scopes.join(' '));
    
    return new Promise((resolve) => {
      chrome.identity.launchWebAuthFlow(
        {
          url: url.href,
          interactive: true,
        },
        async (redirectedTo) => {
          if (chrome.runtime.lastError) {
            const error = new Error(chrome.runtime.lastError.message || 'Chrome identity error');
            resolve({ data: null, error });
          } else if (!redirectedTo) {
            resolve({ data: null, error: new Error('No redirect URL returned') });
          } else {
            try {
              // Extract the ID token from the redirected URL
              const url = new URL(redirectedTo);
              const params = new URLSearchParams(url.hash.substring(1)); // Remove the leading '#'
              const idToken = params.get('id_token');
              
              if (!idToken) {
                resolve({ data: null, error: new Error('No ID token found in redirect URL') });
                return;
              }
              
              // Sign in to Supabase with the Google ID token
              const { data, error } = await supabase.auth.signInWithIdToken({
                provider: 'google',
                token: idToken,
              });
              
              resolve({ data, error });
            } catch (error) {
              resolve({ data: null, error: error instanceof Error ? error : new Error(String(error)) });
            }
          }
        }
      );
    });
  } catch (error) {
    return { data: null, error: error instanceof Error ? error : new Error(String(error)) };
  }
}

/**
 * Get the current user session
 */
export async function getSession() {
  return supabase.auth.getSession();
}

/**
 * Sign out the current user
 */
export async function signOut() {
  return supabase.auth.signOut();
} 