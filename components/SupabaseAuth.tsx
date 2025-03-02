import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { signInWithGoogle, signOut, isAuthenticated } from '../lib/auth';

export function SupabaseAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = async () => {
      const auth = await isAuthenticated();
      setIsAuth(auth);
    };

    checkAuth();
  }, []);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await signInWithGoogle();
      
      if (!result.success) {
        setError(result.error || 'Failed to sign in');
        return;
      }
      
      setIsAuth(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await signOut();
      
      if (!result.success) {
        setError(result.error || 'Failed to sign out');
        return;
      }
      
      setIsAuth(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <h2 className="text-xl font-bold">Supabase Authentication</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}
      
      {isAuth ? (
        <div className="flex flex-col gap-2">
          <p className="text-green-600">You are signed in!</p>
          <Button 
            onClick={handleSignOut} 
            disabled={loading}
            variant="destructive"
          >
            {loading ? 'Signing out...' : 'Sign out'}
          </Button>
        </div>
      ) : (
        <Button 
          onClick={handleSignIn} 
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign in with Google'}
        </Button>
      )}
    </div>
  );
} 