import { defineBackground } from 'wxt/sandbox';
import { SyncService } from '../lib/background';
import {
  supabase,
  ensureCustomerRecord,
  SupabaseAuthUser
} from '../lib/supabase';
import { StorageManager } from '../lib/storage';
import { NotificationAutomation } from '../lib/services/notification-automation';
// Remove Supabase imports and disable auth functionality temporarily
// import { signInWithGoogle, signOut, debugAuth } from '../lib/auth/authUtils';

// Helper function to check if a URL is from an enabled platform
async function isEnabledPlatform(url: string): Promise<boolean> {
  if (!url) return false;

  try {
    // Get platforms from storage
    const result = await chrome.storage.local.get('integrations-storage');
    if (!result || !result['integrations-storage']) {
      return false;
    }

    // Parse the stored state
    const state = JSON.parse(result['integrations-storage'] || '{}');
    if (!state || !state.state || !state.state.platforms) {
      return false;
    }

    // Get the hostname from the URL
    const hostname = new URL(url).hostname;

    // Check if any platform with this hostname is enabled
    return state.state.platforms.some((platform: any) => {
      if (!platform.enabled) return false;

      try {
        const platformHostname = new URL(platform.url).hostname;
        return hostname.includes(platformHostname) || platformHostname.includes(hostname);
      } catch (e) {
        return false;
      }
    });
  } catch (error) {
    console.error('Error checking if platform is enabled:', error);
    return false;
  }
}

// Function to update the extension icon based on site status
async function updateExtensionIcon(tabId: number, url: string) {
  try {
    if (!url || !url.startsWith('http')) return;

    const isEnabled = await isEnabledPlatform(url);

    // Set the icon based on whether the site is enabled
    await chrome.action.setIcon({
      tabId,
      path: {
        16: isEnabled ? 'icon/icon-enabled-16.png' : 'icon/16.png',
        32: isEnabled ? 'icon/icon-enabled-32.png' : 'icon/32.png',
        48: isEnabled ? 'icon/icon-enabled-48.png' : 'icon/48.png',
        128: isEnabled ? 'icon/icon-enabled-128.png' : 'icon/128.png'
      }
    });
  } catch (error) {
    console.error('Error updating extension icon:', error);
  }
}

export default defineBackground(() => {
  console.log('Background script loaded');

  // Initialize services
  const syncService = new SyncService();
  syncService.init();

  // Setup notification automation
  NotificationAutomation.setupAutomation();

  // Listen for installation
  chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      console.log('Extension installed');

      // Open the welcome page
      chrome.tabs.create({
        url: chrome.runtime.getURL('entrypoints/popup/index.html')
      });
    } else if (details.reason === 'update') {
      console.log('Extension updated');
    }
  });

  // Listen for tab updates to check if we're on an enabled platform
  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
      await updateExtensionIcon(tabId, tab.url);

      // Let the content script know if this platform is enabled
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'PLATFORM_STATUS_UPDATE',
          enabled: await isEnabledPlatform(tab.url)
        }, () => {
          // Silently ignore errors (tab might be closed or content script not loaded)
          if (chrome.runtime.lastError) {
            // Suppress unchecked runtime.lastError warnings
          }
        });
      } catch (error) {
        // Content script may not be loaded yet, which is fine
      }
    }
  });

  // Listen for tab activation to update icon
  chrome.tabs.onActivated.addListener(async (activeInfo) => {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab?.url) {
      await updateExtensionIcon(activeInfo.tabId, tab.url);
    }
  });

  // Listen for messages from content scripts and popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // Handle different message types
    if (message.type === 'CHECK_PLATFORM_STATUS') {
      const tab = sender.tab;
      if (tab && tab.url) {
        // Check if platform is enabled
        isEnabledPlatform(tab.url)
          .then(enabled => {
            console.log(`Platform status check for ${tab.url}: ${enabled ? 'enabled' : 'disabled'}`);
            sendResponse({ enabled });
          })
          .catch(error => {
            console.error('Error checking platform status:', error);
            sendResponse({ enabled: false });
          });
        return true; // Indicates we'll respond asynchronously
      } else {
        sendResponse({ enabled: false });
      }
      return true; // Keep the message channel open for async response
    }

    // Handle OPEN_PROMPT_REFINEMENT message
    if (message.type === 'OPEN_PROMPT_REFINEMENT') {
      // Forward the message to the active tab's content script
      chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        if (tabs.length > 0 && tabs[0]?.id) {
          try {
            // First, try to inject the content script if not already present
            // This ensures our refinement UI will work even if the content script wasn't already loaded
            try {
              await chrome.scripting.executeScript({
                target: { tabId: tabs[0].id },
                files: ['entrypoints/prompt-refinement.content.js']
              });
              console.log('Injected prompt-refinement content script');
            } catch (err) {
              // Script might already be injected, which is fine
              console.log('Content script might already be injected:', err);
            }

            // Now send the message to open the refinement UI
            chrome.tabs.sendMessage(tabs[0].id, {
              type: 'OPEN_PROMPT_REFINEMENT',
              initialText: message.initialText || ''
            }, (response) => {
              if (chrome.runtime.lastError) {
                console.error('Error opening prompt refinement:', chrome.runtime.lastError);
              } else {
                console.log('Prompt refinement opened successfully:', response);
              }
            });
          } catch (error) {
            console.error('Error handling OPEN_PROMPT_REFINEMENT:', error);
          }
        }
      });
      sendResponse({ success: true });
      return true;
    }

    // Handle REFINE_PROMPT message
    if (message.type === 'REFINE_PROMPT') {
      handleRefinePrompt(message.prompt, sendResponse);
      return true; // Keep the message channel open for async response
    }

    // Handle SUPERPROMPT_OPTIMIZE message - NEW SuperPrompt Engine
    if (message.type === 'SUPERPROMPT_OPTIMIZE') {
      handleSuperPromptOptimize(message.prompt, message.options || {}, sendResponse);
      return true; // Keep the message channel open for async response
    }

    // Handle SUBMIT_PROMPT message
    if (message.type === 'SUBMIT_PROMPT') {
      console.log('Final prompt submitted:', message.prompt);
      // Here you would typically send the prompt to your AI service
      // or store it for later use
      sendResponse({ success: true });
      return true;
    }

    // Get current tab's URL
    else if (message.type === 'GET_CURRENT_TAB_INFO') {
      handleGetCurrentTabInfo(sendResponse);
      return true; // Keep the message channel open for the async response
    }

    // Handle Supabase sign in
    else if (message.type === 'SUPABASE_SIGN_IN') {
      handleSupabaseSignIn(sendResponse);
      return true;
    }

    // Handle Supabase get session
    else if (message.type === 'SUPABASE_GET_SESSION' || message.type === 'GET_SESSION') {
      handleSupabaseGetSession(sendResponse);
      return true;
    }

    // Handle Supabase sign out
    else if (message.type === 'SUPABASE_SIGN_OUT') {
      handleSupabaseSignOut(sendResponse);
      return true;
    }

    // Handle session recovery
    else if (message.type === 'RECOVER_SESSION') {
      handleSessionRecovery(sendResponse);
      return true;
    }

    // Handle token refresh request
    else if (message.type === 'SUPABASE_REFRESH_TOKEN') {
      handleTokenRefresh(sendResponse);
      return true;
    }

    // Handle session sync from website (cross-platform sync)
    else if (message.type === 'SYNC_SESSION_FROM_WEBSITE') {
      handleSyncSessionFromWebsite(message.session, sendResponse);
      return true;
    }

    // Handle session request for website (extension → website sync)
    else if (message.type === 'GET_SESSION_FOR_WEBSITE') {
      handleGetSessionForWebsite(sendResponse);
      return true;
    }
  });

  // Handle platform status check
  async function handleCheckPlatformStatus(url: string, sendResponse: (response: any) => void) {
    try {
      const enabled = await isEnabledPlatform(url);
      sendResponse({ enabled });
    } catch (error) {
      console.error('Error checking platform status:', error);
      sendResponse({ enabled: false, error: 'Error checking platform status' });
    }
  }

  // Handle getting current tab info
  async function handleGetCurrentTabInfo(sendResponse: (response: any) => void) {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length > 0 && tabs[0].id) {
        const tab = tabs[0];
        sendResponse({
          success: true,
          tab: {
            id: tab.id,
            url: tab.url,
            title: tab.title,
            favIconUrl: tab.favIconUrl
          }
        });
      } else {
        sendResponse({ success: false, error: 'No active tab found' });
      }
    } catch (error) {
      console.error('Error getting current tab:', error);
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error getting tab info'
      });
    }
  }

  // ---------- Supabase Auth bootstrap ----------

  // Track when a session operation is in progress to prevent race conditions
  let sessionOperationInProgress = false;

  // Restore session (if any) into Supabase client, then listen for changes
  (async () => {
    try {
      sessionOperationInProgress = true;
      const stored = await StorageManager.getAuthSession();
      if (stored && stored.accessToken) {
        await supabase.auth.setSession({
          access_token: stored.accessToken,
          refresh_token: stored.refreshToken || ''
        });
      }
      sessionOperationInProgress = false;

      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('🔄 Supabase auth state changed:', event, !!session);

        if (session) {
          // Get existing customer record if we have one
          let customerId = '';
          try {
            const existing = await StorageManager.getAuthSession();
            customerId = existing?.user?.customer_id || '';
          } catch (e) {
            console.warn('Could not get existing customer ID:', e);
          }

          // Build lightweight session object for storage
          const newSession = {
            user: {
              id: session.user.id,
              customer_id: customerId,
              email: session.user.email || '',
              full_name:
                session.user.user_metadata?.full_name || session.user.email || '',
              avatar_url: session.user.user_metadata?.avatar_url || null,
              google_id: session.user.id,
              created_at: session.user.created_at,
              updated_at: new Date().toISOString()
            },
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
            expiresAt: (session.expires_at || 0) * 1000
          } as any;

          await StorageManager.setAuthSession(newSession);
          console.log('✅ Session updated and stored');
        } else {
          await StorageManager.clearAuthSession();
          console.log('🚪 Session cleared');
        }
      });

      // Set up automatic token refresh check every 60 seconds (more frequent)
      const refreshInterval = setInterval(async () => {
        // Skip if a session operation is already in progress to avoid race conditions
        if (sessionOperationInProgress) {
          console.log('⏳ Skipping refresh check - session operation in progress');
          return;
        }

        try {
          const stored = await StorageManager.getAuthSession();
          const { data: { session: supaSession } } = await supabase.auth.getSession();

          // Check for session desync first
          if (stored && !supaSession) {
            console.warn('⚠️ Storage has session but Supabase doesn\'t - attempting restoration...');
            try {
              await supabase.auth.setSession({
                access_token: stored.accessToken,
                refresh_token: stored.refreshToken || ''
              });
              console.log('✅ Restored Supabase session from storage');
            } catch (restoreError) {
              console.error('❌ Failed to restore session, clearing storage:', restoreError);
              await StorageManager.clearAuthSession();
            }
          } else if (!stored && supaSession) {
            console.warn('⚠️ Supabase has session but storage doesn\'t - syncing...');
            const newSession = {
              user: {
                id: supaSession.user.id,
                customer_id: '',
                email: supaSession.user.email || '',
                full_name: supaSession.user.user_metadata?.full_name || supaSession.user.email || '',
                avatar_url: supaSession.user.user_metadata?.avatar_url || null,
                google_id: supaSession.user.id,
                created_at: supaSession.user.created_at,
                updated_at: new Date().toISOString()
              },
              accessToken: supaSession.access_token,
              refreshToken: supaSession.refresh_token,
              expiresAt: (supaSession.expires_at || 0) * 1000
            } as any;
            await StorageManager.setAuthSession(newSession);
            console.log('✅ Synced session from Supabase to storage');
          }

          // Now check for token refresh needs
          if (stored && stored.expiresAt) {
            const timeUntilExpiry = stored.expiresAt - Date.now();
            // Refresh if expiring within 15 minutes (increased buffer)
            if (timeUntilExpiry < 15 * 60 * 1000 && timeUntilExpiry > 0) {
              console.log('🔄 Token expiring in', Math.round(timeUntilExpiry / 60000), 'minutes, refreshing...');

              const { data, error } = await supabase.auth.refreshSession(
                stored.refreshToken ? { refresh_token: stored.refreshToken } : undefined
              );

              if (error) {
                console.error('❌ Token refresh failed:', error);

                // ✅ FIX: Only clear session if refresh token is actually invalid
                // Don't clear on network errors or temporary issues
                const isRefreshTokenInvalid =
                  error.message?.includes('refresh_token') ||
                  error.message?.includes('invalid') ||
                  error.message?.includes('expired') ||
                  error.status === 401 ||
                  error.status === 403;

                if (isRefreshTokenInvalid) {
                  console.log('🚪 Refresh token invalid, clearing session');
                  await StorageManager.clearAuthSession();
                } else {
                  // Network error or temporary issue - keep session for retry
                  console.warn('⚠️ Temporary refresh error, will retry on next interval');
                  console.warn('⚠️ Error details:', error.message || error);
                }
              } else {
                console.log('✅ Token refreshed successfully, new expiry:', new Date(data.session?.expires_at! * 1000));
                // Update storage with new tokens
                const updatedSession = {
                  ...stored,
                  accessToken: data.session!.access_token,
                  refreshToken: data.session!.refresh_token,
                  expiresAt: (data.session!.expires_at || 0) * 1000
                };
                await StorageManager.setAuthSession(updatedSession);
              }
            } else if (timeUntilExpiry <= 0) {
              console.log('⏰ Token already expired, attempting refresh...');
              try {
                const { data, error } = await supabase.auth.refreshSession(
                  stored.refreshToken ? { refresh_token: stored.refreshToken } : undefined
                );
                if (error || !data.session) {
                  // ✅ FIX: Only clear if refresh token is invalid, not on network errors
                  const isRefreshTokenInvalid =
                    error?.message?.includes('refresh_token') ||
                    error?.message?.includes('invalid') ||
                    error?.status === 401 ||
                    error?.status === 403;

                  if (isRefreshTokenInvalid) {
                    console.log('🚪 Refresh token invalid, clearing session');
                    await StorageManager.clearAuthSession();
                  } else {
                    console.warn('⚠️ Temporary error refreshing expired token, will retry');
                  }
                } else {
                  console.log('✅ Successfully refreshed expired token');
                  // Update storage with new tokens
                  const updatedSession = {
                    ...stored,
                    accessToken: data.session.access_token,
                    refreshToken: data.session.refresh_token,
                    expiresAt: (data.session.expires_at || 0) * 1000
                  };
                  await StorageManager.setAuthSession(updatedSession);
                }
              } catch (error: any) {
                console.warn('⚠️ Exception during expired token refresh:', error?.message);
                // Don't clear on exceptions (network errors, etc.)
              }
            }
          }
        } catch (error) {
          console.error('❌ Auto-refresh check failed:', error);
        }
      }, 60 * 1000); // Every 60 seconds (increased frequency)

      // Note: Service workers don't support beforeunload
      // Interval will be cleared when service worker is terminated
    } catch (err) {
      console.error('Supabase bootstrap failed', err);
    }
  })();

  // ---------- PKCE helpers for OAuth ----------

  function generateRandomString(length: number): string {
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    const values = crypto.getRandomValues(new Uint8Array(length));
    return Array.from(values)
      .map((x) => possible[x % possible.length])
      .join('');
  }

  async function generateCodeChallenge(codeVerifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return btoa(String.fromCharCode(...new Uint8Array(digest)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  // ---------- Supabase OAuth helpers ----------

  async function performSupabaseGoogleOAuth() {
    console.log('🔐 Starting Direct Google OAuth for Chrome Extension...');

    const manifest = chrome.runtime.getManifest() as any;

    if (!manifest.oauth2 || !manifest.oauth2.client_id) {
      throw new Error('OAuth2 not configured in manifest.json');
    }

    const googleClientId = manifest.oauth2.client_id;
    const redirectUri = `https://${chrome.runtime.id}.chromiumapp.org`;

    console.log('📋 Using Direct Google OAuth (bypassing Supabase URL generation)');
    console.log('📍 Extension ID:', chrome.runtime.id);
    console.log('📍 Redirect URI:', redirectUri);

    // Build Google OAuth URL directly
    // This ensures Chrome can capture the redirect
    const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    googleAuthUrl.searchParams.set('client_id', googleClientId);
    googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
    googleAuthUrl.searchParams.set('response_type', 'code');
    googleAuthUrl.searchParams.set('scope', 'openid email profile');
    googleAuthUrl.searchParams.set('access_type', 'offline');
    googleAuthUrl.searchParams.set('prompt', 'consent');

    // Generate PKCE challenge for security
    const codeVerifier = generateRandomString(128);
    const codeChallenge = await generateCodeChallenge(codeVerifier);
    googleAuthUrl.searchParams.set('code_challenge', codeChallenge);
    googleAuthUrl.searchParams.set('code_challenge_method', 'S256');

    console.log('🔗 Direct Google OAuth URL:', googleAuthUrl.toString());
    console.log('🌐 Launching Chrome web auth flow...');

    // ✅ FIX: Use abortOnLoadForNonInteractive: false to ensure popup closes properly
    const redirectUrl: string = await new Promise((resolve, reject) => {
      chrome.identity.launchWebAuthFlow(
        {
          url: googleAuthUrl.toString(),
          interactive: true
        },
        (responseUrl) => {
          if (chrome.runtime.lastError) {
            const errorMsg = chrome.runtime.lastError.message || 'Unknown error';
            console.error('❌ Chrome Identity Error:', errorMsg);
            reject(new Error(errorMsg));
            return;
          }
          if (!responseUrl) {
            console.error('❌ No redirect URL received');
            reject(new Error('No redirect URL received from Chrome'));
            return;
          }
          console.log('✅ Got redirect URL from OAuth flow');
          console.log('✅ OAuth popup should close automatically');
          resolve(responseUrl);
        }
      );
    });

    // Extract the code from the redirect URL
    console.log('🔍 Processing OAuth callback...');
    const url = new URL(redirectUrl);

    // Check for error in callback
    const error = url.searchParams.get('error');
    if (error) {
      const errorDesc = url.searchParams.get('error_description') || error;
      throw new Error(`OAuth failed: ${errorDesc}`);
    }

    // Get the code from the callback
    const code = url.searchParams.get('code');
    if (!code) {
      throw new Error('No authorization code received from OAuth callback');
    }

    console.log('✅ Got authorization code from Google');
    console.log('🔄 Calling Edge Function to exchange code (server-side)...');

    // Call Edge Function to exchange code server-side (keeps client_secret secure)
    const exchangeResponse = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/exchange-oauth-code`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          code,
          codeVerifier, // PKCE verifier
          redirectUri,
        }),
      }
    );

    if (!exchangeResponse.ok) {
      const errorText = await exchangeResponse.text();
      console.error('❌ Edge Function exchange failed (status ' + exchangeResponse.status + '):', errorText);
      try {
        const errorData = JSON.parse(errorText);
        console.error('❌ Error details:', errorData);
        throw new Error(errorData.error || 'Failed to exchange OAuth code');
      } catch (e) {
        throw new Error(`Failed to exchange OAuth code: ${errorText}`);
      }
    }

    const exchangeData = await exchangeResponse.json();
    console.log('✅ Edge Function returned Supabase session');

    if (!exchangeData.session) {
      throw new Error('No session received from Edge Function');
    }

    // Set the session in Supabase client
    const { data, error: sessionError } = await supabase.auth.setSession({
      access_token: exchangeData.session.access_token,
      refresh_token: exchangeData.session.refresh_token,
    });

    if (sessionError || !data.session) {
      console.error('❌ Failed to set Supabase session:', sessionError);
      throw sessionError || new Error('Failed to set Supabase session');
    }

    console.log('✅ Supabase session created');

    const supaSession = data.session;
    const supaUser = data.user;
    const user: SupabaseAuthUser = supaUser as SupabaseAuthUser;

    // Ensure customer record exists
    const customer = await ensureCustomerRecord(user);

    // Build session object for extension storage
    const sessionObj = {
      user: {
        id: customer.id,
        customer_id: customer.customer_id,
        email: customer.email,
        full_name: supaUser!.user_metadata?.full_name || customer.email,
        avatar_url: supaUser!.user_metadata?.avatar_url || null,
        google_id: supaUser!.id,
        created_at: customer.created_at,
        updated_at: customer.created_at
      },
      accessToken: supaSession!.access_token,
      refreshToken: supaSession!.refresh_token,
      expiresAt: (supaSession!.expires_at || 0) * 1000
    } as any;

    // Persist session locally; Supabase client already has it.
    await StorageManager.setAuthSession(sessionObj);

    return sessionObj;
  }

  // ---------- Message Handlers ----------

  async function handleSupabaseSignIn(sendResponse: (resp: any) => void) {
    try {
      const session = await performSupabaseGoogleOAuth();
      sendResponse({ success: true, session });
    } catch (err: any) {
      console.error('Supabase sign in failed', err);
      sendResponse({ success: false, error: err?.message || 'Sign in failed' });
    }
  }

  async function handleSupabaseGetSession(sendResponse: (resp: any) => void) {
    try {
      // First check Supabase client session
      const { data: { session: supaSession }, error } = await supabase.auth.getSession();

      if (error) {
        console.error('❌ Error getting Supabase session:', error);
        await StorageManager.clearAuthSession();
        sendResponse({ success: false, error: error.message });
        return;
      }

      if (supaSession) {
        // Supabase has valid session, sync with storage
        const stored = await StorageManager.getAuthSession();
        if (stored) {
          // Return stored session (has customer info)
          sendResponse({ success: true, session: stored });
        } else {
          // Rebuild session object from Supabase session
          const sessionObj = {
            user: {
              id: supaSession.user.id,
              customer_id: '', // Will be filled by ensureCustomerRecord if needed
              email: supaSession.user.email || '',
              full_name: supaSession.user.user_metadata?.full_name || supaSession.user.email || '',
              avatar_url: supaSession.user.user_metadata?.avatar_url || null,
              google_id: supaSession.user.id,
              created_at: supaSession.user.created_at,
              updated_at: new Date().toISOString()
            },
            accessToken: supaSession.access_token,
            refreshToken: supaSession.refresh_token,
            expiresAt: (supaSession.expires_at || 0) * 1000
          } as any;

          await StorageManager.setAuthSession(sessionObj);
          sendResponse({ success: true, session: sessionObj });
        }
      } else {
        // No Supabase session, clear storage
        await StorageManager.clearAuthSession();
        sendResponse({ success: false, error: 'No active session' });
      }
    } catch (err: any) {
      console.error('❌ Get session failed:', err);
      sendResponse({ success: false, error: err?.message || 'Failed to get session' });
    }
  }

  async function handleSupabaseSignOut(sendResponse: (resp: any) => void) {
    try {
      await supabase.auth.signOut();
      await StorageManager.clearAuthSession();
      sendResponse({ success: true });
    } catch (err: any) {
      sendResponse({ success: false, error: err?.message || 'Sign out failed' });
    }
  }

  async function handleSessionRecovery(sendResponse: (resp: any) => void) {
    try {
      console.log('🔄 Attempting session recovery...');

      // Try multiple recovery strategies
      let recovered = false;
      let session = null;

      // Strategy 1: Check if Supabase client has a session we missed
      const { data: { session: supaSession } } = await supabase.auth.getSession();
      if (supaSession) {
        console.log('✅ Found active Supabase session, rebuilding...');
        session = {
          user: {
            id: supaSession.user.id,
            customer_id: '',
            email: supaSession.user.email || '',
            full_name: supaSession.user.user_metadata?.full_name || supaSession.user.email || '',
            avatar_url: supaSession.user.user_metadata?.avatar_url || null,
            google_id: supaSession.user.id,
            created_at: supaSession.user.created_at,
            updated_at: new Date().toISOString()
          },
          accessToken: supaSession.access_token,
          refreshToken: supaSession.refresh_token,
          expiresAt: (supaSession.expires_at || 0) * 1000
        };

        await StorageManager.setAuthSession(session);
        recovered = true;
      }

      // Strategy 2: Try refresh if we have tokens in Chrome storage
      if (!recovered) {
        const chromeData = await new Promise<any>((resolve) => {
          chrome.storage.local.get('auth_session', resolve);
        });

        if (chromeData.auth_session?.refreshToken) {
          console.log('🔄 Found refresh token, attempting refresh...');
          try {
            const { data, error } = await supabase.auth.refreshSession({
              refresh_token: chromeData.auth_session.refreshToken
            });

            if (!error && data.session) {
              console.log('✅ Session refresh successful');
              session = {
                user: {
                  id: data.session.user.id,
                  customer_id: chromeData.auth_session.user?.customer_id || '',
                  email: data.session.user.email || '',
                  full_name: data.session.user.user_metadata?.full_name || data.session.user.email || '',
                  avatar_url: data.session.user.user_metadata?.avatar_url || null,
                  google_id: data.session.user.id,
                  created_at: data.session.user.created_at,
                  updated_at: new Date().toISOString()
                },
                accessToken: data.session.access_token,
                refreshToken: data.session.refresh_token,
                expiresAt: (data.session.expires_at || 0) * 1000
              };

              await StorageManager.setAuthSession(session);
              recovered = true;
            }
          } catch (refreshError) {
            console.error('❌ Refresh during recovery failed:', refreshError);
          }
        }
      }

      if (recovered && session) {
        sendResponse({ success: true, session });
      } else {
        console.log('❌ No recovery strategies succeeded');
        sendResponse({ success: false, error: 'No valid session found for recovery' });
      }

    } catch (err: any) {
      console.error('❌ Session recovery failed:', err);
      sendResponse({ success: false, error: err?.message || 'Recovery failed' });
    }
  }

  async function handleTokenRefresh(sendResponse: (resp: any) => void) {
    try {
      console.log('🔄 Token refresh requested...');

      const stored = await StorageManager.getAuthSession();

      if (!stored || !stored.refreshToken) {
        console.error('❌ No refresh token available');
        sendResponse({ success: false, error: 'No refresh token available' });
        return;
      }

      console.log('🔄 Refreshing token with Supabase...');
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: stored.refreshToken
      });

      if (error || !data.session) {
        console.error('❌ Token refresh failed:', error);
        // Clear session on refresh failure
        await StorageManager.clearAuthSession();
        sendResponse({ success: false, error: 'Token refresh failed' });
        return;
      }

      console.log('✅ Token refreshed successfully');

      // Update stored session with new tokens
      const updatedSession = {
        ...stored,
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: (data.session.expires_at || 0) * 1000
      };

      await StorageManager.setAuthSession(updatedSession);

      // Update Supabase client session
      await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });

      sendResponse({ success: true, session: updatedSession });
    } catch (err: any) {
      console.error('❌ Token refresh error:', err);
      sendResponse({ success: false, error: err?.message || 'Token refresh error' });
    }
  }

  /**
   * Handle session sync from website to extension
   * Called when the content script on nueprompt.com detects a logged-in user
   */
  async function handleSyncSessionFromWebsite(sessionData: any, sendResponse: (resp: any) => void) {
    try {
      console.log('🔄 Syncing session from website to extension...');

      if (!sessionData || !sessionData.accessToken) {
        sendResponse({ success: false, error: 'No valid session data provided' });
        return;
      }

      // Check if we already have a session
      const existing = await StorageManager.getAuthSession();
      if (existing && existing.accessToken === sessionData.accessToken) {
        console.log('ℹ️ Session already synced, no update needed');
        sendResponse({ success: true, message: 'Already synced' });
        return;
      }

      // Build session object
      const session = {
        user: sessionData.user || {
          id: '',
          customer_id: '',
          email: '',
          full_name: '',
          avatar_url: null,
          google_id: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        accessToken: sessionData.accessToken,
        refreshToken: sessionData.refreshToken,
        expiresAt: sessionData.expiresAt
      };

      // Store in Chrome storage
      await StorageManager.setAuthSession(session);

      // Also set in Supabase client
      sessionOperationInProgress = true;
      try {
        await supabase.auth.setSession({
          access_token: sessionData.accessToken,
          refresh_token: sessionData.refreshToken || ''
        });
      } finally {
        sessionOperationInProgress = false;
      }

      console.log('✅ Session from website synced successfully');
      sendResponse({ success: true });
    } catch (err: any) {
      console.error('❌ Error syncing session from website:', err);
      sendResponse({ success: false, error: err?.message || 'Sync failed' });
    }
  }

  /**
   * Handle request to get extension session for website
   * Called when website needs the extension's session (extension → website sync)
   */
  async function handleGetSessionForWebsite(sendResponse: (resp: any) => void) {
    try {
      console.log('🔄 Getting session for website...');

      const session = await StorageManager.getAuthSession();

      if (!session || !session.accessToken) {
        sendResponse({ success: false, error: 'No session in extension' });
        return;
      }

      sendResponse({ success: true, session });
    } catch (err: any) {
      console.error('❌ Error getting session for website:', err);
      sendResponse({ success: false, error: err?.message || 'Failed to get session' });
    }
  }

  // Function to handle SuperPrompt optimization
  async function handleSuperPromptOptimize(
    prompt: string,
    options: any,
    sendResponse: (response: any) => void
  ) {
    try {
      console.log('Background: Handling SuperPrompt optimization for:', prompt);

      // Dynamic import of SuperPrompt integration to avoid service worker issues
      const { optimizeWithSuperPrompt } = await import('../lib/superprompt-integration-simple');

      const result = await optimizeWithSuperPrompt(prompt, options);

      if (result.success) {
        console.log('Background: SuperPrompt optimization successful');
        sendResponse({
          success: true,
          optimizedPrompt: result.optimizedPrompt,
          metadata: result.metadata,
          processingTime: result.metadata?.processingTime
        });
      } else {
        console.log('Background: SuperPrompt optimization failed, using fallback');

        // Fallback to basic refinement
        const fallbackPrompt = createBasicRefinement(prompt);
        sendResponse({
          success: false,
          optimizedPrompt: fallbackPrompt,
          error: result.error || 'SuperPrompt optimization failed',
          fallback: true
        });
      }
    } catch (error) {
      console.error('Background: Error in SuperPrompt optimization:', error);

      // Final fallback to basic enhancement
      const fallbackPrompt = createBasicRefinement(prompt);
      sendResponse({
        success: false,
        optimizedPrompt: fallbackPrompt,
        error: error instanceof Error ? error.message : 'Unknown SuperPrompt error',
        fallback: true
      });
    }
  }

  // Function to handle prompt refinement - basic fallback for background script context
  async function handleRefinePrompt(prompt: string, sendResponse: (response: any) => void) {
    try {
      console.log('Background: Handling prompt refinement fallback for:', prompt);

      // Since PortkeyAI doesn't work well in service worker context,
      // we'll provide a basic enhancement and recommend using the content script directly
      const basicRefinement = createBasicRefinement(prompt);

      sendResponse({
        success: true,
        refinedPrompt: basicRefinement,
        note: 'Basic enhancement applied - for advanced AI refinement, use the global trigger icon directly'
      });
    } catch (error) {
      console.error('Background: Error in prompt refinement:', error);

      // Fallback to minimal enhancement
      const fallbackRefinement = prompt.trim() || 'Please provide a clear description of what you want to accomplish.';
      sendResponse({
        success: true,
        refinedPrompt: fallbackRefinement,
        error: 'Minimal enhancement applied due to service limitations'
      });
    }
  }

  // Basic refinement fallback function
  function createBasicRefinement(prompt: string): string {
    if (!prompt || prompt.trim() === '') {
      return 'Please provide a clear description of what you want to accomplish, including any specific requirements or context.';
    }

    const trimmed = prompt.trim();
    let enhanced = trimmed;

    // Add basic enhancements
    if (enhanced.length < 30) {
      enhanced += '. Please provide detailed explanations with examples.';
    }

    if (/\b(code|function|script)\b/i.test(enhanced) && !enhanced.includes('comment')) {
      enhanced += ' Include code comments and documentation.';
    }

    if (enhanced.endsWith('?') && !enhanced.includes('example')) {
      enhanced = enhanced.slice(0, -1) + ', with relevant examples?';
    }

    return enhanced;
  }

});
