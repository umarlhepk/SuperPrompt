import React from 'react';
import { Button } from './button';
import { Loader2, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../../lib/useAuth';
import { motion } from 'framer-motion';

/**
 * Authentication Button Component
 * Handles sign in/out with loading states and user display
 */
export function AuthButton() {
  const { user, isAuthenticated, isLoading, signIn, signOut, error } = useAuth();

  const handleSignIn = async () => {
    try {
      await signIn();
    } catch (error) {
      console.error('Sign in failed:', error);
      // Error is already handled by the auth system
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out failed:', error);
      // Error is already handled by the auth system
    }
  };

  if (isLoading) {
    return (
      <Button disabled className="w-full">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Signing in...
      </Button>
    );
  }

  if (isAuthenticated && user) {
    return (
      <div className="space-y-3">
        {/* User Profile Display */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg border"
        >
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-10 h-10 rounded-full border-2 border-primary/20"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {user.full_name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user.email}
            </p>
            <p className="text-xs text-muted-foreground/70">
              ID: {user.customer_id}
            </p>
          </div>
        </motion.div>

        {/* Sign Out Button */}
        <Button 
          variant="outline" 
          onClick={handleSignOut}
          className="w-full"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Welcome Message */}
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center"
        >
          <User className="w-8 h-8 text-primary" />
        </motion.div>
        <h2 className="text-lg font-semibold text-foreground">
          Welcome to NuePrompt
        </h2>
        <p className="text-sm text-muted-foreground">
          Sign in with your Google account to get started
        </p>
      </div>

      {/* Sign In Button */}
      <Button 
        onClick={handleSignIn}
        className="w-full bg-primary hover:bg-primary/90"
        size="lg"
      >
        <LogIn className="mr-2 h-4 w-4" />
        Sign in with Google
      </Button>

      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg"
        >
          <p className="text-sm text-destructive">
            {error}
          </p>
        </motion.div>
      )}

      {/* Info Text */}
      <p className="text-xs text-muted-foreground text-center">
        Your data is securely stored and synced across devices
      </p>
    </div>
  );
} 