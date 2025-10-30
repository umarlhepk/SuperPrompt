/**
 * Fallback OAuth Implementation
 * Bypasses Chrome Identity API and uses direct OAuth flow
 */

import { GoogleUserInfo } from './types';

const GOOGLE_CLIENT_ID = process.env.VITE_GOOGLE_CLIENT_ID as string;

export class FallbackOAuth {
  private static readonly CLIENT_ID = GOOGLE_CLIENT_ID;
  private static readonly REDIRECT_URI = `https://${chrome.runtime.id}.chromiumapp.org`;
  private static readonly SCOPES = [
    'openid',
    'email',
    'profile'
  ].join(' ');

  /**
   * Start OAuth flow using implicit grant (token/id_token) to avoid client_secret exchange
   */
  static async authenticate(): Promise<{ token: string; userInfo: GoogleUserInfo }> {
    try {
      console.log('🔄 Starting fallback OAuth implicit flow...');
      console.log('🆔 Client ID:', this.CLIENT_ID);
      console.log('🔗 Redirect URI:', this.REDIRECT_URI);
      
      // Build auth URL
      const authUrl = this.buildAuthUrl();
      console.log('🌐 Opening auth URL:', authUrl);
      
      // Launch web auth flow
      const responseUrl = await new Promise<string>((resolve, reject) => {
        chrome.identity.launchWebAuthFlow({
          url: authUrl,
          interactive: true
        }, (redirectedTo) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          if (!redirectedTo) {
            reject(new Error('No response URL'));
            return;
          }
          resolve(redirectedTo);
        });
      });

      console.log('✅ Response URL:', responseUrl);

      // Extract token from hash fragment
      const url = new URL(responseUrl);
      const hashParams = new URLSearchParams(url.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const idToken = hashParams.get('id_token');
      const error = hashParams.get('error');

      if (error) {
        throw new Error(`OAuth error: ${error}`);
      }

      if (!accessToken && !idToken) {
        throw new Error('No access token or id token returned');
      }

      let userInfo: GoogleUserInfo;
      if (idToken) {
        userInfo = this.decodeIdToken(idToken);
      } else if (accessToken) {
        userInfo = await this.fetchUserInfo(accessToken);
      } else {
        throw new Error('Unable to obtain user info');
      }

      console.log('✅ User info fetched:', { email: userInfo.email, name: userInfo.name });

      return { token: accessToken || idToken as string, userInfo };
    } catch (error) {
      console.error('❌ Fallback OAuth implicit flow failed:', error);
      throw error;
    }
  }

  /** Build auth URL */
  private static buildAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: this.CLIENT_ID,
      redirect_uri: this.REDIRECT_URI,
      response_type: 'token id_token',
      scope: this.SCOPES,
      nonce: Math.random().toString(36).substring(2),
      prompt: 'select_account'
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  private static decodeIdToken(idToken: string): GoogleUserInfo {
    const parts = idToken.split('.');
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return {
      id: payload.sub || '',
      email: payload.email || '',
      name: payload.name || '',
      given_name: payload.given_name || '',
      family_name: payload.family_name || '',
      picture: payload.picture || null,
      verified_email: payload.email_verified || false
    };
  }

  private static async fetchUserInfo(token: string): Promise<GoogleUserInfo> {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
      throw new Error('Failed to fetch userinfo');
    }
    return await response.json();
  }
} 