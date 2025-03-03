import { useAuthStore } from '../store/useAuthStore';
import { useUserStore } from '../store/useUserStore';

/**
 * Background service for syncing user data
 * This demonstrates how to use Zustand stores in a background script
 */
export class SyncService {
  private syncInterval: number | null = null;
  
  /**
   * Initialize the sync service
   */
  public init(): void {
    console.log('Initializing sync service');
    
    // Listen for auth state changes
    this.setupAuthListener();
    
    // Check if user is already authenticated
    this.checkAuthState();
  }
  
  /**
   * Set up listener for auth state changes
   */
  private setupAuthListener(): void {
    // Subscribe to auth store changes
    const unsubscribe = useAuthStore.subscribe((state) => {
      const isAuthenticated = state.isAuthenticated;
      console.log('Auth state changed:', isAuthenticated);
      
      if (isAuthenticated) {
        this.startSync();
      } else {
        this.stopSync();
      }
    });
    
    // Clean up subscription when extension is unloaded
    chrome.runtime.onSuspend.addListener(() => {
      unsubscribe();
      this.stopSync();
    });
  }
  
  /**
   * Check current auth state
   */
  private checkAuthState(): void {
    const { isAuthenticated } = useAuthStore.getState();
    
    if (isAuthenticated) {
      this.startSync();
    }
  }
  
  /**
   * Start syncing user data
   */
  private startSync(): void {
    console.log('Starting sync service');
    
    // Stop any existing sync
    this.stopSync();
    
    // Start periodic sync (every 5 minutes)
    this.syncInterval = setInterval(() => {
      this.syncUserData();
    }, 5 * 60 * 1000) as unknown as number;
    
    // Do an initial sync
    this.syncUserData();
  }
  
  /**
   * Stop syncing user data
   */
  private stopSync(): void {
    console.log('Stopping sync service');
    
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }
  
  /**
   * Sync user data with server
   */
  private async syncUserData(): Promise<void> {
    try {
      console.log('Syncing user data');
      
      const { user } = useAuthStore.getState();
      const { profile, promptsCreated, promptsUsed } = useUserStore.getState();
      
      if (!user || !profile) {
        console.log('No user or profile to sync');
        return;
      }
      
      // Here you would typically send data to your server
      // For demonstration purposes, we'll just log it
      console.log('User data to sync:', {
        userId: user.id,
        email: user.email,
        displayName: profile.displayName,
        promptsCreated,
        promptsUsed,
        syncTime: new Date().toISOString()
      });
      
      // Update last sync time
      useUserStore.setState(state => ({
        ...state,
        lastUsedAt: new Date().toISOString()
      }));
      
      console.log('Sync completed successfully');
    } catch (error) {
      console.error('Error syncing user data:', error);
    }
  }
} 