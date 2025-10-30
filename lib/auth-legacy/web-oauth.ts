/**
 * Web-based Google OAuth for Chrome Extensions
 * This approach uses standard OAuth 2.0 flow instead of Chrome Identity API
 * Works with any extension ID and is more reliable
 */

export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  verified_email: boolean;
}

export class WebOAuthManager {
  private static readonly GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
  private static readonly GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
  private static readonly GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';
  
  private static readonly SCOPES = [
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile'
  ];

  /**
   * Get the current extension ID dynamically
   */
  private static getExtensionId(): string {
    return chrome.runtime.id;
  }

  /**
   * Get the redirect URI for the current extension
   */
  private static getRedirectUri(): string {
    return `chrome-extension://${this.getExtensionId()}/oauth-callback.html`;
  }

  /**
   * Generate a secure random state parameter for CSRF protection
   */
  private static generateState(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Generate PKCE code verifier and challenge
   */
  private static async generatePKCE(): Promise<{ codeVerifier: string; codeChallenge: string }> {
    const codeVerifier = this.generateState();
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const codeChallenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    
    return { codeVerifier, codeChallenge };
  }

  /**
   * Start the OAuth flow by opening popup window
   */
  static async authenticate(clientId: string): Promise<{ accessToken: string; userInfo: GoogleUserInfo }> {
    try {
      console.log('🔐 Starting web-based OAuth flow...');
      
      // Generate PKCE parameters
      const { codeVerifier, codeChallenge } = await this.generatePKCE();
      const state = this.generateState();
      
      // Store PKCE parameters for later use
      await chrome.storage.local.set({
        oauth_code_verifier: codeVerifier,
        oauth_state: state
      });

      // Build authorization URL
      const authUrl = new URL(this.GOOGLE_AUTH_URL);
      authUrl.searchParams.set('client_id', clientId);
      authUrl.searchParams.set('redirect_uri', this.getRedirectUri());
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', this.SCOPES.join(' '));
      authUrl.searchParams.set('state', state);
      authUrl.searchParams.set('code_challenge', codeChallenge);
      authUrl.searchParams.set('code_challenge_method', 'S256');
      authUrl.searchParams.set('access_type', 'offline');
      authUrl.searchParams.set('prompt', 'consent');

      console.log('🌐 Opening OAuth popup...');

      // Open popup window
      const popup = window.open(
        authUrl.toString(),
        'google-oauth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      if (!popup) {
        throw new Error('Failed to open OAuth popup. Please check popup blocker settings.');
      }

      // Wait for callback
      const authorizationCode = await this.waitForCallback(popup, state);
      
      console.log('✅ Authorization code received');

      // Exchange code for tokens
      const accessToken = await this.exchangeCodeForToken(clientId, authorizationCode, codeVerifier);
      
      console.log('✅ Access token obtained');

      // Get user info
      const userInfo = await this.getUserInfo(accessToken);
      
      console.log('✅ User info fetched:', { email: userInfo.email, name: userInfo.name });

      // Cleanup
      await chrome.storage.local.remove(['oauth_code_verifier', 'oauth_state']);

      return { accessToken, userInfo };
    } catch (error) {
      console.error('❌ Web OAuth failed:', error);
      throw error;
    }
  }

  /**
   * Wait for OAuth callback in popup
   */
  private static waitForCallback(popup: Window, expectedState: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          reject(new Error('OAuth popup was closed by user'));
        }
      }, 1000);

      // Listen for the callback message
      const messageListener = (event: MessageEvent) => {
        if (event.origin !== `chrome-extension://${this.getExtensionId()}`) {
          return;
        }

        if (event.data.type === 'OAUTH_CALLBACK') {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageListener);
          popup.close();

          const { code, state, error } = event.data;

          if (error) {
            reject(new Error(`OAuth error: ${error}`));
            return;
          }

          if (state !== expectedState) {
            reject(new Error('Invalid state parameter - possible CSRF attack'));
            return;
          }

          if (!code) {
            reject(new Error('No authorization code received'));
            return;
          }

          resolve(code);
        }
      };

      window.addEventListener('message', messageListener);

      // Timeout after 5 minutes
      setTimeout(() => {
        clearInterval(checkClosed);
        window.removeEventListener('message', messageListener);
        popup.close();
        reject(new Error('OAuth timeout - popup did not complete within 5 minutes'));
      }, 5 * 60 * 1000);
    });
  }

  /**
   * Exchange authorization code for access token
   */
  private static async exchangeCodeForToken(
    clientId: string,
    authorizationCode: string,
    codeVerifier: string
  ): Promise<string> {
    const response = await fetch(this.GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        code: authorizationCode,
        code_verifier: codeVerifier,
        grant_type: 'authorization_code',
        redirect_uri: this.getRedirectUri(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`Token exchange failed: ${response.status} ${errorData}`);
    }

    const data = await response.json();
    
    if (!data.access_token) {
      throw new Error('No access token in response');
    }

    return data.access_token;
  }

  /**
   * Get user information using access token
   */
  private static async getUserInfo(accessToken: string): Promise<GoogleUserInfo> {
    const response = await fetch(`${this.GOOGLE_USERINFO_URL}?access_token=${accessToken}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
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
   * Revoke access token
   */
  static async revokeToken(accessToken: string): Promise<void> {
    try {
      await fetch(`https://oauth2.googleapis.com/revoke?token=${accessToken}`, {
        method: 'POST'
      });
      console.log('✅ Token revoked successfully');
    } catch (error) {
      console.error('❌ Failed to revoke token:', error);
      // Don't throw as this is cleanup
    }
  }
} 