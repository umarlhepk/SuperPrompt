import React from 'react';
import { useUserData } from '../lib/hooks';

export const UserProfile: React.FC = () => {
  const {
    isAuthenticated,
    isLoading,
    getUserDisplayName,
    getUserAvatar,
    getUsageStats,
    signInWithGoogle,
    signOut,
    theme,
    setTheme
  } = useUserData();
  
  if (isLoading) {
    return <div className="p-4 text-center">Loading...</div>;
  }
  
  if (!isAuthenticated) {
    return (
      <div className="p-4 flex flex-col items-center gap-4">
        <h2 className="text-xl font-semibold">Welcome to SuperPrompt</h2>
        <p className="text-muted-foreground">Please sign in to continue</p>
        <button
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          onClick={signInWithGoogle}
        >
          Continue with Google
        </button>
      </div>
    );
  }
  
  const { promptsCreated, promptsUsed, lastUsedAt, joinedAt } = getUsageStats();
  
  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        {getUserAvatar() ? (
          <img
            src={getUserAvatar()!}
            alt="User avatar"
            className="w-12 h-12 rounded-full"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
            {getUserDisplayName().charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h2 className="text-xl font-semibold">{getUserDisplayName()}</h2>
          <p className="text-sm text-muted-foreground">
            Joined {joinedAt?.toLocaleDateString() || 'recently'}
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mt-2">
        <div className="p-3 border rounded-md">
          <p className="text-sm text-muted-foreground">Prompts Created</p>
          <p className="text-2xl font-semibold">{promptsCreated}</p>
        </div>
        <div className="p-3 border rounded-md">
          <p className="text-sm text-muted-foreground">Prompts Used</p>
          <p className="text-2xl font-semibold">{promptsUsed}</p>
        </div>
      </div>
      
      <div className="flex flex-col gap-2 mt-2">
        <div className="flex justify-between items-center">
          <p>Theme</p>
          <select
            value={theme}
            onChange={e => setTheme(e.target.value as 'light' | 'dark' | 'system')}
            className="px-2 py-1 border rounded-md bg-background"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>
      </div>
      
      <button
        className="mt-4 px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors"
        onClick={signOut}
      >
        Sign Out
      </button>
    </div>
  );
}; 