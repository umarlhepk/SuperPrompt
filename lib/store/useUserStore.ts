import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';

// Define user profile type
export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  createdAt: string;
  lastLoginAt: string;
  preferences: {
    [key: string]: any;
  };
}

// Define user state
interface UserState {
  // User data
  profile: UserProfile | null;
  isProfileLoading: boolean;
  profileError: string | null;
  
  // Usage statistics
  promptsCreated: number;
  promptsUsed: number;
  lastUsedAt: string | null;
  
  // Actions
  setProfile: (profile: UserProfile | null) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  setProfileLoading: (isLoading: boolean) => void;
  setProfileError: (error: string | null) => void;
  incrementPromptsCreated: () => void;
  incrementPromptsUsed: () => void;
  updateLastUsedAt: () => void;
  resetUserData: () => void;
}

// Create the user store with Chrome storage persistence
export const useUserStore = create<UserState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      profile: null,
      isProfileLoading: false,
      profileError: null,
      promptsCreated: 0,
      promptsUsed: 0,
      lastUsedAt: null,
      
      // Actions
      setProfile: (profile) => set(state => {
        state.profile = profile;
      }),
      
      updateProfile: (updates) => set(state => {
        if (state.profile) {
          state.profile = { ...state.profile, ...updates };
        }
      }),
      
      setProfileLoading: (isLoading) => set(state => {
        state.isProfileLoading = isLoading;
      }),
      
      setProfileError: (error) => set(state => {
        state.profileError = error;
      }),
      
      incrementPromptsCreated: () => set(state => {
        state.promptsCreated += 1;
      }),
      
      incrementPromptsUsed: () => set(state => {
        state.promptsUsed += 1;
      }),
      
      updateLastUsedAt: () => set(state => {
        state.lastUsedAt = new Date().toISOString();
      }),
      
      resetUserData: () => set(state => {
        state.profile = null;
        state.promptsCreated = 0;
        state.promptsUsed = 0;
        state.lastUsedAt = null;
      }),
    })),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => createChromeStorage('local')),
      partialize: (state) => ({
        profile: state.profile,
        promptsCreated: state.promptsCreated,
        promptsUsed: state.promptsUsed,
        lastUsedAt: state.lastUsedAt,
      }),
    }
  )
); 