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
  clearError: () => void;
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

  // Clear error function
  const clearError = () => setError(null);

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
    try {
      setIsLoading(true);
      clearError();
      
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
      setSession(data.session);
      setUser(data.user);
    } catch (error) {
      console.error('Error during Google sign in:', error);
      setError(error instanceof Error ? error.message : 'Unknown error during sign in');
    } finally {
      setIsLoading(false);
    }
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
      
      console.log('Signed out successfully');
      setSession(null);
      setUser(null);
    } catch (error: any) {
      console.error('Error signing out:', error);
      setError(typeof error === 'string' ? error : error.message || 'Failed to sign out');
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
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}; 