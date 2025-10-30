/**
 * Simple Chrome Identity Implementation
 * Based on official Supabase Chrome Extension documentation
 */

import { GoogleUserInfo } from './types';

// Use env var so dev / prod client IDs don't drift.
// The value is injected at build-time by wxt.config.ts.
const GOOGLE_CLIENT_ID = process.env.VITE_GOOGLE_CLIENT_ID as string;

export class SimpleChromeIdentity {
  private static readonly CLIENT_ID = GOOGLE_CLIENT_ID;

  /**
   * Authenticate using Chrome Identity API with ID token (Supabase method)
   */
  static async authenticate(): Promise<{ token: string; userInfo: GoogleUserInfo; idToken?: string }> {
    try {
      console.log('🔄 Starting simple Chrome Identity authentication...');
      
      const manifest = chrome.runtime.getManifest();
      console.log('📄 Manifest OAuth config:', manifest.oauth2);

      // Build auth URL for ID token (as per Supabase docs)
      const url = new URL('https://accounts.google.com/o/oauth2/auth');
      url.searchParams.set('client_id', this.CLIENT_ID);
      url.searchParams.set('response_type', 'id_token');
      url.searchParams.set('access_type', 'offline');
      url.searchParams.set('redirect_uri', `https://${chrome.runtime.id}.chromiumapp.org`);
      url.searchParams.set('scope', 'openid email profile');

      console.log('🌐 Auth URL:', url.href);

      // Launch web auth flow
      const redirectedTo = await new Promise<string>((resolve, reject) => {
        chrome.identity.launchWebAuthFlow({
          url: url.href,
          interactive: true,
        }, (redirectedTo) => {
          if (chrome.runtime.lastError) {
            console.error('❌ Chrome Identity error:', chrome.runtime.lastError.message);
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          
          if (!redirectedTo) {
            reject(new Error('No redirect URL received'));
            return;
          }
          
          console.log('✅ Redirected to:', redirectedTo);
          resolve(redirectedTo);
        });
      });

      // Extract ID token from URL
      const redirectUrl = new URL(redirectedTo);
      const params = new URLSearchParams(redirectUrl.hash.substring(1)); // Remove # from hash
      const idToken = params.get('id_token');
      const accessToken = params.get('access_token');

      console.log('🔍 URL params:', {
        hash: redirectUrl.hash,
        idToken: idToken ? 'Found' : 'Missing',
        accessToken: accessToken ? 'Found' : 'Missing'
      });

      if (!idToken && !accessToken) {
        throw new Error('No tokens found in redirect URL');
      }

      // Use ID token to get user info (decode JWT)
      let userInfo: GoogleUserInfo;
      
      if (idToken) {
        // Decode ID token to get user info
        userInfo = this.decodeIdToken(idToken);
        console.log('✅ User info from ID token:', { email: userInfo.email, name: userInfo.name });
      } else if (accessToken) {
        // Fallback to access token
        userInfo = await this.fetchUserInfoWithAccessToken(accessToken);
        console.log('✅ User info from access token:', { email: userInfo.email, name: userInfo.name });
      } else {
        throw new Error('No valid token available');
      }

      return { 
        token: (accessToken || idToken) as string, 
        userInfo, 
        idToken: idToken || undefined
      };

    } catch (error) {
      console.error('❌ Simple Chrome Identity failed:', error);
      throw error;
    }
  }

  /**
   * Decode ID token to extract user information
   */
  private static decodeIdToken(idToken: string): GoogleUserInfo {
    try {
      // Split JWT token
      const parts = idToken.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid ID token format');
      }

      // Decode payload (base64url)
      const payload = parts[1];
      const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
      
      console.log('🔍 Decoded ID token:', decoded);

      return {
        id: decoded.sub || '',
        email: decoded.email || '',
        name: decoded.name || '',
        given_name: decoded.given_name || '',
        family_name: decoded.family_name || '',
        picture: decoded.picture || null,
        verified_email: decoded.email_verified || false
      };
    } catch (error) {
      console.error('❌ Failed to decode ID token:', error);
      throw new Error('Failed to decode ID token');
    }
  }

  /**
   * Fetch user info using access token
   */
  private static async fetchUserInfoWithAccessToken(accessToken: string): Promise<GoogleUserInfo> {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user info: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  }

  /**
   * Test the Chrome Identity API configuration
   */
  static async testConfiguration(): Promise<void> {
    console.log('🔍 SIMPLE CHROME IDENTITY TEST');
    console.log('===============================');
    
    const manifest = chrome.runtime.getManifest();
    console.log('🆔 Extension ID:', chrome.runtime.id);
    console.log('📄 Manifest oauth2:', manifest.oauth2);
    console.log('🔗 Expected redirect URI:', `https://${chrome.runtime.id}.chromiumapp.org/`);
    
    // Test basic Chrome Identity availability
    if (typeof chrome?.identity?.launchWebAuthFlow === 'function') {
      console.log('✅ Chrome Identity API available');
    } else {
      console.error('❌ Chrome Identity API not available');
    }

    // Build and test auth URL
    const url = new URL('https://accounts.google.com/o/oauth2/auth');
    url.searchParams.set('client_id', this.CLIENT_ID);
    url.searchParams.set('response_type', 'id_token');
    url.searchParams.set('redirect_uri', `https://${chrome.runtime.id}.chromiumapp.org`);
    url.searchParams.set('scope', 'openid email profile');
    
    console.log('🌐 Test this URL manually:', url.href);
    console.log('⚠️ Required in OAuth client redirect URIs:', `https://${chrome.runtime.id}.chromiumapp.org/`);
  }
} 