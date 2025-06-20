import { useState, useEffect, useRef } from 'react';
import { authManager } from './auth-manager';
import { AuthState, DatabaseUser } from './types';

/**
 * React hook for authentication state management
 * Provides authentication state and actions to React components
 */
export interface UseAuthReturn {
  // State
  user: DatabaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
  
  // Utilities
  refresh: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [authState, setAuthState] = useState<AuthState>(authManager.getState());
  const initializeRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    console.log('🪝 useAuth: Setting up authentication hook');
    console.log('🪝 useAuth: Initial auth state:', authState);
    
    // Subscribe to auth state changes
    const unsubscribe = authManager.subscribe((state) => {
      if (mountedRef.current) {
        console.log('🔄 useAuth: Auth state updated:', {
          isAuthenticated: state.isAuthenticated,
          isLoading: state.isLoading,
          hasUser: !!state.user,
          error: state.error,
          userEmail: state.user?.email
        });
        setAuthState(state);
      }
    });

    // Initialize auth manager only once
    if (!initializeRef.current) {
      console.log('🚀 useAuth: Initializing auth manager...');
      initializeRef.current = true;
      
      // Set a safety timeout to prevent infinite loading
      const safetyTimeout = setTimeout(() => {
        if (mountedRef.current && authManager.isLoading()) {
          console.warn('⚠️ useAuth: Safety timeout triggered - auth initialization took too long');
          console.log('⚠️ useAuth: Current state at timeout:', authManager.getState());
          authManager.clearError();
        }
      }, 15000); // 15 second safety timeout
      
      authManager.initialize()
        .then(() => {
          clearTimeout(safetyTimeout);
          console.log('✅ useAuth: Auth manager initialized successfully');
          console.log('✅ useAuth: Final initialization state:', authManager.getState());
        })
        .catch((error) => {
          clearTimeout(safetyTimeout);
          console.error('❌ useAuth: Auth manager initialization failed:', error);
          console.error('❌ useAuth: Error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name
          });
        });
    }

    // Cleanup function
    return () => {
      mountedRef.current = false;
      unsubscribe();
    };
  }, []);

  // Sign in function
  const signIn = async (): Promise<void> => {
    try {
      await authManager.signIn();
    } catch (error) {
      console.error('useAuth: Sign in failed:', error);
      // Error is already handled in auth manager
      throw error;
    }
  };

  // Sign out function
  const signOut = async (): Promise<void> => {
    try {
      await authManager.signOut();
    } catch (error) {
      console.error('useAuth: Sign out failed:', error);
      // Error is already handled in auth manager
    }
  };

  // Clear error function
  const clearError = (): void => {
    authManager.clearError();
  };

  // Refresh authentication state
  const refresh = async (): Promise<void> => {
    try {
      // Re-initialize the auth manager
      await authManager.initialize();
    } catch (error) {
      console.error('useAuth: Refresh failed:', error);
    }
  };

  return {
    // State
    user: authState.user,
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    error: authState.error,
    
    // Actions
    signIn,
    signOut,
    clearError,
    
    // Utilities
    refresh
  };
} 