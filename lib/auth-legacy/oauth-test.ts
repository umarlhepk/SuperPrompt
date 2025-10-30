/**
 * Simple OAuth Test - Verify Configuration
 */

export class OAuthTest {
  private static readonly CLIENT_ID = '122092267992-s0d4h4nfcdfbu8ptsqsutbj574tufh5a.apps.googleusercontent.com';
  private static readonly REDIRECT_URI = `https://${chrome.runtime.id}.chromiumapp.org/`;

  /**
   * Test OAuth configuration by building and checking the auth URL
   */
  static testConfiguration(): void {
    console.log('🔍 OAUTH CONFIGURATION TEST');
    console.log('==============================');
    
    // Check extension ID
    const extensionId = chrome.runtime.id;
    console.log('🆔 Extension ID:', extensionId);
    
    // Check manifest OAuth
    const manifest = chrome.runtime.getManifest();
    console.log('📄 Manifest OAuth:', manifest.oauth2);
    
    // Build auth URL
    const authUrl = this.buildAuthUrl();
    console.log('🌐 Auth URL:', authUrl);
    
    // Check if URL is valid
    try {
      new URL(authUrl);
      console.log('✅ Auth URL is valid');
    } catch (error) {
      console.error('❌ Auth URL is invalid:', error);
    }
    
    // Test the URL in a new tab (for debugging)
    console.log('🔗 Test this URL in browser:', authUrl);
    console.log('⚠️ Expected redirect URI in OAuth client:', this.REDIRECT_URI);
  }

  /**
   * Build the OAuth authorization URL
   */
  private static buildAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: this.CLIENT_ID,
      redirect_uri: this.REDIRECT_URI,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
      access_type: 'online',
      prompt: 'select_account'
    });
    
    return `https://accounts.google.com/oauth2/v2/auth?${params.toString()}`;
  }

  /**
   * Test if Chrome Identity API works
   */
  static async testChromeIdentity(): Promise<void> {
    console.log('🔍 Testing Chrome Identity API...');
    
    try {
      const token = await new Promise<string>((resolve, reject) => {
        chrome.identity.getAuthToken({
          interactive: false
        }, (token) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          if (!token) {
            reject(new Error('No token received'));
            return;
          }
          resolve(token);
        });
      });
      
      console.log('✅ Chrome Identity works! Token:', token.substring(0, 20) + '...');
    } catch (error) {
      console.log('⚠️ Chrome Identity failed:', error);
      console.log('🔄 This is why we need the fallback OAuth');
    }
  }
}

// Make it available globally for testing
(window as any).OAuthTest = OAuthTest; 