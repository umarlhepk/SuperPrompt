import { supabase } from '../supabase';
import { RealtimeChannel } from '@supabase/supabase-js';
import { StorageManager } from '../storage';

// Database notification interface (matches DB schema)
export interface DatabaseNotification {
  id: string;
  user_id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  is_read: boolean;
  category?: string;
  action_url?: string;
  action_label?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  read_at?: string;
}

// Frontend notification interface (for compatibility with RigidUI)
export interface Notification {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  timestamp: Date;
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
}

// Notification creation payload
export interface CreateNotificationPayload {
  title: string;
  description: string;
  priority?: 'low' | 'medium' | 'high';
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
}

// Update notification payload
export interface UpdateNotificationPayload {
  title?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  isRead?: boolean;
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
}

// Statistics interface
export interface NotificationStats {
  totalCount: number;
  unreadCount: number;
  urgentCount: number;
  latestNotification?: Date;
}

// Transform database notification to frontend format
function transformNotification(dbNotification: DatabaseNotification): Notification {
  return {
    id: dbNotification.id,
    title: dbNotification.title,
    description: dbNotification.description,
    priority: dbNotification.priority,
    isRead: dbNotification.is_read,
    timestamp: new Date(dbNotification.created_at),
    category: dbNotification.category || undefined,
    actionUrl: dbNotification.action_url || undefined,
    actionLabel: dbNotification.action_label || undefined,
    metadata: dbNotification.metadata || undefined,
  };
}

export class NotificationService {
  private static realtimeChannel: RealtimeChannel | null = null;
  private static currentUserId: string | null = null;

  /**
   * Get current user ID from auth
   * Returns the Supabase auth.uid() which is used for RLS policies
   */
  private static async getCurrentUserId(): Promise<string> {
    // First try to get from Supabase client (most reliable)
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.id) {
      return user.id;
    }
    
    // Fallback to chrome.storage session
    const session = await StorageManager.getAuthSession();
    if (!session || !session.user) {
      throw new Error('User not authenticated');
    }
    
    // Return the Supabase user ID (which is stored in google_id field in our session)
    // This is auth.uid() from Supabase auth.users table
    return session.user.google_id;
  }

  /**
   * Fetch all notifications for the current user
   */
  static async fetchNotifications(limit?: number, offset?: number): Promise<Notification[]> {
    try {
      // Check auth first
      const userId = await this.getCurrentUserId();
      
      if (!userId) {
        console.warn('No user ID available, cannot fetch notifications');
        return [];
      }
      
      let query = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (limit) {
        query = query.limit(limit);
      }
      
      if (offset) {
        query = query.range(offset, offset + (limit || 50) - 1);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching notifications:', error.message);
        // Don't throw, just return empty array
        return [];
      }

      return data ? data.map(transformNotification) : [];
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.warn('Could not fetch notifications:', errorMessage);
      // Return empty array instead of throwing
      return [];
    }
  }

  /**
   * Create a new notification for a specific user
   */
  static async createNotification(
    userId: string, 
    payload: CreateNotificationPayload
  ): Promise<Notification> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          title: payload.title,
          description: payload.description,
          priority: payload.priority || 'medium',
          category: payload.category,
          action_url: payload.actionUrl,
          action_label: payload.actionLabel,
          metadata: payload.metadata || {},
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating notification:', error);
        throw error;
      }

      return transformNotification(data);
    } catch (error) {
      console.error('NotificationService.createNotification error:', error);
      throw error;
    }
  }

  /**
   * Create a system notification for the current user
   */
  static async createSystemNotification(payload: CreateNotificationPayload): Promise<Notification> {
    const userId = await this.getCurrentUserId();
    return this.createNotification(userId, payload);
  }

  /**
   * Update a notification
   */
  static async updateNotification(
    notificationId: string, 
    payload: UpdateNotificationPayload
  ): Promise<Notification> {
    try {
      const updateData: any = {};
      
      if (payload.title !== undefined) updateData.title = payload.title;
      if (payload.description !== undefined) updateData.description = payload.description;
      if (payload.priority !== undefined) updateData.priority = payload.priority;
      if (payload.isRead !== undefined) updateData.is_read = payload.isRead;
      if (payload.category !== undefined) updateData.category = payload.category;
      if (payload.actionUrl !== undefined) updateData.action_url = payload.actionUrl;
      if (payload.actionLabel !== undefined) updateData.action_label = payload.actionLabel;
      if (payload.metadata !== undefined) updateData.metadata = payload.metadata;

      const { data, error } = await supabase
        .from('notifications')
        .update(updateData)
        .eq('id', notificationId)
        .select()
        .single();

      if (error) {
        console.error('Error updating notification:', error);
        throw error;
      }

      return transformNotification(data);
    } catch (error) {
      console.error('NotificationService.updateNotification error:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<Notification> {
    return this.updateNotification(notificationId, { isRead: true });
  }

  /**
   * Mark notification as unread
   */
  static async markAsUnread(notificationId: string): Promise<Notification> {
    return this.updateNotification(notificationId, { isRead: false });
  }

  /**
   * Mark all notifications as read for current user
   */
  static async markAllAsRead(): Promise<number> {
    try {
      const userId = await this.getCurrentUserId();
      
      const { data, error } = await supabase.rpc('mark_all_notifications_read', {
        p_user_id: userId
      });

      if (error) {
        console.error('Error marking all notifications as read:', JSON.stringify(error, null, 2));
        throw error;
      }

      return data || 0;
    } catch (error) {
      console.error('NotificationService.markAllAsRead error:', error instanceof Error ? error.message : JSON.stringify(error, null, 2));
      throw error;
    }
  }

  /**
   * Delete a notification
   */
  static async deleteNotification(notificationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);

      if (error) {
        console.error('Error deleting notification:', error);
        throw error;
      }
    } catch (error) {
      console.error('NotificationService.deleteNotification error:', error);
      throw error;
    }
  }

  /**
   * Delete all read notifications for current user
   */
  static async deleteAllRead(): Promise<number> {
    try {
      const userId = await this.getCurrentUserId();
      
      const { data, error } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', userId)
        .eq('is_read', true)
        .select('id');

      if (error) {
        console.error('Error deleting read notifications:', error);
        throw error;
      }

      return data ? data.length : 0;
    } catch (error) {
      console.error('NotificationService.deleteAllRead error:', error);
      throw error;
    }
  }

  /**
   * Get notification statistics for current user
   */
  static async getStats(): Promise<NotificationStats> {
    try {
      const userId = await this.getCurrentUserId();
      
      const { data, error } = await supabase
        .from('notification_stats')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching notification stats:', error);
        throw error;
      }

      if (!data) {
        return {
          totalCount: 0,
          unreadCount: 0,
          urgentCount: 0,
        };
      }

      return {
        totalCount: data.total_count || 0,
        unreadCount: data.unread_count || 0,
        urgentCount: data.urgent_count || 0,
        latestNotification: data.latest_notification ? new Date(data.latest_notification) : undefined,
      };
    } catch (error) {
      console.error('NotificationService.getStats error:', error);
      throw error;
    }
  }

  /**
   * Subscribe to real-time notification updates
   */
  static subscribeToNotifications(
    callback: (payload: { eventType: string; new: DatabaseNotification; old: DatabaseNotification }) => void
  ): () => void {
    // Clean up existing subscription
    this.unsubscribeFromNotifications();

    // Get current user ID
    this.getCurrentUserId().then(userId => {
      this.currentUserId = userId;
      
      // Create new subscription
      this.realtimeChannel = supabase
        .channel('notifications_channel')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        }, (payload: any) => {
          console.log('Real-time notification update:', payload);
          callback({
            eventType: payload.eventType,
            new: payload.new,
            old: payload.old
          });
        })
        .subscribe();
    }).catch(error => {
      console.error('Error setting up notification subscription:', error);
    });

    // Return unsubscribe function
    return () => this.unsubscribeFromNotifications();
  }

  /**
   * Unsubscribe from real-time updates
   */
  static unsubscribeFromNotifications(): void {
    if (this.realtimeChannel) {
      supabase.removeChannel(this.realtimeChannel);
      this.realtimeChannel = null;
    }
  }

  /**
   * Create a system notification using the database function
   */
  static async createSystemNotificationWithFunction(
    userId: string,
    title: string,
    description: string,
    options: {
      priority?: 'low' | 'medium' | 'high';
      category?: string;
      actionUrl?: string;
      actionLabel?: string;
      metadata?: Record<string, any>;
    } = {}
  ): Promise<string> {
    try {
      const { data, error } = await supabase.rpc('create_system_notification', {
        p_user_id: userId,
        p_title: title,
        p_description: description,
        p_priority: options.priority || 'medium',
        p_category: options.category,
        p_action_url: options.actionUrl,
        p_action_label: options.actionLabel,
        p_metadata: options.metadata || {}
      });

      if (error) {
        console.error('Error creating system notification:', error);
        throw error;
      }

      return data; // Returns notification ID
    } catch (error) {
      console.error('NotificationService.createSystemNotificationWithFunction error:', error);
      throw error;
    }
  }

  /**
   * Cleanup old read notifications (admin function)
   */
  static async cleanupOldNotifications(daysToKeep: number = 30): Promise<number> {
    try {
      const { data, error } = await supabase.rpc('cleanup_old_notifications', {
        days_to_keep: daysToKeep
      });

      if (error) {
        console.error('Error cleaning up old notifications:', error);
        throw error;
      }

      return data || 0;
    } catch (error) {
      console.error('NotificationService.cleanupOldNotifications error:', error);
      throw error;
    }
  }
} 