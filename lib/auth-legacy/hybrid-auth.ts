/**
 * Hybrid Authentication Manager
 * Uses Chrome Identity API with dynamic extension ID detection
 * Falls back to web OAuth if Chrome Identity fails
 */

import { GoogleUserInfo } from './types';
import { DebugOAuth } from './debug-oauth';
import { FallbackOAuth } from './fallback-oauth';
import { SimpleChromeIdentity } from './simple-chrome-identity';

export class HybridAuthManager {
  private static readonly GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';
  private static readonly SCOPES = [
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile'
  ];

  /**
   * Check if Chrome Identity API is available
   */
  static isAvailable(): boolean {
    return typeof chrome !== 'undefined' && 
           !!chrome.identity && 
           typeof chrome.identity.getAuthToken === 'function';
  }

  /**
   * Get current extension ID
   */
  static getExtensionId(): string {
    return chrome.runtime.id;
  }

  /**
   * Main authentication method - tries multiple approaches in order
   */
  static async authenticate(): Promise<{ token: string; userInfo: GoogleUserInfo }> {
    try {
      console.log('🔐 Starting hybrid authentication...');
      console.log('🆔 Extension ID:', this.getExtensionId());
      
      // Run diagnostics first
      await DebugOAuth.diagnoseOAuthSetup();
      await SimpleChromeIdentity.testConfiguration();
      
      if (!this.isAvailable()) {
        throw new Error('Chrome Identity API is not available');
      }

      // Try different authentication approaches in order
      const approaches = [
        // Approach 1: Simple Chrome Identity (Supabase recommended)
        async () => {
          console.log('🔄 Trying Simple Chrome Identity (Supabase method)...');
          return await SimpleChromeIdentity.authenticate();
        },
        // Approach 2 disabled because WEB OAuth client ID cannot be used with getAuthToken
        // async () => {
        //   console.log('🔄 Trying Chrome Identity getAuthToken...');
        //   const accessToken = await this.getChromeIdentityToken();
        //   const userInfo = await this.fetchUserInfo(accessToken);
        //   return { token: accessToken, userInfo };
        // },
        // Approach 3: Fallback Web OAuth
        async () => {
          console.log('🔄 Trying Fallback Web OAuth...');
          return await FallbackOAuth.authenticate();
        }
      ];

      for (let i = 0; i < approaches.length; i++) {
        try {
          console.log(`🔄 Approach ${i + 1} starting...`);
          const result = await approaches[i]();
          console.log(`✅ Approach ${i + 1} succeeded!`);
          console.log('✅ User info:', { email: result.userInfo.email, name: result.userInfo.name });
          return result;
        } catch (error) {
          console.error(`❌ Approach ${i + 1} failed:`, error);
          if (i === approaches.length - 1) {
            throw error; // Last approach failed, re-throw
          }
        }
      }

      throw new Error('All authentication approaches failed');
    } catch (error) {
      console.error('❌ All authentication methods failed:', error);
      throw new Error(`Authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get OAuth token using Chrome Identity API with multiple approaches
   */
  private static async getChromeIdentityToken(): Promise<string> {
    // Try different approaches in order
    const approaches = [
      // Approach 1: Use manifest configuration (standard)
      () => this.getTokenFromManifest(),
      // Approach 2: Use explicit scopes
      () => this.getTokenWithExplicitScopes(),
      // Approach 3: Use minimal request
      () => this.getTokenMinimal()
    ];

    for (let i = 0; i < approaches.length; i++) {
      try {
        console.log(`🔄 Trying approach ${i + 1}...`);
        const token = await approaches[i]();
        console.log(`✅ Approach ${i + 1} succeeded`);
        return token;
      } catch (error) {
        console.error(`❌ Approach ${i + 1} failed:`, error);
        if (i === approaches.length - 1) {
          throw error; // Last approach failed, re-throw
        }
      }
    }

    throw new Error('All authentication approaches failed');
  }

  /**
   * Approach 1: Use manifest oauth2 configuration
   */
  private static async getTokenFromManifest(): Promise<string> {
    return new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ 
        interactive: true
      }, (token) => {
        if (chrome.runtime.lastError) {
          console.error('Manifest approach error:', chrome.runtime.lastError.message);
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        if (!token) {
          reject(new Error('No authentication token received from manifest'));
          return;
        }

        resolve(token);
      });
    });
  }

  /**
   * Approach 2: Use explicit scopes
   */
  private static async getTokenWithExplicitScopes(): Promise<string> {
    return new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ 
        interactive: true,
        scopes: this.SCOPES 
      }, (token) => {
        if (chrome.runtime.lastError) {
          console.error('Explicit scopes error:', chrome.runtime.lastError.message);
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        if (!token) {
          reject(new Error('No authentication token received with explicit scopes'));
          return;
        }

        resolve(token);
      });
    });
  }

  /**
   * Approach 3: Minimal request
   */
  private static async getTokenMinimal(): Promise<string> {
    return new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ 
        interactive: true
      }, (token) => {
        if (chrome.runtime.lastError) {
          console.error('Minimal approach error:', chrome.runtime.lastError.message);
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        if (!token) {
          reject(new Error('No authentication token received (minimal)'));
          return;
        }

        resolve(token);
      });
    });
  }

  /**
   * Fetch user information from Google API using access token
   */
  private static async fetchUserInfo(accessToken: string): Promise<GoogleUserInfo> {
    const response = await fetch(`${this.GOOGLE_USERINFO_URL}?access_token=${accessToken}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user info: ${response.status} ${response.statusText}`);
    }

    const userInfo = await response.json();
    
    // Validate required fields
    if (!userInfo.id || !userInfo.email || !userInfo.name) {
      throw new Error('Invalid user information received from Google');
    }

    return userInfo as GoogleUserInfo;
  }

  /**
   * Revoke authentication token
   */
  static async revokeToken(token: string): Promise<void> {
    try {
      // Remove token from Chrome's cache
      if (chrome.identity && chrome.identity.removeCachedAuthToken) {
        await new Promise<void>((resolve) => {
          chrome.identity.removeCachedAuthToken({ token }, () => {
            resolve();
          });
        });
      }

      // Revoke token with Google
      await fetch(`https://oauth2.googleapis.com/revoke?token=${token}`, {
        method: 'POST'
      });

      console.log('✅ Token revoked successfully');
    } catch (error) {
      console.error('❌ Failed to revoke token:', error);
      // Don't throw here as this is cleanup
    }
  }

  /**
   * Clear all cached tokens
   */
  static async clearAllTokens(): Promise<void> {
    try {
      if (chrome.identity && chrome.identity.clearAllCachedAuthTokens) {
        await new Promise<void>((resolve) => {
          chrome.identity.clearAllCachedAuthTokens(() => {
            resolve();
          });
        });
      }
      console.log('✅ All cached tokens cleared');
    } catch (error) {
      console.error('❌ Failed to clear cached tokens:', error);
    }
  }

  /**
   * Check if user is currently signed in (has valid token)
   */
  static async checkAuthStatus(): Promise<boolean> {
    try {
      const token = await new Promise<string | null>((resolve) => {
        chrome.identity.getAuthToken({ interactive: false }, (token) => {
          if (chrome.runtime.lastError) {
            resolve(null);
            return;
          }
          resolve(token || null);
        });
      });

      return !!token;
    } catch (error) {
      return false;
    }
  }
} 