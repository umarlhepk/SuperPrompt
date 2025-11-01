import { create } from 'zustand';
import { NotificationService, Notification, CreateNotificationPayload, NotificationStats } from '../services/notification-service';

interface NotificationStore {
  notifications: Notification[];
  stats: NotificationStats | null;
  loading: boolean;
  error: string | null;
  
  // Core actions (RigidUI compatible)
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  updateNotification: (id: string, updates: Partial<Notification>) => void;
  deleteNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  
  // Backend actions
  fetchNotifications: () => Promise<Notification[]>;
  createNotification: (payload: CreateNotificationPayload) => Promise<Notification>;
  handleMarkAsRead: (id: string) => Promise<void>;
  handleMarkAllAsRead: () => Promise<void>;
  handleDeleteNotification: (id: string) => Promise<void>;
  refreshStats: () => Promise<void>;
  
  // Real-time subscription
  subscribeToRealtime: () => () => void;
  unsubscribeFromRealtime: () => void;
  
  // Stats
  getUnreadCount: () => number;
  getUrgentCount: () => number;
  
  // Error handling
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  
  // Utility
  initializeWithMockData: () => void;
}

// Mock data for demonstration
const getMockNotifications = (): Notification[] => [
  {
    id: 'notif_001',
    title: 'Security Alert',
    description: 'New login detected from Chrome on Windows. Please verify this was you.',
    priority: 'high',
    isRead: false,
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    category: 'security',
    actionLabel: 'Review'
  },
  {
    id: 'notif_002',
    title: 'System Maintenance',
    description: 'Scheduled maintenance window on Dec 15th, 2-4 AM PST. Services may be briefly unavailable.',
    priority: 'medium',
    isRead: false,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    category: 'system'
  },
  {
    id: 'notif_003',
    title: 'Usage Warning',
    description: 'You\'ve used 85% of your monthly API quota. Consider upgrading your plan.',
    priority: 'high',
    isRead: true,
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    category: 'billing',
    actionLabel: 'Upgrade Plan'
  },
  {
    id: 'notif_004',
    title: 'New Feature Available',
    description: 'Advanced Analytics dashboard is now available in your account settings.',
    priority: 'low',
    isRead: false,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    category: 'feature',
    actionLabel: 'Explore'
  }
];

let realtimeUnsubscribe: (() => void) | null = null;

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  stats: null,
  loading: false,
  error: null,
  
  // Local state actions
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        {
          ...notification,
          id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date(),
        },
        ...state.notifications,
      ],
    })),

  updateNotification: (id, updates) =>
    set((state) => ({
      notifications: state.notifications.map((notification) =>
        notification.id === id ? { ...notification, ...updates } : notification
      ),
    })),

  deleteNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((notification) =>
        notification.id === id
          ? { ...notification, isRead: true }
          : notification
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((notification) => ({
        ...notification,
        isRead: true,
      })),
    })),

  clearAll: () => set({ notifications: [] }),

  // Backend actions
  fetchNotifications: async () => {
    const { setLoading, setError } = get();
    try {
      setLoading(true);
      setError(null);
      
      const notifications = await NotificationService.fetchNotifications();
      
      // If no notifications from backend, use mock data
      if (notifications.length === 0) {
        const mockData = getMockNotifications();
        set({ notifications: mockData });
        return mockData;
      }
      
      set({ notifications });
      return notifications;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch notifications';
      console.warn('Using mock notifications:', errorMessage);
      
      // Always use mock data on error (for demo purposes)
      const mockData = getMockNotifications();
      set({ notifications: mockData, error: null }); // Don't show error, just use mocks
      return mockData;
    } finally {
      setLoading(false);
    }
  },

  createNotification: async (payload: CreateNotificationPayload) => {
    const { setError } = get();
    try {
      setError(null);
      const notification = await NotificationService.createSystemNotification(payload);
      
      // Add to local state immediately for optimistic UI
      set((state) => ({
        notifications: [notification, ...state.notifications],
      }));
      
      return notification;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create notification';
      setError(errorMessage);
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  handleMarkAsRead: async (id: string) => {
    const { markAsRead, setError } = get();
    try {
      setError(null);
      
      // Optimistic update
      markAsRead(id);
      
      // Sync with backend
      await NotificationService.markAsRead(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark as read';
      setError(errorMessage);
      console.error('Error marking notification as read:', error);
      
      // Revert optimistic update on error
      set((state) => ({
        notifications: state.notifications.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: false }
            : notification
        ),
      }));
    }
  },

  handleMarkAllAsRead: async () => {
    const { markAllAsRead, setError } = get();
    try {
      setError(null);
      
      // Store current state for potential rollback
      const currentNotifications = get().notifications;
      
      // Optimistic update
      markAllAsRead();
      
      // Sync with backend
      await NotificationService.markAllAsRead();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark all as read';
      setError(errorMessage);
      console.error('Error marking all notifications as read:', error);
      
      // Revert on error - fetch fresh data
      get().fetchNotifications();
    }
  },

  handleDeleteNotification: async (id: string) => {
    const { deleteNotification, setError } = get();
    try {
      setError(null);
      
      // Store the notification for potential rollback
      const notification = get().notifications.find(n => n.id === id);
      
      // Optimistic delete
      deleteNotification(id);
      
      // Sync with backend
      await NotificationService.deleteNotification(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete notification';
      setError(errorMessage);
      console.error('Error deleting notification:', error);
      
      // Revert on error - fetch fresh data
      get().fetchNotifications();
    }
  },

  refreshStats: async () => {
    const { setError } = get();
    try {
      setError(null);
      const stats = await NotificationService.getStats();
      set({ stats });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch stats';
      setError(errorMessage);
      console.error('Error fetching notification stats:', error);
    }
  },

  // Real-time subscription management
  subscribeToRealtime: () => {
    const { updateNotification, addNotification, deleteNotification } = get();
    
    // Clean up existing subscription
    if (realtimeUnsubscribe) {
      realtimeUnsubscribe();
    }
    
    // Subscribe to real-time updates
    realtimeUnsubscribe = NotificationService.subscribeToNotifications((payload) => {
      const { eventType, new: newNotification, old: oldNotification } = payload;
      
      switch (eventType) {
        case 'INSERT':
          if (newNotification) {
            const notification: Notification = {
              id: newNotification.id,
              title: newNotification.title,
              description: newNotification.description,
              priority: newNotification.priority,
              isRead: newNotification.is_read,
              timestamp: new Date(newNotification.created_at),
              category: newNotification.category || undefined,
              actionUrl: newNotification.action_url || undefined,
              actionLabel: newNotification.action_label || undefined,
              metadata: newNotification.metadata || undefined,
            };
            
            // Check if notification already exists to avoid duplicates
            const exists = get().notifications.some(n => n.id === notification.id);
            if (!exists) {
              set((state) => ({
                notifications: [notification, ...state.notifications],
              }));
            }
          }
          break;
          
        case 'UPDATE':
          if (newNotification) {
            const updatedNotification: Notification = {
              id: newNotification.id,
              title: newNotification.title,
              description: newNotification.description,
              priority: newNotification.priority,
              isRead: newNotification.is_read,
              timestamp: new Date(newNotification.created_at),
              category: newNotification.category || undefined,
              actionUrl: newNotification.action_url || undefined,
              actionLabel: newNotification.action_label || undefined,
              metadata: newNotification.metadata || undefined,
            };
            
            set((state) => ({
              notifications: state.notifications.map((notification) =>
                notification.id === updatedNotification.id ? updatedNotification : notification
              ),
            }));
          }
          break;
          
        case 'DELETE':
          if (oldNotification) {
            deleteNotification(oldNotification.id);
          }
          break;
      }
      
      // Refresh stats after any change
      get().refreshStats();
    });
    
    return realtimeUnsubscribe;
  },

  unsubscribeFromRealtime: () => {
    if (realtimeUnsubscribe) {
      realtimeUnsubscribe();
      realtimeUnsubscribe = null;
    }
    NotificationService.unsubscribeFromNotifications();
  },

  getUnreadCount: () => {
    const { notifications } = get();
    return notifications.filter((n) => !n.isRead).length;
  },

  getUrgentCount: () => {
    const { notifications } = get();
    return notifications.filter(
      (n) => n.priority === 'high' && !n.isRead
    ).length;
  },

  setError: (error: string | null) => set({ error }),
  setLoading: (loading: boolean) => set({ loading }),

  initializeWithMockData: () => {
    set({ notifications: getMockNotifications() });
  },
})); 