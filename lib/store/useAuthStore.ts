import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';
import { supabase } from '../supabase';
import { Session, User } from '@supabase/supabase-js';

// Define the auth store state
interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  
  // Actions
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;
  clearError: () => void;
  setSession: (session: Session | null) => void;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

// Create the auth store with Chrome storage persistence
export const useAuthStore = create<AuthState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      session: null,
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
      
      // Actions
      setSession: (session) => set(state => {
        state.session = session;
        state.isAuthenticated = !!session;
      }),
      
      setUser: (user) => set(state => {
        state.user = user;
      }),
      
      setLoading: (isLoading) => set(state => {
        state.isLoading = isLoading;
      }),
      
      setError: (error) => set(state => {
        state.error = error;
      }),
      
      clearError: () => set(state => {
        state.error = null;
      }),
      
      signInWithGoogle: async () => {
        try {
          set(state => {
            state.isLoading = true;
            state.error = null;
          });
          
          console.log('Starting Google authentication with chrome.identity');
          
          // Get the client ID from the manifest
          const manifest = chrome.runtime.getManifest();
          const clientId = manifest.oauth2?.client_id;
          
          if (!clientId) {
            throw new Error('Missing OAuth2 client ID in manifest');
          }
          
          console.log('Using client ID:', clientId);
          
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
          const responseUrl = await new Promise<string>((resolve, reject) => {
            chrome.identity.launchWebAuthFlow({
              url: authURL.toString(),
              interactive: true
            }, (responseUrl) => {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message || 'Failed to launch web auth flow'));
                return;
              }
              
              if (!responseUrl) {
                reject(new Error('No response URL returned from auth flow'));
                return;
              }
              
              resolve(responseUrl);
            });
          });
          
          console.log('Got response URL from auth flow');
          
          // Extract the ID token from the response URL
          const url = new URL(responseUrl);
          const hashParams = new URLSearchParams(url.hash.substring(1));
          const idToken = hashParams.get('id_token');
          
          if (!idToken) {
            throw new Error('No ID token found in response URL');
          }
          
          console.log('Successfully extracted ID token from response URL');
          
          // Sign in with Supabase using the ID token
          const { data, error: signInError } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
            nonce: nonce,
          });
          
          if (signInError) {
            console.error('Supabase sign in error:', signInError);
            throw signInError;
          }
          
          console.log('Successfully signed in with Supabase:', data);
          
          set(state => {
            state.session = data.session;
            state.user = data.user;
            state.isAuthenticated = !!data.session;
            state.isLoading = false;
          });
          
          return { success: true };
        } catch (error) {
          console.error('Error during Google sign in:', error);
          
          set(state => {
            state.isLoading = false;
            state.error = error instanceof Error ? error.message : 'Unknown error during sign in';
          });
          
          return { 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error during authentication' 
          };
        }
      },
      
      signOut: async () => {
        try {
          set(state => {
            state.isLoading = true;
            state.error = null;
          });
          
          // Sign out from Supabase
          const { error } = await supabase.auth.signOut();
          if (error) throw error;
          
          // Clear any cached Google auth tokens
          chrome.identity.clearAllCachedAuthTokens(() => {
            console.log('Cleared all cached auth tokens');
          });
          
          console.log('Signed out successfully');
          
          set(state => {
            state.session = null;
            state.user = null;
            state.isAuthenticated = false;
            state.isLoading = false;
          });
          
          return { success: true };
        } catch (error: any) {
          console.error('Error signing out:', error);
          
          set(state => {
            state.isLoading = false;
            state.error = typeof error === 'string' ? error : error.message || 'Failed to sign out';
          });
          
          return { 
            success: false, 
            error: typeof error === 'string' ? error : error.message || 'Failed to sign out' 
          };
        }
      }
    })),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => createChromeStorage('local')),
      partialize: (state) => ({
        session: state.session,
        user: state.user,
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
);

// Set up auth state change listener
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth state changed:', event);
  
  const { setSession, setUser } = useAuthStore.getState();
  
  setSession(session);
  setUser(session?.user ?? null);
}); 