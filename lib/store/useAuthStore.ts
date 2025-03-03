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
          
          console.log('Starting Google authentication with chrome.identity.getAuthToken');
          
          // Use chrome.identity.getAuthToken to get a Google OAuth token
          return new Promise((resolve) => {
            chrome.identity.getAuthToken({ interactive: true }, async (token) => {
              if (chrome.runtime.lastError) {
                console.error('Auth error:', chrome.runtime.lastError.message || 'Unknown error');
                
                set(state => {
                  state.isLoading = false;
                  state.error = chrome.runtime.lastError?.message || 'Failed to get auth token';
                });
                
                resolve({ 
                  success: false, 
                  error: chrome.runtime.lastError?.message || 'Failed to get auth token'
                });
                return;
              }
              
              if (!token) {
                set(state => {
                  state.isLoading = false;
                  state.error = 'Failed to get auth token';
                });
                
                resolve({ 
                  success: false, 
                  error: 'Failed to get auth token' 
                });
                return;
              }
              
              try {
                // Get user info from Google
                const userInfoResponse = await fetch(
                  'https://www.googleapis.com/oauth2/v3/userinfo',
                  {
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  }
                );
                
                if (!userInfoResponse.ok) {
                  throw new Error('Failed to get user info from Google');
                }
                
                const userData = await userInfoResponse.json();
                console.log('Got user info from Google:', userData);
                
                // Sign in to Supabase with Google OAuth token
                const { data, error: signInError } = await supabase.auth.signInWithOAuth({
                  provider: 'google',
                  options: {
                    queryParams: {
                      access_token: token,
                    },
                  },
                });
                
                if (signInError) {
                  console.error('Supabase sign in error:', signInError);
                  throw signInError;
                }
                
                // Get the session after OAuth sign-in
                const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
                
                if (sessionError) {
                  console.error('Error getting session:', sessionError);
                  throw sessionError;
                }
                
                console.log('Successfully signed in with Supabase');
                
                set(state => {
                  state.session = sessionData.session;
                  state.user = sessionData.session?.user || null;
                  state.isAuthenticated = !!sessionData.session;
                  state.isLoading = false;
                });
                
                resolve({ success: true });
              } catch (error) {
                console.error('Error during sign in:', error);
                
                set(state => {
                  state.isLoading = false;
                  state.error = error instanceof Error ? error.message : 'Unknown error during sign in';
                });
                
                resolve({ 
                  success: false, 
                  error: error instanceof Error ? error.message : 'Unknown error during sign in' 
                });
              }
            });
          });
        } catch (error) {
          console.error('Error initiating sign in:', error);
          
          set(state => {
            state.isLoading = false;
            state.error = error instanceof Error ? error.message : 'Unknown error initiating sign in';
          });
          
          return { 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error initiating sign in' 
          };
        }
      },
      
      signOut: async () => {
        try {
          set(state => {
            state.isLoading = true;
            state.error = null;
          });
          
          // Revoke the Google OAuth token
          chrome.identity.getAuthToken({ interactive: false }, (token) => {
            if (token) {
              chrome.identity.removeCachedAuthToken({ token }, () => {
                console.log('Google auth token revoked');
              });
            }
          });
          
          // Sign out from Supabase
          const { error } = await supabase.auth.signOut();
          if (error) throw error;
          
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