import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';

// Define theme type
export type Theme = 'light' | 'dark' | 'system';

// Define settings state
interface SettingsState {
  // Theme settings
  theme: Theme;
  autoSwitchTheme: boolean;
  
  // UI preferences
  sidebarCollapsed: boolean;
  fontSize: number;
  
  // Notification settings
  notificationsEnabled: boolean;
  
  // AI Features
  promptRefinementEnabled: boolean;
  
  // Actions
  setTheme: (theme: Theme) => void;
  setAutoSwitchTheme: (autoSwitch: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setFontSize: (size: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setPromptRefinementEnabled: (enabled: boolean) => void;
  resetSettings: () => void;
}

// Default settings
const defaultSettings = {
  theme: 'system' as Theme,
  autoSwitchTheme: true,
  sidebarCollapsed: false,
  fontSize: 16,
  notificationsEnabled: true,
  promptRefinementEnabled: true,
};

// Create the settings store with Chrome storage persistence
export const useSettingsStore = create<SettingsState>()(
  persist(
    immer((set) => ({
      // Initial state
      ...defaultSettings,
      
      // Actions
      setTheme: (theme) => set(state => {
        state.theme = theme;
      }),
      
      setAutoSwitchTheme: (autoSwitch) => set(state => {
        state.autoSwitchTheme = autoSwitch;
      }),
      
      setSidebarCollapsed: (collapsed) => set(state => {
        state.sidebarCollapsed = collapsed;
      }),
      
      setFontSize: (size) => set(state => {
        state.fontSize = size;
      }),
      
      setNotificationsEnabled: (enabled) => set(state => {
        state.notificationsEnabled = enabled;
      }),
      
      setPromptRefinementEnabled: (enabled) => set(state => {
        state.promptRefinementEnabled = enabled;
      }),
      
      resetSettings: () => set(() => ({ ...defaultSettings })),
    })),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => createChromeStorage('sync')), // Use sync storage for settings
    }
  )
); 