import { supabase } from './supabase';
import { StorageManager } from './storage';

/**
 * Initialize Supabase session from chrome.storage
 * This ensures the Supabase client has access to the auth session
 * in contexts like popup and content scripts where it wasn't set during OAuth
 */
export async function initSupabaseSession(): Promise<boolean> {
  try {
    console.log('🔄 Initializing Supabase session from storage...');
    
    // Get session from chrome.storage
    const stored = await StorageManager.getAuthSession();
    
    if (!stored || !stored.accessToken) {
      console.log('ℹ️ No stored session found');
      return false;
    }
    
    // Check if token is expired
    if (stored.expiresAt && Date.now() >= stored.expiresAt) {
      console.warn('⚠️ Stored token is expired');
      return false;
    }
    
    // Set session in Supabase client
    const { error } = await supabase.auth.setSession({
      access_token: stored.accessToken,
      refresh_token: stored.refreshToken || ''
    });
    
    if (error) {
      console.error('❌ Failed to set Supabase session:', error);
      return false;
    }
    
    console.log('✅ Supabase session initialized successfully');
    console.log('👤 User:', stored.user.email);
    
    return true;
  } catch (error) {
    console.error('❌ Error initializing Supabase session:', error);
    return false;
  }
}

/**
 * Refresh token if expiring soon
 * Returns true if refresh was successful or not needed
 */
export async function ensureTokenFresh(): Promise<boolean> {
  try {
    const stored = await StorageManager.getAuthSession();
    
    if (!stored || !stored.expiresAt) {
      return false;
    }
    
    const timeUntilExpiry = stored.expiresAt - Date.now();
    const minutesUntilExpiry = timeUntilExpiry / 1000 / 60;
    
    // If token expires in more than 15 minutes, no refresh needed
    if (minutesUntilExpiry > 15) {
      console.log(`✅ Token is fresh (expires in ${minutesUntilExpiry.toFixed(1)} min)`);
      return true;
    }
    
    // Token expiring soon or expired, request refresh from background
    console.log(`🔄 Token expiring in ${minutesUntilExpiry.toFixed(1)} min, requesting refresh...`);
    
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: 'SUPABASE_REFRESH_TOKEN' },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('❌ Refresh request failed:', chrome.runtime.lastError);
            resolve(false);
            return;
          }
          
          if (response?.success) {
            console.log('✅ Token refreshed successfully');
            resolve(true);
          } else {
            console.error('❌ Token refresh failed:', response?.error);
            resolve(false);
          }
        }
      );
    });
  } catch (error) {
    console.error('❌ Error ensuring token freshness:', error);
    return false;
  }
}

