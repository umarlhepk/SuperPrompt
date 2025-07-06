import { useEffect, useCallback } from 'react';
import { useNotificationStore } from '../store/useNotificationStore';
import { CreateNotificationPayload } from '../services/notification-service';

export interface UseNotificationsOptions {
  autoFetch?: boolean;
  enableRealtime?: boolean;
  pollInterval?: number; // For fallback polling if realtime fails
}

export function useNotifications(options: UseNotificationsOptions = {}) {
  const {
    autoFetch = true,
    enableRealtime = true,
    pollInterval = 30000, // 30 seconds default
  } = options;

  const {
    notifications,
    stats,
    loading,
    error,
    fetchNotifications,
    createNotification,
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleDeleteNotification,
    refreshStats,
    subscribeToRealtime,
    unsubscribeFromRealtime,
    getUnreadCount,
    getUrgentCount,
    setError,
  } = useNotificationStore();

  // Initialize notifications and real-time subscription
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let pollTimer: NodeJS.Timeout | null = null;

    const initialize = async () => {
      try {
        // Fetch initial notifications
        if (autoFetch) {
          await fetchNotifications();
          await refreshStats();
        }

        // Set up real-time subscription
        if (enableRealtime) {
          try {
            unsubscribe = subscribeToRealtime();
          } catch (realtimeError) {
            console.warn('Real-time subscription failed, falling back to polling:', realtimeError);
            
            // Fallback to polling if real-time fails
            if (pollInterval > 0) {
              pollTimer = setInterval(() => {
                fetchNotifications();
                refreshStats();
              }, pollInterval);
            }
          }
        }
      } catch (error) {
        console.error('Error initializing notifications:', error);
        setError(error instanceof Error ? error.message : 'Failed to initialize notifications');
      }
    };

    initialize();

    // Cleanup function
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
      if (pollTimer) {
        clearInterval(pollTimer);
      }
      unsubscribeFromRealtime();
    };
  }, [autoFetch, enableRealtime, pollInterval]);

  // Memoized handlers
  const markAsRead = useCallback(async (id: string) => {
    try {
      await handleMarkAsRead(id);
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }, [handleMarkAsRead]);

  const markAllAsRead = useCallback(async () => {
    try {
      await handleMarkAllAsRead();
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }, [handleMarkAllAsRead]);

  const deleteNotification = useCallback(async (id: string) => {
    try {
      await handleDeleteNotification(id);
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }, [handleDeleteNotification]);

  const createNewNotification = useCallback(async (payload: CreateNotificationPayload) => {
    try {
      return await createNotification(payload);
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }, [createNotification]);

  const refresh = useCallback(async () => {
    try {
      await fetchNotifications();
      await refreshStats();
    } catch (error) {
      console.error('Error refreshing notifications:', error);
      throw error;
    }
  }, [fetchNotifications, refreshStats]);

  const clearError = useCallback(() => {
    setError(null);
  }, [setError]);

  // Computed values
  const unreadCount = getUnreadCount();
  const urgentCount = getUrgentCount();
  const hasUnread = unreadCount > 0;
  const hasUrgent = urgentCount > 0;

  // Get recent notifications (last 24 hours)
  const recentNotifications = notifications.filter(
    notification => {
      const dayAgo = new Date();
      dayAgo.setDate(dayAgo.getDate() - 1);
      return notification.timestamp > dayAgo;
    }
  );

  // Get notifications by priority
  const notificationsByPriority = {
    high: notifications.filter(n => n.priority === 'high'),
    medium: notifications.filter(n => n.priority === 'medium'),
    low: notifications.filter(n => n.priority === 'low'),
  };

  // Get notifications by category
  const notificationsByCategory = notifications.reduce((acc, notification) => {
    const category = notification.category || 'general';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(notification);
    return acc;
  }, {} as Record<string, typeof notifications>);

  return {
    // Data
    notifications,
    stats,
    recentNotifications,
    notificationsByPriority,
    notificationsByCategory,
    
    // State
    loading,
    error,
    hasUnread,
    hasUrgent,
    unreadCount,
    urgentCount,
    
    // Actions
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification: createNewNotification,
    refresh,
    clearError,
  };
}

// Hook for notification stats only (lighter version)
export function useNotificationStats() {
  const { stats, refreshStats, getUnreadCount, getUrgentCount } = useNotificationStore();

  const refresh = useCallback(async () => {
    await refreshStats();
  }, [refreshStats]);

  return {
    stats,
    unreadCount: getUnreadCount(),
    urgentCount: getUrgentCount(),
    refresh,
  };
}

// Hook for creating notifications (useful for admin components)
export function useNotificationCreator() {
  const { createNotification, error, setError } = useNotificationStore();

  const create = useCallback(async (payload: CreateNotificationPayload) => {
    try {
      setError(null);
      return await createNotification(payload);
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }, [createNotification, setError]);

  const clearError = useCallback(() => {
    setError(null);
  }, [setError]);

  return {
    create,
    error,
    clearError,
  };
} 