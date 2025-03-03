import React, { createContext, useContext, useEffect } from 'react';
import { useSettingsStore, Theme } from '../../lib/store/useSettingsStore';

// Create a context for theme
interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Get theme state and actions from the store
  const { theme, autoSwitchTheme, setTheme } = useSettingsStore();
  
  // Toggle between light and dark themes
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  
  // Apply theme to the document
  useEffect(() => {
    const root = window.document.documentElement;
    
    // Remove previous theme classes
    root.classList.remove('light', 'dark');
    
    // Determine which theme to use
    let activeTheme: 'light' | 'dark' = 'light';
    
    if (theme === 'system') {
      // Use system preference if set to 'system'
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      activeTheme = systemPrefersDark ? 'dark' : 'light';
    } else {
      // Otherwise use the selected theme
      activeTheme = theme as 'light' | 'dark';
    }
    
    // Apply the theme class
    root.classList.add(activeTheme);
    
    // Update the color-scheme meta tag
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', activeTheme);
    }
  }, [theme]);
  
  // Listen for system theme changes if autoSwitchTheme is enabled
  useEffect(() => {
    if (theme !== 'system' || !autoSwitchTheme) {
      return;
    }
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = () => {
      const root = window.document.documentElement;
      const systemPrefersDark = mediaQuery.matches;
      
      root.classList.remove('light', 'dark');
      root.classList.add(systemPrefersDark ? 'dark' : 'light');
      
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) {
        meta.setAttribute('content', systemPrefersDark ? 'dark' : 'light');
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, autoSwitchTheme]);
  
  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}; 