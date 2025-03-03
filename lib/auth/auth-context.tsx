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
    return new Promise<void>((resolve, reject) => {
      try {
        setIsLoading(true);
        clearError();
        
        console.log('Starting Google authentication with chrome.identity.getAuthToken');
        
        // Use chrome.identity.getAuthToken which is the recommended approach for Chrome extensions
        chrome.identity.getAuthToken({ interactive: true }, async (token) => {
          if (chrome.runtime.lastError) {
            const errorMessage = chrome.runtime.lastError.message || 'Unknown Chrome identity error';
            console.error('Chrome identity error:', chrome.runtime.lastError);
            setError(`Google auth error: ${errorMessage}`);
            setIsLoading(false);
            reject(new Error(errorMessage));
            return;
          }
          
          if (!token) {
            const errorMessage = 'No token returned from chrome.identity.getAuthToken';
            console.error(errorMessage);
            setError('Google auth error: No token returned');
            setIsLoading(false);
            reject(new Error(errorMessage));
            return;
          }
          
          console.log('Successfully obtained auth token from Chrome identity');
          
          try {
            // Get user info from Google using the access token
            const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${token}` }
            });
            
            if (!userInfoResponse.ok) {
              throw new Error(`Failed to get user info: ${userInfoResponse.statusText}`);
            }
            
            const userInfo = await userInfoResponse.json();
            console.log('Got user info from Google:', userInfo);
            
            // Create a custom sign-in with Supabase using the email from Google
            if (!userInfo.email) {
              throw new Error('No email found in Google user info');
            }
            
            // Sign in with Supabase using the email from Google
            const { data, error: signInError } = await supabase.auth.signInWithOAuth({
              provider: 'google',
              options: {
                redirectTo: chrome.identity.getRedirectURL(),
                queryParams: {
                  access_token: token
                }
              }
            });
            
            if (signInError) {
              console.error('Supabase sign in error:', signInError);
              setError(`Supabase auth error: ${signInError.message}`);
              setIsLoading(false);
              reject(signInError);
              return;
            }
            
            console.log('Successfully initiated OAuth flow with Supabase:', data);
            
            // The session will be picked up by the onAuthStateChange listener
            setIsLoading(false);
            resolve();
          } catch (exchangeError) {
            console.error('Error during authentication flow:', exchangeError);
            const errorMessage = exchangeError instanceof Error ? exchangeError.message : String(exchangeError);
            setError(`Authentication error: ${errorMessage}`);
            setIsLoading(false);
            reject(exchangeError);
          }
        });
      } catch (error) {
        console.error('Unexpected error in signInWithGoogle:', error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        setError(`Unexpected error: ${errorMessage}`);
        setIsLoading(false);
        reject(error);
      }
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