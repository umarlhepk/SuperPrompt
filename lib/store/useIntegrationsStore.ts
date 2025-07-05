import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';

// Define platform type
export type Platform = {
  id: string;
  name: string;
  enabled: boolean;
  url: string;
  selected?: boolean;
};

// Define integrations state
interface IntegrationsState {
  // Platforms list
  platforms: Platform[];
  
  // UI state
  searchInput: string;
  selectionMode: boolean;
  newWebsiteUrl: string;
  newWebsiteName: string;
  showAddWebsiteForm: boolean;
  
  // Actions
  setPlatforms: (platforms: Platform[]) => void;
  togglePlatform: (id: string) => void;
  togglePlatformSelection: (id: string) => void;
  removeSelected: () => void;
  toggleSelectionMode: () => void;
  setSearchInput: (input: string) => void;
  setNewWebsiteUrl: (url: string) => void;
  setNewWebsiteName: (name: string) => void;
  setShowAddWebsiteForm: (show: boolean) => void;
  
  // Platform management
  addWebsite: (name: string, url: string) => void;
  removePlatform: (id: string) => void;
  addCurrentWebsite: () => Promise<void>;
  
  // Helpers
  getEnabledPlatforms: () => Platform[];
  getDisabledPlatforms: () => Platform[];
  getFilteredPlatforms: () => Platform[];
  getSelectedCount: () => number;
  getEnabledCount: () => number;
  isPlatformEnabled: (url: string) => boolean;
}

// Default platforms
const defaultPlatforms: Platform[] = [
  { id: "1", name: "Deepseek", enabled: true, url: "https://deepseek.com" },
  { id: "2", name: "Kimi Moonshot", enabled: true, url: "https://kimi.moonshot.ai" },
  { id: "3", name: "Claude", enabled: false, url: "https://claude.ai" },
  { id: "4", name: "ChatGPT", enabled: true, url: "https://chatgpt.com" },
  { id: "4b", name: "ChatGPT (Legacy)", enabled: true, url: "https://chat.openai.com" },
  { id: "5", name: "Google Gemini", enabled: false, url: "https://gemini.google.com" },
  { id: "6", name: "Mistral AI", enabled: false, url: "https://mistral.ai" },
  { id: "7", name: "Replit", enabled: false, url: "https://replit.com" },
  { id: "8", name: "Vercel V0", enabled: false, url: "https://v0.dev" },
  { id: "9", name: "Perplexity", enabled: false, url: "https://perplexity.ai" },
  { id: "10", name: "Anthropic", enabled: false, url: "https://anthropic.com" },
  { id: "11", name: "Bard", enabled: false, url: "https://bard.google.com" },
  { id: "12", name: "Bing Chat", enabled: false, url: "https://bing.com/chat" },
];

// Create the integrations store with Chrome storage persistence
export const useIntegrationsStore = create<IntegrationsState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      platforms: defaultPlatforms,
      searchInput: "",
      selectionMode: false,
      newWebsiteUrl: "",
      newWebsiteName: "",
      showAddWebsiteForm: false,
      
      // Actions
      setPlatforms: (platforms) => set(state => {
        state.platforms = platforms;
      }),
      
      togglePlatform: (id) => set(state => {
        const platform = state.platforms.find(p => p.id === id);
        if (platform) {
          platform.enabled = !platform.enabled;
        }
      }),
      
      togglePlatformSelection: (id) => set(state => {
        const platform = state.platforms.find(p => p.id === id);
        if (platform) {
          platform.selected = !platform.selected;
        }
      }),
      
      removeSelected: () => set(state => {
        state.platforms.forEach(p => {
          if (p.selected) {
            p.enabled = false;
            p.selected = false;
          }
        });
        state.selectionMode = false;
      }),
      
      toggleSelectionMode: () => set(state => {
        state.selectionMode = !state.selectionMode;
        if (!state.selectionMode) {
          // Clear selections when exiting selection mode
          state.platforms.forEach(p => {
            p.selected = false;
          });
        }
      }),
      
      setSearchInput: (input) => set(state => {
        state.searchInput = input;
      }),
      
      setNewWebsiteUrl: (url) => set(state => {
        state.newWebsiteUrl = url;
      }),
      
      setNewWebsiteName: (name) => set(state => {
        state.newWebsiteName = name;
      }),
      
      setShowAddWebsiteForm: (show) => set(state => {
        state.showAddWebsiteForm = show;
      }),
      
      addWebsite: (name, url) => set(state => {
        if (!name.trim() || !url.trim()) return;
        
        // Add http:// if not present
        let formattedUrl = url;
        if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
          formattedUrl = 'https://' + formattedUrl;
        }
        
        const newPlatform: Platform = {
          id: Date.now().toString(),
          name: name,
          enabled: true,
          url: formattedUrl
        };
        
        state.platforms.push(newPlatform);
        state.newWebsiteName = "";
        state.newWebsiteUrl = "";
        state.showAddWebsiteForm = false;
      }),
      
      removePlatform: (id) => set(state => {
        state.platforms = state.platforms.filter(p => p.id !== id);
      }),
      
      // Add current website from active tab
      addCurrentWebsite: async () => {
        if (chrome?.tabs?.query) {
          const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tabs.length > 0) {
            const activeTab = tabs[0];
            const url = activeTab.url || '';
            const title = activeTab.title || 'Current Website';
            
            if (url) {
              try {
                const urlObj = new URL(url);
                const domain = urlObj.hostname;
                const mainDomain = `https://${domain}`;
                const name = title.includes(' - ') ? title.split(' - ')[1] : title.includes(' | ') ? title.split(' | ')[1] : domain.replace('www.', '');
                
                set(state => {
                  // Check if the domain already exists to avoid duplicates
                  const exists = state.platforms.some(p => {
                    try {
                      const platformUrl = new URL(p.url);
                      return platformUrl.hostname === domain;
                    } catch {
                      return p.url.includes(domain);
                    }
                  });
                  
                  if (!exists) {
                    state.platforms.push({
                      id: Date.now().toString(),
                      name,
                      enabled: true,
                      url: mainDomain
                    });
                  }
                });
              } catch (error) {
                console.error('Error parsing URL:', error);
              }
            }
          }
        }
      },
      
      // Helper methods
      getEnabledPlatforms: () => {
        return get().platforms.filter(p => p.enabled);
      },
      
      getDisabledPlatforms: () => {
        return get().platforms.filter(p => !p.enabled);
      },
      
      getFilteredPlatforms: () => {
        const { platforms, searchInput } = get();
        return platforms.filter(p => 
          p.name.toLowerCase().includes(searchInput.toLowerCase())
        );
      },
      
      getSelectedCount: () => {
        return get().platforms.filter(p => p.selected).length;
      },
      
      getEnabledCount: () => {
        return get().platforms.filter(p => p.enabled).length;
      },
      
      isPlatformEnabled: (url) => {
        if (!url) return false;
        
        try {
          const urlObj = new URL(url);
          const domain = urlObj.hostname;
          
          return get().platforms.some(p => {
            if (!p.enabled) return false;
            
            try {
              const platformDomain = new URL(p.url).hostname;
              return domain === platformDomain || 
                domain.endsWith('.' + platformDomain) || 
                platformDomain.endsWith('.' + domain);
            } catch {
              return false;
            }
          });
        } catch {
          return false;
        }
      }
    })),
    {
      name: 'integrations-storage',
      storage: createJSONStorage(() => createChromeStorage('local')),
    }
  )
); 