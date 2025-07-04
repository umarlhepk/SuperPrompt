import { StorageManager } from './storage';
import { supabase } from './supabase';
import { AuthSession } from './types';

export class AuthDebugger {
  /**
   * Comprehensive auto-logout troubleshooting
   */
  static async diagnoseAutoLogout(): Promise<void> {
    console.log('🔍 === AUTO-LOGOUT DIAGNOSTIC STARTING ===');
    
    try {
      // 1. Check storage session
      console.log('📁 1. Checking stored session...');
      const storedSession = await StorageManager.getAuthSession();
      if (storedSession) {
        console.log('✅ Found stored session:', {
          hasUser: !!storedSession.user,
          userEmail: storedSession.user?.email,
          hasAccessToken: !!storedSession.accessToken,
          hasRefreshToken: !!storedSession.refreshToken,
          expiresAt: new Date(storedSession.expiresAt),
          timeUntilExpiry: Math.round((storedSession.expiresAt - Date.now()) / 60000) + ' minutes',
          isExpired: Date.now() > storedSession.expiresAt
        });
      } else {
        console.log('❌ No stored session found');
      }

      // 2. Check Supabase client session
      console.log('🔗 2. Checking Supabase client session...');
      const { data: { session: supaSession }, error } = await supabase.auth.getSession();
      if (error) {
        console.error('❌ Supabase session error:', error);
      } else if (supaSession) {
        console.log('✅ Found Supabase session:', {
          hasUser: !!supaSession.user,
          userEmail: supaSession.user?.email,
          hasAccessToken: !!supaSession.access_token,
          hasRefreshToken: !!supaSession.refresh_token,
          expiresAt: new Date((supaSession.expires_at || 0) * 1000),
          timeUntilExpiry: Math.round(((supaSession.expires_at || 0) * 1000 - Date.now()) / 60000) + ' minutes',
          isExpired: (supaSession.expires_at || 0) * 1000 < Date.now()
        });
      } else {
        console.log('❌ No Supabase session found');
      }

      // 3. Check Chrome storage directly
      console.log('🔧 3. Checking Chrome storage directly...');
      const chromeStorageData = await new Promise<any>((resolve) => {
        chrome.storage.local.get(null, resolve);
      });
      console.log('📦 Chrome storage keys:', Object.keys(chromeStorageData));
      if (chromeStorageData.auth_session) {
        console.log('✅ Found auth_session in Chrome storage');
      } else {
        console.log('❌ No auth_session in Chrome storage');
      }

      // 4. Test background script communication
      console.log('💌 4. Testing background script communication...');
      try {
        const bgResponse = await new Promise<any>((resolve, reject) => {
          chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, (resp) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
            } else {
              resolve(resp);
            }
          });
        });
        
        if (bgResponse?.success) {
          console.log('✅ Background script returned valid session');
        } else {
          console.log('❌ Background script returned:', bgResponse);
        }
      } catch (error) {
        console.error('❌ Background script communication failed:', error);
      }

      // 5. Check service worker state
      console.log('⚙️ 5. Checking service worker state...');
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          console.log('✅ Service worker registered, state:', registration.active?.state);
        } else {
          console.log('❌ No service worker registration found');
        }
      }

      // 6. Check for Supabase auth state listener
      console.log('👂 6. Setting up auth state listener for monitoring...');
      supabase.auth.onAuthStateChange((event, session) => {
        console.log('🔄 SUPABASE AUTH EVENT:', event, {
          hasSession: !!session,
          userEmail: session?.user?.email,
          timestamp: new Date().toISOString()
        });
        
        if (event === 'TOKEN_REFRESHED') {
          console.log('🔄 Token refreshed, new expiry:', new Date((session?.expires_at || 0) * 1000));
        } else if (event === 'SIGNED_OUT') {
          console.log('🚪 User signed out detected');
          this.logLogoutCause();
        }
      });

      console.log('✅ === AUTO-LOGOUT DIAGNOSTIC COMPLETE ===');
      
    } catch (error) {
      console.error('❌ Diagnostic failed:', error);
    }
  }

  /**
   * Start continuous monitoring
   */
  static startMonitoring(): void {
    console.log('👀 Starting continuous auth monitoring...');
    
    const monitorInterval = setInterval(async () => {
      try {
        const stored = await StorageManager.getAuthSession();
        const { data: { session: supaSession } } = await supabase.auth.getSession();
        
        const now = Date.now();
        const storageValid = stored && stored.expiresAt > now;
        const supabaseValid = supaSession && (supaSession.expires_at || 0) * 1000 > now;
        
        console.log('📊 Auth Monitor:', {
          timestamp: new Date().toISOString(),
          storageValid,
          supabaseValid,
          synchronized: storageValid === supabaseValid,
          storageExpiry: stored ? new Date(stored.expiresAt) : 'none',
          supabaseExpiry: supaSession ? new Date((supaSession.expires_at || 0) * 1000) : 'none'
        });
        
        // Alert on desync
        if (storageValid !== supabaseValid) {
          console.warn('⚠️ AUTH DESYNC DETECTED!', {
            storageValid,
            supabaseValid,
            action: 'investigating...'
          });
          
          if (supabaseValid && !storageValid) {
            console.log('🔄 Supabase has session but storage doesn\'t, syncing...');
            // Auto-sync from Supabase to storage
            const newSession = {
              user: {
                id: supaSession!.user.id,
                customer_id: stored?.user?.customer_id || '',
                email: supaSession!.user.email || '',
                full_name: supaSession!.user.user_metadata?.full_name || supaSession!.user.email || '',
                avatar_url: supaSession!.user.user_metadata?.avatar_url || null,
                google_id: supaSession!.user.id,
                created_at: supaSession!.user.created_at,
                updated_at: new Date().toISOString()
              },
              accessToken: supaSession!.access_token,
              refreshToken: supaSession!.refresh_token,
              expiresAt: (supaSession!.expires_at || 0) * 1000
            } as AuthSession;
            
            await StorageManager.setAuthSession(newSession);
            console.log('✅ Re-synced session from Supabase to storage');
          }
        }
        
      } catch (error) {
        console.error('❌ Monitor check failed:', error);
      }
    }, 30000); // Check every 30 seconds
    
    // Store interval ID globally for cleanup
    (window as any).authMonitorInterval = monitorInterval;
    
    console.log('✅ Auth monitoring started (30s intervals)');
    console.log('To stop: clearInterval(window.authMonitorInterval)');
  }

  /**
   * Stop monitoring
   */
  static stopMonitoring(): void {
    if ((window as any).authMonitorInterval) {
      clearInterval((window as any).authMonitorInterval);
      delete (window as any).authMonitorInterval;
      console.log('🛑 Auth monitoring stopped');
    }
  }

  /**
   * Log potential logout causes
   */
  static logLogoutCause(): void {
    console.log('🕵️ Investigating logout cause...');
    
    setTimeout(async () => {
      const causes = [];
      
      // Check if storage was cleared
      const stored = await StorageManager.getAuthSession();
      if (!stored) {
        causes.push('Storage session cleared');
      }
      
      // Check if Supabase session was cleared
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        causes.push('Supabase session cleared');
      }
      
      // Check Chrome storage directly
      const chromeData = await new Promise<any>((resolve) => {
        chrome.storage.local.get('auth_session', resolve);
      });
      if (!chromeData.auth_session) {
        causes.push('Chrome storage auth_session missing');
      }
      
      console.log('🔍 Potential logout causes:', causes.length ? causes : ['Unknown cause']);
    }, 1000);
  }

  /**
   * Force refresh token test
   */
  static async testTokenRefresh(): Promise<void> {
    console.log('🔄 Testing token refresh...');
    
    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error('❌ Token refresh failed:', error);
      } else {
        console.log('✅ Token refresh successful:', {
          newExpiry: new Date((data.session?.expires_at || 0) * 1000),
          hasNewTokens: !!(data.session?.access_token && data.session?.refresh_token)
        });
      }
    } catch (error) {
      console.error('❌ Token refresh error:', error);
    }
  }

  /**
   * Test session persistence across page reloads
   */
  static async testSessionPersistence(): Promise<void> {
    console.log('💾 Testing session persistence...');
    
    const beforeReload = await StorageManager.getAuthSession();
    console.log('Before reload:', !!beforeReload);
    
    // Simulate what happens on extension reload
    const testSession = beforeReload;
    if (testSession) {
      await StorageManager.clearAuthSession();
      await new Promise(resolve => setTimeout(resolve, 100));
      await StorageManager.setAuthSession(testSession);
      
      const afterRestore = await StorageManager.getAuthSession();
      console.log('After restore:', !!afterRestore);
      console.log('Session matches:', JSON.stringify(testSession) === JSON.stringify(afterRestore));
    }
  }
}

// Auto-start diagnostics in development
if (import.meta.env.DEV) {
  console.log('🚀 Auto-starting auth diagnostics in development mode');
  setTimeout(() => AuthDebugger.diagnoseAutoLogout(), 2000);
}

// Export for manual use
(window as any).AuthDebugger = AuthDebugger; 