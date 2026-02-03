import { Storage } from '@plasmohq/storage';
import { AuthSession } from './types';

/**
 * Storage Manager – wraps @plasmohq/storage for consistent session handling
 */
export class StorageManager {
  private static readonly KEY_AUTH_SESSION = 'auth_session';

  // Use singleton Storage instance (defaults to chrome.storage.local)
  private static storage = new Storage({ area: 'local' });

  /**
   * Store authentication session securely
   */
  static async setAuthSession(session: AuthSession): Promise<void> {
    try {
      await this.storage.set(this.KEY_AUTH_SESSION, {
        ...session,
        timestamp: Date.now()
      });
      console.log('✅ Auth session stored via Plasmo storage');
    } catch (err) {
      console.error('❌ Failed to store auth session:', err);
      throw err;
    }
  }

  /**
   * Retrieve authentication session
   */
  static async getAuthSession(): Promise<AuthSession | null> {
    try {
      const sessionData = await this.storage.get<AuthSession>(this.KEY_AUTH_SESSION);
      if (!sessionData) return null;

      // ✅ FIX: Don't auto-clear expired sessions!
      // Return the session even if access token expired - refresh token may still be valid
      // Let the caller (auth-manager, init-supabase-session) handle refresh attempts
      if (sessionData.expiresAt && Date.now() > sessionData.expiresAt) {
        console.log('⚠️ Access token expired (but refresh token may still be valid)');
        // Don't clear! Return it so refresh can be attempted with the refresh token
      }

      return sessionData;
    } catch (err) {
      console.error('❌ Failed to get auth session:', err);
      return null;
    }
  }

  /**
   * Clear authentication session
   */
  static async clearAuthSession(): Promise<void> {
    try {
      await this.storage.remove(this.KEY_AUTH_SESSION);
      console.log('✅ Auth session cleared');
    } catch (err) {
      console.error('❌ Failed to clear auth session:', err);
    }
  }

  /**
   * Clear all extension data
   */
  static async clearAll(): Promise<void> {
    try {
      await this.storage.clear();
      console.log('✅ All storage cleared');
    } catch (err) {
      console.error('❌ Failed to clear storage:', err);
    }
  }

  /**
   * Generic get method for arbitrary keys
   */
  static async get<T>(key: string): Promise<T | undefined> {
    return this.storage.get<T>(key);
  }

  /**
   * Generic set method for arbitrary keys
   */
  static async set(key: string, value: any): Promise<void> {
    return this.storage.set(key, value);
  }

  /**
   * Check if Chrome storage is available
   */
  static isAvailable(): boolean {
    try {
      // Check if chrome.storage API is actually available
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        return true;
      }
      console.warn('⚠️ Chrome storage not available, using fallback');
      return false;
    } catch (error) {
      console.error('❌ Error checking storage availability:', error);
      return false;
    }
  }
} 