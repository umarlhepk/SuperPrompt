import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';

// Define the store state interface
interface TriggerState {
  // Position preference ('left' or 'right')
  position: 'left' | 'right';
  
  // Actions
  setPosition: (key: string, position: 'left' | 'right') => void;
  getPosition: (key: string) => 'left' | 'right';
}

// Create the store
export const useTriggerStore = create<TriggerState>()(
  persist(
    immer((set, get) => ({
      // Initial state: right side position
      position: 'right',
      
      // Set position ('left' or 'right')
      setPosition: (key, position) => {
        set({ position });
      },
      
      // Get position, default to 'right'
      getPosition: () => {
        return get().position;
      }
    })),
    {
      name: 'trigger-position-storage',
      storage: createJSONStorage(() => createChromeStorage('local')),
    }
  )
); 