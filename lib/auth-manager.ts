import { AuthState, AuthSession, AuthEvent, AuthEventType } from './types';
import { StorageManager } from './storage';
import { supabase } from './supabase';
import { NotificationSender } from './services/notification-sender';

/**
 * Main Authentication Manager
 * Orchestrates authentication flow using Chrome Identity API and Supabase
 */
export class AuthManager {
  private static instance: AuthManager | null = null;
  private state: AuthState;
  private listeners: Set<(state: AuthState) => void> = new Set();
  private eventListeners: Set<(event: AuthEvent) => void> = new Set();
  private isInitialized = false;
  private initializationPromise: Promise<void> | null = null;

  private constructor() {
    this.state = {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null
    };
  }

  /**
   * Get singleton instance
   */
  static getInstance(): AuthManager {
    if (!this.instance) {
      this.instance = new AuthManager();
    }
    return this.instance;
  }

  /**
   * Get current authentication state
   */
  getState(): AuthState {
    return { ...this.state };
  }

  /**
   * Subscribe to authentication state changes
   */
  subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Subscribe to authentication events
   */
  onAuthEvent(listener: (event: AuthEvent) => void): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  /**
   * Update authentication state and notify listeners
   */
  private setState(newState: Partial<AuthState>): void {
    this.state = { ...this.state, ...newState };
    this.listeners.forEach(listener => listener(this.state));
  }

  /**
   * Emit authentication event
   */
  private emitEvent(event: AuthEvent): void {
    this.eventListeners.forEach(listener => listener(event));
  }

  /**
   * Initialize authentication system
   */
  async initialize(): Promise<void> {
    // Prevent concurrent initializations (race condition fix)
    if (this.initializationPromise) {
      console.log('🔄 Auth initialization already in progress, waiting...');
      return this.initializationPromise;
    }

    if (this.isInitialized) {
      console.log('✅ Auth manager already initialized');
      return;
    }

    // Create initialization promise to prevent race conditions
    this.initializationPromise = this._doInitialize();

    try {
      await this.initializationPromise;
    } finally {
      this.initializationPromise = null;
    }
  }

  /**
   * Internal initialization logic
   */
  private async _doInitialize(): Promise<void> {
    try {
      console.log('🚀 Initializing authentication system...');
      this.setState({ isLoading: true, error: null });

      // Check if we're in a Chrome extension environment
      if (!this.isExtensionEnvironment()) {
        throw new Error('Not running in Chrome extension environment');
      }

      console.log('✅ Chrome extension environment detected');

      // Check for existing session
      console.log('🔍 Checking for existing session...');
      const existingSession = await StorageManager.getAuthSession();
      if (existingSession) {
        // Verify session is still valid by asking background script
        try {
          const response = await new Promise<any>((resolve, reject) => {
            chrome.runtime.sendMessage({ type: 'SUPABASE_GET_SESSION' }, (resp) => {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
              } else {
                resolve(resp);
              }
            });
          });

          if (response?.success && response?.session) {
            console.log('✅ Found valid existing session, user authenticated');

            // CRITICAL FIX: Hydrate Supabase client
            const { error: setSessionError } = await supabase.auth.setSession({
              access_token: response.session.accessToken,
              refresh_token: response.session.refreshToken || '',
            });

            if (setSessionError) {
              console.error('❌ Failed to hydrate Supabase client:', setSessionError);
            } else {
              console.log('✅ Supabase client hydrated with session');
            }

            console.log('👤 Existing user:', {
              email: response.session.user.email,
              name: response.session.user.full_name
            });
            this.setState({
              user: response.session.user,
              isAuthenticated: true,
              isLoading: false
            });

            this.emitEvent({
              type: 'SIGNED_IN',
              session: response.session
            });
          } else {
            console.log('⚠️ Stored session invalid, clearing...');
            await StorageManager.clearAuthSession();
            this.setState({
              user: null,
              isAuthenticated: false,
              isLoading: false
            });
          }
        } catch (error) {
          console.warn('⚠️ Failed to verify session, attempting recovery:', error);

          // Try to recover session from local storage before giving up
          try {
            const recovery = await new Promise<any>((resolve, reject) => {
              chrome.runtime.sendMessage({ type: 'RECOVER_SESSION' }, (resp) => {
                if (chrome.runtime.lastError) {
                  reject(new Error(chrome.runtime.lastError.message));
                } else {
                  resolve(resp);
                }
              });
            });

            if (recovery?.success && recovery?.session) {
              console.log('✅ Session recovery successful');

              const { error: recoveryError } = await supabase.auth.setSession({
                access_token: recovery.session.accessToken,
                refresh_token: recovery.session.refreshToken || '',
              });

              if (recoveryError) {
                console.error('❌ Failed to hydrate Supabase client after recovery:', recoveryError);
              }

              this.setState({
                user: recovery.session.user,
                isAuthenticated: true,
                isLoading: false
              });

              this.emitEvent({
                type: 'SIGNED_IN',
                session: recovery.session
              });
              return; // Exit early on successful recovery
            }
          } catch (recoveryError) {
            console.warn('⚠️ Session recovery also failed:', recoveryError);
          }

          // If all recovery attempts fail, clear session
          await StorageManager.clearAuthSession();
          this.setState({
            user: null,
            isAuthenticated: false,
            isLoading: false
          });
        }
      } else {
        console.log('📝 No existing session found');
        this.setState({
          user: null,
          isAuthenticated: false,
          isLoading: false
        });
      }

      this.isInitialized = true;
      console.log('✅ Authentication system initialized successfully');
    } catch (error) {
      console.error('❌ Auth initialization failed:', error);
      console.error('❌ Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        name: error instanceof Error ? error.name : 'UnknownError'
      });

      this.setState({
        error: error instanceof Error ? error.message : 'Failed to initialize authentication',
        isLoading: false
      });

      this.emitEvent({
        type: 'ERROR',
        error: error instanceof Error ? error.message : 'Initialization failed'
      });
    }
  }

  /**
   * Sign in user using Google OAuth
   */
  async signIn(): Promise<void> {
    console.log('🔑 Starting Supabase sign-in…');
    this.setState({ isLoading: true, error: null });

    try {
      const response = await new Promise<any>((resolve, reject) => {
        chrome.runtime.sendMessage({ type: 'SUPABASE_SIGN_IN' }, (resp) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            resolve(resp);
          }
        });
      });

      if (!response?.success) {
        throw new Error(response?.error || 'Sign-in failed');
      }

      const session: AuthSession = response.session;

      // Ensure local storage & state updated (background already stored but we keep in sync)
      await StorageManager.setAuthSession(session);

      // CRITICAL FIX: Hydrate Supabase client
      const { error: setSessionError } = await supabase.auth.setSession({
        access_token: session.accessToken,
        refresh_token: session.refreshToken || '',
      });

      if (setSessionError) {
        console.error('❌ Failed to hydrate Supabase client after sign-in:', setSessionError);
      } else {
        console.log('✅ Supabase client hydrated after sign-in');
      }

      this.setState({
        user: session.user,
        isAuthenticated: true,
        isLoading: false
      });

      this.emitEvent({ type: 'SIGNED_IN', session });

      console.log('🎉 Supabase sign-in completed');

      // TRIGGER: Security Alert (New Login)
      // In a real app, we'd check device ID or IP changes. 
      // For now, we'll strip this down to only trigger if we haven't seen this user locally before.
      try {
        const lastLoginKey = `last_login_${session.user.id}`;
        const lastLogin = await StorageManager.get(lastLoginKey);

        if (!lastLogin) {
          // First time seeing this user on this device -> New Login Alert
          console.log('🔒 New login detected, sending alert...');
          await NotificationSender.securityAlert(
            session.user.id,
            session.user.email || '',
            'new_login',
            { device: 'Chrome Extension' }
          );

          // Check if it's a brand new user (created within last 5 minutes) -> Welcome Message
          const createdAt = new Date(session.user.created_at).getTime();
          const now = Date.now();
          if (now - createdAt < 5 * 60 * 1000) {
            console.log('🎉 New user detected, sending welcome notification...');
            await NotificationSender.welcome(
              session.user.id,
              session.user.email || '',
              (session.user as any).user_metadata?.full_name
            );
          }
        }

        // Update last login
        await StorageManager.set(lastLoginKey, Date.now());
      } catch (notifyErr) {
        console.error('❌ Failed to send login notifications:', notifyErr);
      }
    } catch (err: any) {
      console.error('❌ Supabase sign-in failed:', err);
      this.setState({ error: err?.message || 'Sign-in failed', isLoading: false });
      this.emitEvent({ type: 'ERROR', error: err?.message || 'Sign-in failed' });
      throw err;
    }
  }

  /**
   * Sign out user
   */
  async signOut(): Promise<void> {
    console.log('🚪 Supabase sign-out…');
    this.setState({ isLoading: true, error: null });

    try {
      const response = await new Promise<any>((resolve, reject) => {
        chrome.runtime.sendMessage({ type: 'SUPABASE_SIGN_OUT' }, (resp) => {
          if (chrome.runtime.lastError) {
            reject(new Error(chrome.runtime.lastError.message));
          } else {
            resolve(resp);
          }
        });
      });

      if (!response?.success) {
        throw new Error(response?.error || 'Sign-out failed');
      }

      await StorageManager.clearAuthSession();
      // CRITICAL FIX: Sign out of local Supabase client too
      await supabase.auth.signOut();

      this.setState({ user: null, isAuthenticated: false, isLoading: false });
      this.emitEvent({ type: 'SIGNED_OUT' });
      console.log('✅ Supabase sign-out complete');
    } catch (err: any) {
      console.error('❌ Supabase sign-out failed:', err);
      this.setState({ error: err?.message || 'Sign-out failed', isLoading: false });
      this.emitEvent({ type: 'ERROR', error: err?.message || 'Sign-out failed' });
    }
  }

  /**
   * Clear any authentication errors
   */
  clearError(): void {
    this.setState({ error: null });
  }

  /**
   * Check if running in Chrome extension environment
   */
  private isExtensionEnvironment(): boolean {
    const hasChrome = typeof chrome !== 'undefined';
    const hasStorage = StorageManager.isAvailable();

    if (!hasChrome) {
      console.error('❌ Chrome API not available');
    }
    if (!hasStorage) {
      console.error('❌ Chrome storage not available, using fallback');
    }

    return hasChrome && hasStorage;
  }

  /**
   * Get current user
   */
  getCurrentUser() {
    return this.state.user;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.state.isAuthenticated;
  }

  /**
   * Check if authentication is in progress
   */
  isLoading(): boolean {
    return this.state.isLoading;
  }

  /**
   * Get current error
   */
  getError(): string | null {
    return this.state.error;
  }
}

// Export singleton instance
export const authManager = AuthManager.getInstance();