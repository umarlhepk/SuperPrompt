import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Session, User } from '@supabase/supabase-js';
import { signInWithGoogle as authUtilSignInWithGoogle, signOut as authUtilSignOut } from './authUtils';

// DEVELOPMENT MODE - Set to true to bypass authentication
const DEV_MODE = true;
// Mock user data for development
const DEV_USER = DEV_MODE ? {
  id: 'dev-user-id',
  email: 'dev@example.com',
  app_metadata: {},
  user_metadata: {
    full_name: 'Developer User',
    avatar_url: '',
  },
  aud: 'authenticated',
  created_at: new Date().toISOString()
} as unknown as User : null;

export interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
  clearError: () => void;
  isDevMode: boolean;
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
  const [session, setSession] = useState<Session | null>(DEV_MODE ? {} as Session : null);
  const [user, setUser] = useState<User | null>(DEV_MODE ? DEV_USER : null);
  const [isLoading, setIsLoading] = useState(!DEV_MODE);
  const [error, setError] = useState<string | null>(null);

  // Clear error function
  const clearError = () => setError(null);

  useEffect(() => {
    // If in dev mode, we'll skip the real auth check
    if (DEV_MODE) {
      console.log('DEV MODE: Using mock user session');
      setIsLoading(false);
      return () => {};
    }
    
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
    // If in dev mode, simulate successful login immediately
    if (DEV_MODE) {
      console.log('DEV MODE: Simulating Google sign in');
      setSession({} as Session);
      setUser(DEV_USER);
      return;
    }
    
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
    // If in dev mode, simulate successful logout
    if (DEV_MODE) {
      console.log('DEV MODE: Simulating sign out');
      // In dev mode, we don't actually sign out - we stay logged in
      // Uncomment these lines if you want to simulate complete logout in dev mode
      // setSession(null);
      // setUser(null);
      return;
    }
    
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
        isAuthenticated: DEV_MODE ? true : !!user,
        signInWithGoogle,
        signOut,
        error,
        clearError,
        isDevMode: DEV_MODE
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}; 