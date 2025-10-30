/**
 * Debug OAuth implementation to diagnose Chrome Identity API issues
 */

export class DebugOAuth {
  static async diagnoseOAuthSetup(): Promise<void> {
    console.log('🔍 OAUTH DIAGNOSTIC STARTING...');
    
    // 1. Check Chrome Identity API availability
    console.log('1️⃣ Chrome Identity API Check:');
    console.log('- chrome object:', typeof chrome);
    console.log('- chrome.identity:', typeof chrome?.identity);
    console.log('- getAuthToken:', typeof chrome?.identity?.getAuthToken);
    
    // 2. Check extension environment
    console.log('2️⃣ Extension Environment:');
    console.log('- Extension ID:', chrome?.runtime?.id);
    console.log('- Manifest version:', chrome?.runtime?.getManifest?.()?.manifest_version);
    
    // 3. Check manifest OAuth configuration
    const manifest = chrome?.runtime?.getManifest?.();
    console.log('3️⃣ Manifest OAuth Configuration:');
    console.log('- oauth2:', manifest?.oauth2);
    console.log('- client_id:', manifest?.oauth2?.client_id);
    console.log('- scopes:', manifest?.oauth2?.scopes);
    
    // 4. Check permissions
    console.log('4️⃣ Permissions:');
    console.log('- permissions:', manifest?.permissions);
    
    // 5. Test Chrome Identity API call with detailed error logging
    console.log('5️⃣ Testing Chrome Identity API...');
    
    try {
      await this.testChromeIdentity();
    } catch (error) {
      console.error('❌ Chrome Identity test failed:', error);
    }
  }
  
  private static async testChromeIdentity(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log('🔄 Calling chrome.identity.getAuthToken...');
      
      // First try non-interactive to see if we get a different error
      chrome.identity.getAuthToken({ 
        interactive: false
      }, (token) => {
        if (chrome.runtime.lastError) {
          console.log('⚠️ Non-interactive error:', chrome.runtime.lastError.message);
        } else if (token) {
          console.log('✅ Non-interactive token received:', token.substring(0, 20) + '...');
          resolve();
          return;
        }
        
        // Now try interactive
        console.log('🔄 Trying interactive auth...');
        chrome.identity.getAuthToken({ 
          interactive: true
        }, (token) => {
          if (chrome.runtime.lastError) {
            console.error('❌ Interactive error:', chrome.runtime.lastError.message);
            console.error('❌ Error object:', chrome.runtime.lastError);
            reject(new Error(chrome.runtime.lastError.message));
            return;
          }
          
          if (!token) {
            console.error('❌ No token received');
            reject(new Error('No token received'));
            return;
          }
          
          console.log('✅ Interactive token received:', token.substring(0, 20) + '...');
          resolve();
        });
      });
    });
  }
  
  /**
   * Test with explicit scopes
   */
  static async testWithExplicitScopes(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log('🔄 Testing with explicit scopes...');
      
      chrome.identity.getAuthToken({
        interactive: true,
        scopes: [
          'https://www.googleapis.com/auth/userinfo.email',
          'https://www.googleapis.com/auth/userinfo.profile'
        ]
      }, (token) => {
        if (chrome.runtime.lastError) {
          console.error('❌ Explicit scopes error:', chrome.runtime.lastError.message);
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        
        if (!token) {
          reject(new Error('No token received with explicit scopes'));
          return;
        }
        
        console.log('✅ Token received with explicit scopes:', token.substring(0, 20) + '...');
        resolve();
      });
    });
  }
} 