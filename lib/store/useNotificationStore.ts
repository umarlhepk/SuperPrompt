import { create } from 'zustand';

// RigidUI-compatible notification interface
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
}

interface NotificationStore {
  notifications: Notification[];
  
  // Core actions (RigidUI compatible)
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  updateNotification: (id: string, updates: Partial<Notification>) => void;
  deleteNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  
  // RigidUI async action handlers
  fetchNotifications: () => Promise<Notification[]>;
  handleMarkAsRead: (id: string) => Promise<void>;
  handleMarkAllAsRead: () => Promise<void>;
  handleDeleteNotification: (id: string) => Promise<void>;
  
  // Stats
  getUnreadCount: () => number;
  getUrgentCount: () => number;
  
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

  // RigidUI-compatible async handlers
  fetchNotifications: async () => {
    const { notifications } = get();
    // If no notifications exist, return mock data
    if (notifications.length === 0) {
      const mockData = getMockNotifications();
      set({ notifications: mockData });
      return mockData;
    }
    return notifications;
  },

  handleMarkAsRead: async (id: string) => {
    const { markAsRead } = get();
    markAsRead(id);
    // Here you could add API call to sync with backend
    console.log(`Marked notification ${id} as read`);
  },

  handleMarkAllAsRead: async () => {
    const { markAllAsRead } = get();
    markAllAsRead();
    // Here you could add API call to sync with backend
    console.log('Marked all notifications as read');
  },

  handleDeleteNotification: async (id: string) => {
    const { deleteNotification } = get();
    deleteNotification(id);
    // Here you could add API call to sync with backend
    console.log(`Deleted notification ${id}`);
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

  initializeWithMockData: () => {
    set({ notifications: getMockNotifications() });
  },
})); 