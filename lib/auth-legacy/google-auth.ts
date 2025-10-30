import { GoogleUserInfo } from './types';

/**
 * Google OAuth Manager for Chrome Extensions
 * Handles Google authentication using Chrome Identity API
 */
export class GoogleAuthManager {
  private static readonly GOOGLE_API_BASE = 'https://www.googleapis.com/oauth2/v2';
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
   * Authenticate user with Google using Chrome Identity API
   */
  static async authenticate(): Promise<{ token: string; userInfo: GoogleUserInfo }> {
    if (!this.isAvailable()) {
      throw new Error('Chrome Identity API is not available');
    }

    try {
      console.log('🔑 Starting Google authentication...');
      
      // Get access token from Chrome Identity API
      const accessToken = await this.getAuthToken();
      console.log('✅ Access token obtained');

      // Fetch user information from Google API
      const userInfo = await this.fetchUserInfo(accessToken);
      console.log('✅ User info fetched:', { email: userInfo.email, name: userInfo.name });

      return { token: accessToken, userInfo };
    } catch (error) {
      console.error('❌ Google authentication failed:', error);
      throw new Error(`Authentication failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get OAuth token using Chrome Identity API (automatic flow)
   */
  private static async getAuthToken(): Promise<string> {
    return new Promise((resolve, reject) => {
      chrome.identity.getAuthToken({ 
        interactive: true,
        scopes: this.SCOPES 
      }, (token) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        if (!token) {
          reject(new Error('No authentication token received'));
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
    const response = await fetch(`${this.GOOGLE_API_BASE}/userinfo?access_token=${accessToken}`, {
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
} 