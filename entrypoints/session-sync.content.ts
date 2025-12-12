/**
 * Cross-Platform Session Sync Content Script
 * 
 * This content script runs on the NuePrompt website (nueprompt.com) and handles
 * bidirectional session synchronization between the website and the extension.
 * 
 * Website → Extension: Detects Supabase session in localStorage and syncs to Chrome storage
 * Extension → Website: Receives session from extension and sets it in localStorage
 */

import { defineContentScript } from 'wxt/sandbox';

export default defineContentScript({
    matches: ['*://www.nueprompt.com/*', '*://nueprompt.com/*'],
    runAt: 'document_idle',

    main() {
        console.log('🔄 NuePrompt Session Sync: Content script loaded');

        const SUPABASE_STORAGE_KEY = 'supabase.auth.token';
        const SUPABASE_SESSION_KEY_PREFIX = 'sb-';

        /**
         * Find the Supabase session key in localStorage
         * Supabase uses a key like: sb-{project-ref}-auth-token
         */
        function findSupabaseSessionKey(): string | null {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(SUPABASE_SESSION_KEY_PREFIX) && key.includes('auth-token')) {
                    return key;
                }
            }
            return null;
        }

        /**
         * Get the current session from the website's localStorage
         */
        function getWebsiteSession(): any | null {
            const sessionKey = findSupabaseSessionKey();
            if (!sessionKey) {
                console.log('ℹ️ No Supabase session found in localStorage');
                return null;
            }

            try {
                const sessionData = localStorage.getItem(sessionKey);
                if (!sessionData) return null;

                const parsed = JSON.parse(sessionData);
                if (!parsed || !parsed.access_token) {
                    console.log('ℹ️ Session data exists but no access token');
                    return null;
                }

                return parsed;
            } catch (e) {
                console.error('❌ Error parsing session from localStorage:', e);
                return null;
            }
        }

        /**
         * Check if the extension has a session and sync from website if needed
         */
        async function syncSessionToExtension() {
            try {
                // Get session from website
                const websiteSession = getWebsiteSession();

                if (!websiteSession) {
                    console.log('ℹ️ No website session to sync');
                    return;
                }

                console.log('✅ Found website session, syncing to extension...');

                // Send to background script to store in Chrome storage
                chrome.runtime.sendMessage({
                    type: 'SYNC_SESSION_FROM_WEBSITE',
                    session: {
                        accessToken: websiteSession.access_token,
                        refreshToken: websiteSession.refresh_token,
                        expiresAt: websiteSession.expires_at ? websiteSession.expires_at * 1000 : undefined,
                        user: websiteSession.user ? {
                            id: websiteSession.user.id,
                            email: websiteSession.user.email || '',
                            full_name: websiteSession.user.user_metadata?.full_name || websiteSession.user.email || '',
                            avatar_url: websiteSession.user.user_metadata?.avatar_url || null,
                            google_id: websiteSession.user.id,
                            created_at: websiteSession.user.created_at,
                            updated_at: new Date().toISOString()
                        } : null
                    }
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.error('❌ Error syncing session to extension:', chrome.runtime.lastError);
                        return;
                    }
                    if (response?.success) {
                        console.log('✅ Session synced to extension successfully');
                    } else {
                        console.warn('⚠️ Session sync to extension failed:', response?.error);
                    }
                });
            } catch (error) {
                console.error('❌ Error in syncSessionToExtension:', error);
            }
        }

        /**
         * Check if URL has session transfer token and apply it
         */
        async function checkForSessionTransfer() {
            const url = new URL(window.location.href);
            const transferToken = url.searchParams.get('_ext_session');

            if (!transferToken) return;

            console.log('🔑 Found session transfer token, applying...');

            try {
                // Request the session from the extension
                chrome.runtime.sendMessage({
                    type: 'GET_SESSION_FOR_WEBSITE',
                    token: transferToken
                }, (response) => {
                    if (chrome.runtime.lastError || !response?.success || !response?.session) {
                        console.warn('⚠️ Could not get session from extension');
                        return;
                    }

                    // Set session in website's localStorage
                    const sessionKey = findSupabaseSessionKey() || `sb-session-auth-token`;
                    const sessionData = {
                        access_token: response.session.accessToken,
                        refresh_token: response.session.refreshToken,
                        expires_at: response.session.expiresAt ? Math.floor(response.session.expiresAt / 1000) : undefined,
                        user: response.session.user
                    };

                    localStorage.setItem(sessionKey, JSON.stringify(sessionData));
                    console.log('✅ Session applied to website, reloading...');

                    // Remove the token from URL and reload
                    url.searchParams.delete('_ext_session');
                    window.history.replaceState({}, '', url.toString());
                    window.location.reload();
                });
            } catch (error) {
                console.error('❌ Error applying session transfer:', error);
            }
        }

        /**
         * Inject extension session into website if website has no session
         * This is the key function for extension → website sync
         */
        async function injectExtensionSessionToWebsite(): Promise<boolean> {
            // First, check if website already has a session
            const websiteSession = getWebsiteSession();
            if (websiteSession) {
                console.log('ℹ️ Website already has a session, skipping injection');
                return false;
            }

            console.log('🔍 Website has no session, checking extension...');

            return new Promise((resolve) => {
                // Request session from extension
                chrome.runtime.sendMessage({
                    type: 'GET_SESSION_FOR_WEBSITE'
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.warn('⚠️ Could not contact extension:', chrome.runtime.lastError);
                        resolve(false);
                        return;
                    }

                    if (!response?.success || !response?.session) {
                        console.log('ℹ️ Extension has no session to inject');
                        resolve(false);
                        return;
                    }

                    console.log('✅ Got session from extension, injecting into website...');

                    // Build the session key - try to match existing Supabase format
                    // Supabase Next.js client uses: sb-{project-ref}-auth-token
                    const sessionKey = 'sb-viewbqiflcsrjltctnpa-auth-token';

                    // Build session data in Supabase format
                    const sessionData = {
                        access_token: response.session.accessToken,
                        refresh_token: response.session.refreshToken,
                        expires_at: response.session.expiresAt ? Math.floor(response.session.expiresAt / 1000) : undefined,
                        expires_in: 3600,
                        token_type: 'bearer',
                        user: {
                            id: response.session.user?.google_id || response.session.user?.id || '',
                            email: response.session.user?.email || '',
                            user_metadata: {
                                full_name: response.session.user?.full_name || '',
                                avatar_url: response.session.user?.avatar_url || null,
                            },
                            created_at: response.session.user?.created_at || new Date().toISOString(),
                        }
                    };

                    try {
                        // 1. Set LocalStorage
                        localStorage.setItem(sessionKey, JSON.stringify(sessionData));
                        console.log('✅ Session injected into website localStorage');

                        // 2. Set Cookie (crucial for SSR/Next.js middleware)
                        // Format: sb-{projectID}-auth-token with encoded session
                        const cookieValue = JSON.stringify(sessionData);
                        // Standard Supabase SSR often uses base64 or URI encoding
                        // We'll try standard URI component encoding which is safest
                        const encodedValue = encodeURIComponent(cookieValue);
                        const maxAge = 60 * 60 * 24 * 365; // 1 year

                        // Set cookie for root domain
                        // Note: If you have a specific domain like .nueprompt.com, you might need domain=.nueprompt.com
                        document.cookie = `${sessionKey}=${encodedValue}; path=/; max-age=${maxAge}; SameSite=Lax; Secure`;

                        // Also set a legacy cookie just in case (some older setups use just 'supabase-auth-token')
                        document.cookie = `supabase-auth-token=${encodedValue}; path=/; max-age=${maxAge}; SameSite=Lax; Secure`;

                        console.log('✅ Session injected into website Cookies');

                        console.log('🔄 Reloading page to apply session...');

                        // Reload the page to apply the session
                        window.location.reload();
                        resolve(true);
                    } catch (error) {
                        console.error('❌ Failed to inject session:', error);
                        resolve(false);
                    }
                });
            });
        }

        // Run sync operations
        checkForSessionTransfer();

        // First, try to inject extension session into website (extension → website sync)
        // This runs BEFORE the website→extension sync since we want logged-in users to stay logged in
        setTimeout(async () => {
            const injected = await injectExtensionSessionToWebsite();

            // Only sync website→extension if we didn't inject (page will reload if we did)
            if (!injected) {
                // Give the page a moment to initialize Supabase, then sync website→extension
                setTimeout(() => {
                    syncSessionToExtension();
                }, 500);
            }
        }, 500);

        // Also listen for storage changes to detect login/logout
        window.addEventListener('storage', (event) => {
            if (event.key && event.key.includes('auth-token')) {
                console.log('🔄 Auth storage changed, syncing...');
                syncSessionToExtension();
            }
        });

        // Listen for messages from the extension to set session
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.type === 'SET_WEBSITE_SESSION') {
                try {
                    const sessionKey = findSupabaseSessionKey() || `sb-session-auth-token`;
                    localStorage.setItem(sessionKey, JSON.stringify({
                        access_token: message.session.accessToken,
                        refresh_token: message.session.refreshToken,
                        expires_at: message.session.expiresAt ? Math.floor(message.session.expiresAt / 1000) : undefined,
                        user: message.session.user
                    }));
                    console.log('✅ Session set from extension');
                    sendResponse({ success: true });

                    // Reload to apply the session
                    window.location.reload();
                } catch (error) {
                    console.error('❌ Error setting session from extension:', error);
                    sendResponse({ success: false, error: String(error) });
                }
                return true;
            }
        });
    }
});
