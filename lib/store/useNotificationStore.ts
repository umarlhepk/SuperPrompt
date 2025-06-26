import { create } from 'zustand';

// Simplified notification types for extension
export type NotificationPriority = 'low' | 'medium' | 'high' | 'critical';
export type NotificationCategory = 'system' | 'security' | 'billing' | 'feature';
export type NotificationStatus = 'unread' | 'read' | 'starred';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  status: NotificationStatus;
  timestamp: Date;
  actionUrl?: string;
  actionLabel?: string;
}

interface NotificationStore {
  notifications: NotificationItem[];
  
  // Basic actions
  addNotification: (notification: Omit<NotificationItem, 'id' | 'timestamp'>) => void;
  updateNotification: (id: string, updates: Partial<NotificationItem>) => void;
  deleteNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  
  // Stats
  getUnreadCount: () => number;
  getUrgentCount: () => number;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  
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
          ? { ...notification, status: 'read' as NotificationStatus }
          : notification
      ),
    })),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((notification) => ({
        ...notification,
        status: 'read' as NotificationStatus,
      })),
    })),

  clearAll: () => set({ notifications: [] }),

  getUnreadCount: () => {
    const { notifications } = get();
    return notifications.filter((n) => n.status === 'unread').length;
  },

  getUrgentCount: () => {
    const { notifications } = get();
    return notifications.filter(
      (n) => (n.priority === 'critical' || n.priority === 'high') && n.status === 'unread'
    ).length;
  },
})); 