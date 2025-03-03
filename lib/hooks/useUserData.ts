import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';
import { useSettingsStore } from '../store/useSettingsStore';

/**
 * A hook that combines auth, user, and settings data
 * This demonstrates how to use multiple stores together
 */
export function useUserData() {
  // Get data from auth store
  const { 
    user, 
    isAuthenticated, 
    isLoading: isAuthLoading,
    signInWithGoogle,
    signOut
  } = useAuthStore();
  
  // Get data from user store
  const {
    profile,
    isProfileLoading,
    promptsCreated,
    promptsUsed,
    lastUsedAt,
    updateProfile
  } = useUserStore();
  
  // Get data from settings store
  const {
    theme,
    setTheme,
    fontSize,
    setFontSize
  } = useSettingsStore();
  
  // Combine data from all stores
  return {
    // Auth data
    user,
    isAuthenticated,
    isAuthLoading,
    signInWithGoogle,
    signOut,
    
    // User data
    profile,
    isProfileLoading,
    promptsCreated,
    promptsUsed,
    lastUsedAt,
    updateProfile,
    
    // Settings data
    theme,
    setTheme,
    fontSize,
    setFontSize,
    
    // Combined loading state
    isLoading: isAuthLoading || isProfileLoading,
    
    // Helper functions
    getUserDisplayName: () => {
      if (!isAuthenticated || !user) return 'Guest';
      return profile?.displayName || user.email?.split('@')[0] || 'User';
    },
    
    getUserAvatar: () => {
      if (!isAuthenticated || !user) return null;
      return profile?.avatarUrl || null;
    },
    
    // Usage statistics
    getUsageStats: () => {
      return {
        promptsCreated,
        promptsUsed,
        lastUsedAt: lastUsedAt ? new Date(lastUsedAt) : null,
        joinedAt: user?.created_at ? new Date(user.created_at) : null
      };
    }
  };
} 