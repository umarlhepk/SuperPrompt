/**
 * Usage Tracker Service
 * 
 * Tracks AI API usage, monitors quotas, and provides real-time updates via Supabase Realtime
 */

import { supabase } from '../supabase';
import { StorageManager } from '../storage';

export interface UsageStats {
  current: number;
  limit: number;
  remaining: number;
  planName: string;
  percentUsed: number;
}

export interface UsageSubscriptionCallback {
  onUpdate: (stats: UsageStats) => void;
  onQuotaExceeded?: () => void;
  onError?: (error: Error) => void;
}

/**
 * Usage Tracker Service
 * Subscribes to real-time usage updates from Supabase
 */
export class UsageTracker {
  private currentStats: UsageStats | null = null;
  private callbacks: Set<UsageSubscriptionCallback> = new Set();
  private realtimeChannel: ReturnType<typeof supabase.channel> | null = null;

  /**
   * Get current usage statistics
   */
  async getCurrentUsage(): Promise<UsageStats | null> {
    try {
      const session = await StorageManager.getAuthSession();
      if (!session || !session.accessToken) {
        throw new Error('Not authenticated');
      }

      const userId = session.user?.google_id || session.user?.id;
      if (!userId) {
        throw new Error('User ID not found in session');
      }

      // Get subscription and plan info
      const { data: subscription } = await supabase
        .from('subscriptions')
        .select('plan_name')
        .eq('user_id', userId)
        .maybeSingle();

      const planName = subscription?.plan_name || 'Trial';

      // Get plan limits
      const { data: plan } = await supabase
        .from('plans')
        .select('prompt_limit')
        .eq('name', planName)
        .maybeSingle();

      const limit = plan?.prompt_limit || 50;

      // Get current usage for this billing cycle
      const cycleStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const { data: usage } = await supabase
        .from('prompt_usage')
        .select('used')
        .eq('user_id', userId)
        .gte('cycle_start', cycleStart.toISOString())
        .order('cycle_start', { ascending: false })
        .limit(1)
        .maybeSingle();

      const current = usage?.used || 0;
      const remaining = Math.max(0, limit - current);
      const percentUsed = limit > 0 ? (current / limit) * 100 : 0;

      const stats: UsageStats = {
        current,
        limit,
        remaining,
        planName,
        percentUsed,
      };

      this.currentStats = stats;
      return stats;
    } catch (error) {
      console.error('❌ Failed to get usage stats:', error);
      return null;
    }
  }

  /**
   * Subscribe to real-time usage updates
   */
  async subscribeToUsageUpdates(callback: UsageSubscriptionCallback): Promise<() => void> {
    try {
      const session = await StorageManager.getAuthSession();
      if (!session || !session.accessToken) {
        throw new Error('Not authenticated');
      }

      const userId = session.user?.google_id || session.user?.id;
      if (!userId) {
        throw new Error('User ID not found in session');
      }

      // Add callback to set
      this.callbacks.add(callback);

      // Create realtime channel if not exists
      if (!this.realtimeChannel) {
        this.realtimeChannel = supabase.channel(`usage:${userId}`);

        // Subscribe to broadcast events from Edge Function
        this.realtimeChannel.on(
          'broadcast',
          { event: 'usage_updated' },
          (payload: { payload: UsageStats }) => {
            console.log('📡 Real-time usage update received:', payload.payload);
            
            const stats = payload.payload;
            this.currentStats = stats;

            // Notify all callbacks
            this.callbacks.forEach((cb) => {
              cb.onUpdate(stats);
              
              // Check quota exceeded
              if (stats.remaining === 0 && cb.onQuotaExceeded) {
                cb.onQuotaExceeded();
              }
            });
          }
        );

        // Subscribe to changes in prompt_usage table
        this.realtimeChannel.on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'prompt_usage',
            filter: `user_id=eq.${userId}`,
          },
          async () => {
            console.log('📡 Database usage update detected, refreshing...');
            const stats = await this.getCurrentUsage();
            
            if (stats) {
              this.callbacks.forEach((cb) => {
                cb.onUpdate(stats);
                
                if (stats.remaining === 0 && cb.onQuotaExceeded) {
                  cb.onQuotaExceeded();
                }
              });
            }
          }
        );

        // Subscribe to the channel
        await this.realtimeChannel.subscribe((status) => {
          console.log('📡 Realtime channel status:', status);
        });

        console.log('✅ Subscribed to real-time usage updates');
      }

      // Get initial stats and notify
      const initialStats = await this.getCurrentUsage();
      if (initialStats) {
        callback.onUpdate(initialStats);
      }

      // Return unsubscribe function
      return () => {
        this.callbacks.delete(callback);
        
        // If no more callbacks, unsubscribe from channel
        if (this.callbacks.size === 0 && this.realtimeChannel) {
          this.realtimeChannel.unsubscribe();
          this.realtimeChannel = null;
          console.log('📡 Unsubscribed from real-time usage updates');
        }
      };
    } catch (error) {
      console.error('❌ Failed to subscribe to usage updates:', error);
      
      if (callback.onError) {
        callback.onError(error instanceof Error ? error : new Error('Unknown error'));
      }
      
      // Return no-op unsubscribe
      return () => {};
    }
  }

  /**
   * Check if user has remaining quota
   */
  async hasRemainingQuota(): Promise<boolean> {
    const stats = await this.getCurrentUsage();
    return stats ? stats.remaining > 0 : false;
  }

  /**
   * Get cached stats (returns immediately without network call)
   */
  getCachedStats(): UsageStats | null {
    return this.currentStats;
  }

  /**
   * Unsubscribe from all updates
   */
  unsubscribeAll(): void {
    if (this.realtimeChannel) {
      this.realtimeChannel.unsubscribe();
      this.realtimeChannel = null;
    }
    
    this.callbacks.clear();
    console.log('🧹 Unsubscribed from all usage updates');
  }
}

// Export singleton instance
export const usageTracker = new UsageTracker();

