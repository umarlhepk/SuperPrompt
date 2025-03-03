import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Session, User } from '@supabase/supabase-js';
import { signInWithGoogle as authUtilSignInWithGoogle, signOut as authUtilSignOut } from './authUtils';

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
      
      console.log('AuthContext: Starting Google authentication via authUtils');
      
      // Use the improved authUtils signInWithGoogle function
      const result = await authUtilSignInWithGoogle();
      
      if (!result.success) {
        throw new Error(result.error || 'Unknown error during Google sign in');
      }
      
      // Set session and user from the returned data
      setSession(result.session);
      setUser(result.user);
      
      console.log('AuthContext: Successfully signed in with Google');
    } catch (error) {
      console.error('AuthContext: Error during Google sign in:', error);
      setError(error instanceof Error ? error.message : 'Unknown error during sign in');
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('AuthContext: Starting sign out process');
      
      // Use the improved authUtils signOut function
      const result = await authUtilSignOut();
      
      if (!result.success) {
        throw new Error(result.error || 'Unknown error during sign out');
      }
      
      console.log('AuthContext: Successfully signed out');
      setSession(null);
      setUser(null);
    } catch (error: any) {
      console.error('AuthContext: Error signing out:', error);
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