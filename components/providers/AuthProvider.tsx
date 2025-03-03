import React, { createContext, useContext, useEffect } from 'react';
import { useAuthStore } from '../../lib/store/useAuthStore';
import { useUserStore } from '../../lib/store/useUserStore';
import { supabase } from '../../lib/supabase';
import { Session, User } from '@supabase/supabase-js';

// Create a context for auth
export interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;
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
  // Get auth state and actions from the store
  const {
    session,
    user,
    isLoading,
    isAuthenticated,
    error,
    signInWithGoogle,
    signOut,
    clearError,
    setSession,
    setUser
  } = useAuthStore();
  
  // Get user profile actions
  const { setProfile, setProfileLoading } = useUserStore();
  
  // Check for active session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
        
        // If we have a user, fetch their profile
        if (session?.user) {
          setProfileLoading(true);
          
          // Here you would typically fetch additional user data from your database
          // For now, we'll just create a basic profile from the auth data
          setProfile({
            id: session.user.id,
            email: session.user.email || '',
            displayName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
            avatarUrl: session.user.user_metadata?.avatar_url || null,
            createdAt: session.user.created_at || new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
            preferences: {},
          });
          
          setProfileLoading(false);
        }
      } catch (error) {
        console.error('Error checking session:', error);
      }
    };

    checkSession();
  }, [setSession, setUser, setProfile, setProfileLoading]);
  
  // Set up auth state change listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event, session);
        setSession(session);
        setUser(session?.user ?? null);
        
        // Handle sign in event
        if (event === 'SIGNED_IN' && session?.user) {
          setProfile({
            id: session.user.id,
            email: session.user.email || '',
            displayName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
            avatarUrl: session.user.user_metadata?.avatar_url || null,
            createdAt: session.user.created_at || new Date().toISOString(),
            lastLoginAt: new Date().toISOString(),
            preferences: {},
          });
        }
        
        // Handle sign out event
        if (event === 'SIGNED_OUT') {
          setProfile(null);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [setSession, setUser, setProfile]);

  // Provide the auth context
  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isLoading,
        isAuthenticated,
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