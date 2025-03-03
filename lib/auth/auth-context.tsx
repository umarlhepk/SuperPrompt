import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Session, User } from '@supabase/supabase-js';

export interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check for active session on mount
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Error checking session:', error);
        setError('Failed to check authentication session');
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session);
        setSession(session);
        setUser(session?.user ?? null);
        setIsLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Starting Google authentication...');
      
      // Get client ID from manifest
      const manifest = chrome.runtime.getManifest();
      const clientId = manifest.oauth2?.client_id || process.env.VITE_GOOGLE_CLIENT_ID;
      
      if (!clientId) {
        throw new Error('Google Client ID not found');
      }
      
      // Create the proper redirect URI format for Chrome extensions
      const redirectUri = chrome.identity.getRedirectURL();
      console.log('Using redirect URI:', redirectUri);
      
      // First try the simpler getAuthToken method
      chrome.identity.getAuthToken({ interactive: true }, async function(token) {
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message || 'Failed to get auth token';
          console.error('Auth token error:', errorMsg);
          
          // Fall back to web auth flow
          try {
            await useWebAuthFlow(clientId, redirectUri);
          } catch (fallbackError: any) {
            const errorMessage = typeof fallbackError === 'object' 
              ? fallbackError?.message || JSON.stringify(fallbackError) 
              : String(fallbackError);
            setError(`Authentication failed: ${errorMessage}`);
            setIsLoading(false);
          }
          return;
        }
        
        if (!token) {
          console.error('No token returned from Google');
          setError('No authentication token received');
          setIsLoading(false);
          return;
        }

        try {
          console.log('Got Google token, signing in with Supabase...');
          
          // Exchange the Google OAuth token for a Supabase session
          const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
              queryParams: {
                access_token: token,
              },
            },
          });

          if (error) {
            console.error('Supabase auth error:', error);
            setError(`Supabase auth error: ${error.message}`);
            
            // Revoke the token if there was an error
            chrome.identity.removeCachedAuthToken({ token }, () => {
              console.log('Removed cached auth token due to error');
            });
            
            setIsLoading(false);
            return;
          }
          
          console.log('Supabase auth successful:', data);
          // The session will be picked up by the onAuthStateChange listener
          setIsLoading(false);
        } catch (error: any) {
          console.error('Error signing in with Google:', error);
          const errorMessage = typeof error === 'object' 
            ? error?.message || JSON.stringify(error) 
            : String(error);
          setError(`Authentication error: ${errorMessage}`);
          
          // Revoke the token if there was an error
          chrome.identity.removeCachedAuthToken({ token }, () => {
            console.log('Removed cached auth token due to error');
          });
          
          setIsLoading(false);
        }
      });
    } catch (error: any) {
      console.error('Error initiating Google sign-in:', error);
      const errorMessage = typeof error === 'object' 
        ? error?.message || JSON.stringify(error) 
        : String(error);
      setError(`Failed to initiate Google sign-in: ${errorMessage}`);
      setIsLoading(false);
    }
  };
  
  // Helper function to use web auth flow
  const useWebAuthFlow = async (clientId: string, redirectUri: string) => {
    console.log('Using web auth flow as fallback...');
    
    const url = new URL('https://accounts.google.com/o/oauth2/auth');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('response_type', 'id_token');
    url.searchParams.set('access_type', 'offline');
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('prompt', 'consent');
    url.searchParams.set('nonce', Math.random().toString(36).substring(2, 15));
    
    console.log('Auth URL:', url.href);
    
    return new Promise<void>((resolve, reject) => {
      chrome.identity.launchWebAuthFlow(
        {
          url: url.href,
          interactive: true,
        },
        async (redirectedTo) => {
          if (chrome.runtime.lastError) {
            console.error('Web auth flow error:', chrome.runtime.lastError);
            reject(chrome.runtime.lastError.message || 'Authentication failed');
            return;
          }
          
          if (!redirectedTo) {
            console.error('No redirect URL returned');
            reject('No redirect URL returned');
            return;
          }
          
          try {
            console.log('Redirected to:', redirectedTo);
            // Extract the ID token from the redirected URL
            const url = new URL(redirectedTo);
            const params = new URLSearchParams(url.hash.substring(1)); // Remove the leading '#'
            const idToken = params.get('id_token');
            
            if (!idToken) {
              reject('No ID token found in redirect URL');
              return;
            }
            
            // Sign in to Supabase with the Google ID token
            const { data, error } = await supabase.auth.signInWithIdToken({
              provider: 'google',
              token: idToken,
            });
            
            if (error) {
              console.error('Supabase ID token auth error:', error);
              reject(error.message);
              return;
            }
            
            console.log('Supabase ID token auth successful:', data);
            resolve();
          } catch (error: any) {
            console.error('Error processing auth redirect:', error);
            reject(error);
          } finally {
            setIsLoading(false);
          }
        }
      );
    });
  };

  const signOut = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear any cached Google auth tokens
      chrome.identity.clearAllCachedAuthTokens(() => {
        console.log('Cleared all cached auth tokens');
      });
      
      // Clear local storage
      chrome.storage.local.remove(['supabase.auth.token'], () => {
        console.log('Cleared auth token from storage');
      });
      
      console.log('Signed out successfully');
    } catch (error: any) {
      console.error('Error signing out:', error);
      const errorMessage = typeof error === 'object' 
        ? error?.message || JSON.stringify(error) 
        : String(error);
      setError(`Sign out failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isLoading,
        isAuthenticated: !!user,
        signInWithGoogle,
        signOut,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}; 