"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createChromeStorage = void 0;
/**
 * Creates a Chrome storage adapter for Zustand persist middleware
 * @param storageArea The Chrome storage area to use ('local', 'sync', or 'session')
 * @returns A storage adapter compatible with Zustand persist middleware
 */
const createChromeStorage = (storageArea = 'local') => {
    // Get the appropriate storage API
    const storage = storageArea === 'local'
        ? chrome.storage.local
        : storageArea === 'sync'
            ? chrome.storage.sync
            : chrome.storage.session;
    return {
        getItem: async (name) => {
            try {
                const result = await storage.get(name);
                return result[name] || null;
            }
            catch (error) {
                console.error(`Error getting item from chrome.storage.${storageArea}:`, error);
                return null;
            }
        },
        setItem: async (name, value) => {
            try {
                await storage.set({ [name]: value });
            }
            catch (error) {
                console.error(`Error setting item in chrome.storage.${storageArea}:`, error);
            }
        },
        removeItem: async (name) => {
            try {
                await storage.remove(name);
            }
            catch (error) {
                console.error(`Error removing item from chrome.storage.${storageArea}:`, error);
            }
        }
    };
};
exports.createChromeStorage = createChromeStorage;
