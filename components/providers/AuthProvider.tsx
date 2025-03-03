import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../lib/store/useAuthStore';

/**
 * Auth context type definition
 */
export interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;
  error: string | null;
  clearError: () => void;
  debugAuthentication: () => void;
}

// Create the auth context
const AuthContext = createContext<AuthContextType | null>(null);

/**
 * Hook to use the auth context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Auth provider component
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { 
    setSession: setStoreSession,
    setUser: setStoreUser,
    setLoading,
    setError: setStoreError
  } = useAuthStore();

  // Check for session on mount
  useEffect(() => {
    checkSession();
    
    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session);
        
        // When auth status changes, update our state
        setSession(session);
        setUser(session?.user ?? null);
        setStoreSession(session);
        setStoreUser(session?.user ?? null);
        
        // If authenticated, navigate to main view
        if (session && event === 'SIGNED_IN') {
          console.log('User signed in, navigating to main view');
          // Check if we're in the welcome page
          const path = window.location.pathname;
          if (path.includes('welcome') || path.endsWith('index.html')) {
            // Navigate to main view
            console.log('Navigating to main view');
            try {
              window.location.href = chrome.runtime.getURL('entrypoints/popup/index.html#/home');
            } catch (err) {
              console.error('Navigation error:', err);
            }
          }
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  /**
   * Check if there's an active session
   */
  const checkSession = async () => {
    try {
      setIsLoading(true);
      setLoading(true);
      
      // Send message to background script to get session
      chrome.runtime.sendMessage(
        { type: 'GET_SESSION' },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('Error getting session:', chrome.runtime.lastError);
            setError(chrome.runtime.lastError.message || null);
            setStoreError(chrome.runtime.lastError.message || null);
            return;
          }
          
          if (response.success && response.session) {
            setSession(response.session);
            setUser(response.session.user);
            setStoreSession(response.session);
            setStoreUser(response.session.user);
          } else {
            setSession(null);
            setUser(null);
            setStoreSession(null);
            setStoreUser(null);
            
            if (response.error) {
              setError(response.error || null);
              setStoreError(response.error || null);
            }
          }
          
          setIsLoading(false);
          setLoading(false);
        }
      );
    } catch (err) {
      console.error('Error checking session:', err);
      setError(err instanceof Error ? err.message : 'Unknown error checking session');
      setStoreError(err instanceof Error ? err.message : 'Unknown error checking session');
      setIsLoading(false);
      setLoading(false);
    }
  };

  /**
   * Sign in with Google
   */
  const signInWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setLoading(true);
      setError(null);
      setStoreError(null);
      
      console.log('AuthProvider: Initiating Google sign-in process');
      
      return new Promise((resolve) => {
        // Send message to background script to handle Google sign-in
        chrome.runtime.sendMessage(
          { type: 'SIGN_IN_WITH_GOOGLE' },
          (response) => {
            if (chrome.runtime.lastError) {
              console.error('Error signing in with Google:', chrome.runtime.lastError);
              const errorMsg = chrome.runtime.lastError.message || 'Unknown error signing in with Google';
              setError(errorMsg);
              setStoreError(errorMsg);
              setIsLoading(false);
              setLoading(false);
              resolve({ success: false, error: errorMsg });
              return;
            }
            
            if (!response) {
              const errorMsg = 'No response received from background script';
              console.error(errorMsg);
              setError(errorMsg);
              setStoreError(errorMsg);
              setIsLoading(false);
              setLoading(false);
              resolve({ success: false, error: errorMsg });
              return;
            }
            
            console.log('AuthProvider: Received sign-in response:', response);
            
            if (response.success) {
              // Check if we have session and user data
              if (!response.session) {
                const warnMsg = 'Authentication successful but no session data received';
                console.warn(warnMsg);
                // Try to get session data directly
                supabase.auth.getSession().then(({data}) => {
                  if (data && data.session) {
                    console.log('Retrieved session directly from Supabase');
                    setSession(data.session);
                    setUser(data.session.user);
                    setStoreSession(data.session);
                    setStoreUser(data.session.user);
                  }
                });
              } else {
                setSession(response.session);
                setUser(response.user || response.session?.user);
                setStoreSession(response.session);
                setStoreUser(response.user || response.session?.user);
              }
              
              setIsLoading(false);
              setLoading(false);
              resolve({ success: true });
            } else {
              const errorMsg = response.error || 'Unknown error signing in with Google';
              console.error('Sign-in failed:', errorMsg);
              setError(errorMsg);
              setStoreError(errorMsg);
              setIsLoading(false);
              setLoading(false);
              resolve({ success: false, error: errorMsg });
            }
          }
        );
      });
    } catch (err) {
      console.error('Error signing in with Google:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error signing in with Google';
      setError(errorMessage);
      setStoreError(errorMessage);
      setIsLoading(false);
      setLoading(false);
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Sign out
   */
  const signOut = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setLoading(true);
      
      return new Promise((resolve) => {
        // Send message to background script to handle sign-out
        chrome.runtime.sendMessage(
          { type: 'SIGN_OUT' },
          (response) => {
            if (chrome.runtime.lastError) {
              console.error('Error signing out:', chrome.runtime.lastError);
              setError(chrome.runtime.lastError.message || null);
              setStoreError(chrome.runtime.lastError.message || null);
              setIsLoading(false);
              setLoading(false);
              resolve({ success: false, error: chrome.runtime.lastError.message });
              return;
            }
            
            if (response.success) {
              setSession(null);
              setUser(null);
              setStoreSession(null);
              setStoreUser(null);
              setIsLoading(false);
              setLoading(false);
              resolve({ success: true });
            } else {
              setError(response.error || 'Unknown error signing out');
              setStoreError(response.error || 'Unknown error signing out');
              setIsLoading(false);
              setLoading(false);
              resolve({ success: false, error: response.error });
            }
          }
        );
      });
    } catch (err) {
      console.error('Error signing out:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error signing out';
      setError(errorMessage);
      setStoreError(errorMessage);
      setIsLoading(false);
      setLoading(false);
      return { success: false, error: errorMessage };
    }
  };

  /**
   * Clear error
   */
  const clearError = () => {
    setError(null);
    setStoreError(null);
  };

  /**
   * Debug authentication
   * Calls the auth diagnostics in the background script and logs the result
   */
  const debugAuthentication = () => {
    console.log('AuthProvider: Running auth diagnostics');
    
    chrome.runtime.sendMessage({ type: 'DEBUG_AUTH' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error debugging auth:', chrome.runtime.lastError.message);
        return;
      }
      
      console.log('Auth Diagnostics Result:', response);
      
      // Display in an alert for easy access from UI
      if (response.success) {
        alert('Auth diagnostics completed successfully. Check the console for details.');
      } else {
        alert(`Auth diagnostics failed: ${response.error || 'Unknown error'}`);
      }
    });
  };

  // Provide the auth context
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
        debugAuthentication,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}; 