import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';

// Define the auth store state
interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  
  // Actions
  signInWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<{ success: boolean; error?: string }>;
  clearError: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

// Create the auth store with Chrome storage persistence
export const useAuthStore = create<AuthState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      isLoading: false,
      isAuthenticated: false,
      error: null,
      
      // Actions
      clearError: () => set(state => {
        state.error = null;
      }),
      
      setLoading: (isLoading) => set(state => {
        state.isLoading = isLoading;
      }),
      
      setError: (error) => set(state => {
        state.error = error;
      }),
      
      signInWithGoogle: async () => {
        console.log('Auth store: signInWithGoogle is temporarily disabled');
        return { success: false, error: 'Authentication is disabled until Supabase is properly configured.' };
      },
      
      signOut: async () => {
        console.log('Auth store: signOut is temporarily disabled');
        
        set(state => {
          state.isAuthenticated = false;
        });
        
        return { success: true };
      }
    })),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => createChromeStorage('local')),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
); 