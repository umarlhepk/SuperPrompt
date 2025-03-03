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
      
      console.log('Starting Google authentication with chrome.identity.getAuthToken');
      
      // Get Google auth token
      const token = await new Promise<string>((resolve, reject) => {
        chrome.identity.getAuthToken({ interactive: true }, (token) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message || 'Failed to get auth token'));
            return;
          }
          
          if (!token) {
            reject(new Error('No token returned from chrome.identity.getAuthToken'));
            return;
          }
          
          resolve(token);
        });
      });
      
      console.log('Successfully obtained Google auth token');
      
      // Exchange the token for Google user info to get the ID token
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!userInfoResponse.ok) {
        throw new Error(`Failed to get user info: ${userInfoResponse.statusText}`);
      }
      
      const userInfo = await userInfoResponse.json();
      console.log('Got user info from Google:', userInfo.email);
      
      // Get ID token from Google
      const tokenInfoResponse = await fetch(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${token}`);
      
      if (!tokenInfoResponse.ok) {
        throw new Error(`Failed to get token info: ${tokenInfoResponse.statusText}`);
      }
      
      const tokenInfo = await tokenInfoResponse.json();
      console.log('Got token info from Google');
      
      // Sign in with Supabase using the ID token
      const { data, error: signInError } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token,
        nonce: Math.random().toString(36).substring(2, 10), // Generate a random nonce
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