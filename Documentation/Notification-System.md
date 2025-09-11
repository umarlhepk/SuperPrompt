# SuperPrompt Notification System - Complete Documentation

## Overview

The SuperPrompt Notification System is a comprehensive real-time notification platform built on Supabase that provides user-specific messaging, admin controls, and advanced analytics. The system is designed specifically for Chrome extension environments with optimized performance and minimal resource usage.

## System Architecture

### Core Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Notification System                       │
├─────────────────────────────────────────────────────────────┤
│  Frontend (React)     │  State Management  │  Backend (Supabase) │
│  ├─ NotificationUI    │  ├─ Zustand Store  │  ├─ Database Tables │
│  ├─ Real-time Updates │  ├─ useNotifications│  ├─ RLS Policies    │
│  ├─ Admin Controls    │  ├─ Optimistic UI  │  ├─ Real-time Subs  │
│  └─ Analytics Dashboard│  └─ Error Handling │  └─ Helper Functions │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

```
System Event → Admin Service → Database Insert → Real-time Sync → UI Update → User Action
```

## Database Schema

### Notifications Table

```sql
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  priority text CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  is_read boolean DEFAULT false,
  category text CHECK (category IN ('system', 'security', 'billing', 'feature', 'maintenance')),
  action_url text,
  action_label text,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  read_at timestamp with time zone
);
```

### Performance Indexes

```sql
-- Performance optimization indexes
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);
CREATE INDEX idx_notifications_priority ON public.notifications(priority);
CREATE INDEX idx_notifications_category ON public.notifications(category);
CREATE INDEX idx_notifications_user_read ON public.notifications(user_id, is_read);
```

### Row Level Security (RLS)

```sql
-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can only see their own notifications
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Users can update their own notifications
CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- System can create notifications for any user
CREATE POLICY "System can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (true);
```

## API Services

### NotificationService (User Operations)

Primary service for user-specific notification operations:

```typescript
import { NotificationService } from '../services/notification-service';

// Fetch user's notifications with pagination
const notifications = await NotificationService.fetchNotifications({
  limit: 20,
  offset: 0,
  includeRead: false
});

// Create system notification for current user
const notification = await NotificationService.createSystemNotification({
  title: 'Welcome to SuperPrompt!',
  description: 'Thanks for joining our community',
  priority: 'medium',
  category: 'onboarding',
  actionUrl: '/dashboard',
  actionLabel: 'Get Started'
});

// Mark notification as read
await NotificationService.markAsRead(notificationId);

// Mark all notifications as read
await NotificationService.markAllAsRead();

// Delete notification
await NotificationService.deleteNotification(notificationId);

// Get notification statistics
const stats = await NotificationService.getStats();

// Subscribe to real-time updates
const unsubscribe = NotificationService.subscribeToNotifications((payload) => {
  console.log('Real-time update:', payload);
});
```

### NotificationAdminService (Admin Operations)

Admin service for system-wide operations:

```typescript
import { NotificationAdminService } from '../services/notification-admin-service';

// Send welcome notification to new user
await NotificationAdminService.sendWelcomeNotification(userId, userName);

// Send maintenance alert to all users
await NotificationAdminService.sendMaintenanceNotification(
  'Dec 15th, 2-4 AM PST',
  'Scheduled maintenance for system updates'
);

// Send quota warning to specific user
await NotificationAdminService.sendQuotaWarning(userId, 85, 'Pro Plan');

// Bulk notification to specific users
await NotificationAdminService.createBulkNotification({
  title: 'Important Update',
  description: 'New features available in SuperPrompt',
  priority: 'high',
  category: 'feature',
  userIds: ['user1', 'user2'] // Optional: if not provided, sends to all users
});

// Get global statistics
const globalStats = await NotificationAdminService.getGlobalStats();

// Cleanup old notifications (30 days)
const deletedCount = await NotificationAdminService.cleanupOldNotifications(30);
```

## React Integration

### useNotifications Hook

Primary hook for components with comprehensive functionality:

```typescript
import { useNotifications } from '../hooks/useNotifications';

function NotificationComponent() {
  const {
    notifications,
    loading,
    error,
    unreadCount,
    urgentCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh,
    clearError
  } = useNotifications({
    autoFetch: true,      // Auto-fetch on mount
    enableRealtime: true, // Enable real-time updates
    pollInterval: 30000,  // Fallback polling interval
    limit: 20,           // Pagination limit
    includeRead: false    // Only unread notifications
  });

  if (loading) return <div className="loading">Loading notifications...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="notification-center">
      <div className="header">
        <h3>Notifications ({unreadCount} unread)</h3>
        {urgentCount > 0 && <span className="urgent-badge">{urgentCount}</span>}
        <button onClick={markAllAsRead}>Mark All Read</button>
      </div>
      
      <div className="notifications-list">
        {notifications.map(notification => (
          <div 
            key={notification.id} 
            className={`notification ${notification.isRead ? 'read' : 'unread'} ${notification.priority}`}
          >
            <div className="notification-content">
              <h4>{notification.title}</h4>
              <p>{notification.description}</p>
              <div className="metadata">
                <span className="category">{notification.category}</span>
                <span className="timestamp">{formatTimestamp(notification.createdAt)}</span>
              </div>
            </div>
            
            <div className="notification-actions">
              {!notification.isRead && (
                <button onClick={() => markAsRead(notification.id)}>
                  Mark Read
                </button>
              )}
              {notification.actionUrl && (
                <button onClick={() => window.open(notification.actionUrl)}>
                  {notification.actionLabel || 'View'}
                </button>
              )}
              <button onClick={() => deleteNotification(notification.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### useNotificationStats Hook

Lightweight hook for badges and counters:

```typescript
import { useNotificationStats } from '../hooks/useNotifications';

function NotificationBadge() {
  const { unreadCount, urgentCount, loading } = useNotificationStats();
  
  if (loading) return <div className="badge-loading">...</div>;
  
  return (
    <div className="notification-badge">
      {unreadCount > 0 && (
        <span className="unread-badge">{unreadCount}</span>
      )}
      {urgentCount > 0 && (
        <span className="urgent-indicator">!</span>
      )}
    </div>
  );
}
```

## Notification Templates

### Pre-built Templates

System includes pre-built templates for common notification types:

```typescript
import { NotificationAdminService, SYSTEM_NOTIFICATION_TEMPLATES } from '../services/notification-admin-service';

// Available templates:
const templates = {
  WELCOME: {
    title: 'Welcome to SuperPrompt!',
    description: 'Thanks for joining our community. Get started with your first prompt enhancement.',
    priority: 'medium',
    category: 'onboarding',
    actionUrl: '/dashboard',
    actionLabel: 'Get Started'
  },
  
  MAINTENANCE: {
    title: 'Scheduled Maintenance',
    description: 'System maintenance scheduled for {date}. Expected duration: {duration}.',
    priority: 'high',
    category: 'maintenance',
    actionUrl: '/status',
    actionLabel: 'View Status'
  },
  
  QUOTA_WARNING: {
    title: 'Usage Quota Warning',
    description: 'You\'ve used {percentage}% of your {planName} quota. Consider upgrading for unlimited access.',
    priority: 'medium',
    category: 'billing',
    actionUrl: '/upgrade',
    actionLabel: 'Upgrade Now'
  },
  
  FEATURE_ANNOUNCEMENT: {
    title: 'New Feature Available',
    description: '{featureName} is now available! {description}',
    priority: 'medium',
    category: 'feature',
    actionUrl: '/features',
    actionLabel: 'Learn More'
  },
  
  SECURITY_ALERT: {
    title: 'Security Alert',
    description: '{alertDescription}. Please review your account security.',
    priority: 'critical',
    category: 'security',
    actionUrl: '/security',
    actionLabel: 'Review Security'
  }
};

// Use template with variables
await NotificationAdminService.createFromTemplate('MAINTENANCE', {
  date: 'Dec 15th, 2-4 AM PST',
  duration: '2 hours'
});

// Custom template with specific users
await NotificationAdminService.createFromTemplate('QUOTA_WARNING', {
  percentage: '85',
  planName: 'Pro Plan'
}, [userId]); // Optional: specific user IDs
```

## Real-time Features

### WebSocket Integration

The system includes comprehensive real-time capabilities:

```typescript
// Real-time subscription setup
const setupRealtimeSubscription = () => {
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  const subscription = supabase
    .channel('notifications')
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'notifications',
      filter: `user_id=eq.${userId}`
    }, (payload) => {
      console.log('Real-time notification update:', payload);
      
      switch (payload.eventType) {
        case 'INSERT':
          addNotification(payload.new);
          break;
        case 'UPDATE':
          updateNotification(payload.new);
          break;
        case 'DELETE':
          removeNotification(payload.old.id);
          break;
      }
    })
    .subscribe();
    
  return () => {
    subscription.unsubscribe();
  };
};
```

### Fallback Polling

If real-time fails, the system falls back to polling:

```typescript
const usePollingFallback = (interval = 30000) => {
  useEffect(() => {
    if (!realtimeEnabled) {
      const pollInterval = setInterval(() => {
        refreshNotifications();
      }, interval);
      
      return () => clearInterval(pollInterval);
    }
  }, [realtimeEnabled, interval]);
};
```

## UI Components

### Notification Center (Extension Popup)

Optimized for Chrome extension popup dimensions (320px width):

```typescript
function NotificationCenter() {
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  
  return (
    <div className="notification-center">
      {/* Header */}
      <div className="notification-header">
        <div className="header-left">
          <Bell className="notification-icon" />
          <span className="title">Notifications</span>
          {unreadCount > 0 && (
            <span className="unread-badge">{unreadCount}</span>
          )}
        </div>
        <div className="header-right">
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} className="mark-all-read">
              Mark All Read
            </button>
          )}
        </div>
      </div>
      
      {/* Search (only if 3+ notifications) */}
      {notifications.length >= 3 && (
        <div className="search-container">
          <Search className="search-icon" />
          <input 
            type="text" 
            placeholder="Search notifications..." 
            className="search-input"
          />
        </div>
      )}
      
      {/* Notifications List */}
      <div className="notifications-list">
        {notifications.map(notification => (
          <NotificationItem 
            key={notification.id} 
            notification={notification}
            onMarkRead={markAsRead}
            onDelete={deleteNotification}
          />
        ))}
      </div>
      
      {/* Footer */}
      <div className="notification-footer">
        <span className="count">{notifications.length} notifications</span>
        <button className="settings-button">
          <Settings className="settings-icon" />
        </button>
      </div>
    </div>
  );
}
```

### Notification Item Component

```typescript
function NotificationItem({ notification, onMarkRead, onDelete }) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      className={`notification-item ${notification.priority} ${notification.isRead ? 'read' : 'unread'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Priority Indicator */}
      <div className={`priority-indicator ${notification.priority}`}>
        {notification.priority === 'critical' && <AlertCircle />}
        {notification.priority === 'high' && <AlertTriangle />}
        {notification.priority === 'medium' && <Info />}
        {notification.priority === 'low' && <Bell />}
      </div>
      
      {/* Content */}
      <div className="notification-content">
        <div className="notification-header">
          <h4 className="title">{notification.title}</h4>
          <span className="timestamp">{formatRelativeTime(notification.createdAt)}</span>
        </div>
        <p className="description">{notification.description}</p>
        
        {/* Action Button */}
        {notification.actionUrl && (
          <button 
            className="action-button"
            onClick={() => window.open(notification.actionUrl)}
          >
            {notification.actionLabel || 'View'}
          </button>
        )}
      </div>
      
      {/* Actions (hover reveal) */}
      {isHovered && (
        <div className="notification-actions">
          {!notification.isRead && (
            <button 
              className="mark-read"
              onClick={() => onMarkRead(notification.id)}
            >
              <Check />
            </button>
          )}
          <button 
            className="delete"
            onClick={() => onDelete(notification.id)}
          >
            <Trash2 />
          </button>
        </div>
      )}
    </div>
  );
}
```

## Performance Optimizations

### Database Optimizations

```sql
-- Efficient queries with proper indexing
CREATE INDEX CONCURRENTLY idx_notifications_user_read_created 
ON public.notifications(user_id, is_read, created_at DESC);

-- Partial indexes for common queries
CREATE INDEX CONCURRENTLY idx_notifications_unread 
ON public.notifications(user_id, created_at DESC) 
WHERE is_read = false;

-- Statistics for query optimization
ANALYZE public.notifications;
```

### Frontend Optimizations

```typescript
// Optimistic UI updates
const markAsReadOptimistic = (notificationId) => {
  // Update UI immediately
  setNotifications(prev => 
    prev.map(n => 
      n.id === notificationId 
        ? { ...n, isRead: true, readAt: new Date().toISOString() }
        : n
    )
  );
  
  // Sync with backend
  NotificationService.markAsRead(notificationId)
    .catch(() => {
      // Revert on error
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId 
            ? { ...n, isRead: false, readAt: null }
            : n
        )
      );
    });
};

// Memoized components for performance
const NotificationItem = React.memo(({ notification, onMarkRead, onDelete }) => {
  // Component implementation
});

// Virtual scrolling for large lists
const VirtualizedNotificationList = ({ notifications }) => {
  return (
    <FixedSizeList
      height={400}
      itemCount={notifications.length}
      itemSize={80}
      itemData={notifications}
    >
      {({ index, style, data }) => (
        <div style={style}>
          <NotificationItem notification={data[index]} />
        </div>
      )}
    </FixedSizeList>
  );
};
```

## Security Implementation

### Data Protection

```typescript
// Input validation and sanitization
const validateNotification = (notification) => {
  const schema = z.object({
    title: z.string().min(1).max(200).trim(),
    description: z.string().min(1).max(1000).trim(),
    priority: z.enum(['low', 'medium', 'high', 'critical']),
    category: z.enum(['system', 'security', 'billing', 'feature', 'maintenance']),
    actionUrl: z.string().url().optional(),
    actionLabel: z.string().max(50).optional(),
    metadata: z.record(z.any()).optional()
  });
  
  return schema.parse(notification);
};

// Rate limiting for notification creation
const rateLimitNotifications = async (userId) => {
  const recentCount = await supabase
    .from('notifications')
    .select('id', { count: 'exact' })
    .eq('user_id', userId)
    .gte('created_at', new Date(Date.now() - 60000).toISOString());
    
  if (recentCount.count > 10) {
    throw new Error('Rate limit exceeded');
  }
};
```

### Access Control

```sql
-- Admin-only functions
CREATE OR REPLACE FUNCTION create_bulk_notification(
  notification_data jsonb,
  target_user_ids uuid[] DEFAULT NULL
) RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only allow service role to execute
  IF auth.role() != 'service_role' THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  
  -- Implementation here
END;
$$;
```

## Monitoring and Analytics

### Performance Metrics

```typescript
// Real-time performance monitoring
const trackNotificationMetrics = {
  // Delivery metrics
  deliveryTime: Date.now() - notification.createdAt,
  
  // Engagement metrics
  readRate: notifications.filter(n => n.isRead).length / notifications.length,
  
  // Action metrics
  actionClickRate: notifications.filter(n => n.actionClicked).length / notifications.length,
  
  // Error metrics
  errorRate: failedOperations / totalOperations
};

// Analytics dashboard data
const getAnalyticsData = async () => {
  const stats = await supabase
    .from('notifications')
    .select(`
      priority,
      category,
      is_read,
      created_at,
      read_at
    `);
    
  return {
    totalNotifications: stats.length,
    unreadCount: stats.filter(s => !s.is_read).length,
    readRate: stats.filter(s => s.is_read).length / stats.length,
    averageReadTime: calculateAverageReadTime(stats),
    priorityDistribution: groupBy(stats, 'priority'),
    categoryDistribution: groupBy(stats, 'category')
  };
};
```

## Testing and Quality Assurance

### Unit Tests

```typescript
// Notification service tests
describe('NotificationService', () => {
  test('should create notification successfully', async () => {
    const notification = await NotificationService.createSystemNotification({
      title: 'Test Notification',
      description: 'Test description',
      priority: 'medium',
      category: 'system'
    });
    
    expect(notification).toBeDefined();
    expect(notification.title).toBe('Test Notification');
  });
  
  test('should mark notification as read', async () => {
    const notification = await NotificationService.createSystemNotification({
      title: 'Test',
      description: 'Test',
      priority: 'medium',
      category: 'system'
    });
    
    await NotificationService.markAsRead(notification.id);
    
    const updated = await NotificationService.fetchNotifications();
    const found = updated.find(n => n.id === notification.id);
    expect(found.isRead).toBe(true);
  });
});
```

### Integration Tests

```typescript
// Real-time integration tests
describe('Real-time Notifications', () => {
  test('should receive real-time updates', async (done) => {
    const unsubscribe = NotificationService.subscribeToNotifications((payload) => {
      expect(payload.eventType).toBe('INSERT');
      expect(payload.new.title).toBe('Real-time Test');
      unsubscribe();
      done();
    });
    
    await NotificationService.createSystemNotification({
      title: 'Real-time Test',
      description: 'Testing real-time updates',
      priority: 'medium',
      category: 'system'
    });
  });
});
```

## Deployment and Configuration

### Environment Setup

```bash
# Supabase configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Notification system configuration
VITE_NOTIFICATION_POLL_INTERVAL=30000
VITE_NOTIFICATION_MAX_ITEMS=50
VITE_NOTIFICATION_CLEANUP_DAYS=30
```

### Database Migration

```sql
-- Run migration script
-- migrations/20240228_create_notifications_table.sql

-- Verify tables created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name = 'notifications';

-- Verify RLS policies
SELECT policyname FROM pg_policies WHERE tablename = 'notifications';
```

## Troubleshooting

### Common Issues

#### Real-time Not Working
```typescript
// Debug real-time connection
const debugRealtime = () => {
  const supabase = createClient(supabaseUrl, supabaseKey);
  
  supabase.realtime.onOpen(() => console.log('Real-time connected'));
  supabase.realtime.onClose(() => console.log('Real-time disconnected'));
  supabase.realtime.onError((error) => console.error('Real-time error:', error));
};
```

#### Performance Issues
```sql
-- Check query performance
EXPLAIN ANALYZE SELECT * FROM notifications 
WHERE user_id = 'user-uuid' AND is_read = false 
ORDER BY created_at DESC LIMIT 20;

-- Check index usage
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read 
FROM pg_stat_user_indexes 
WHERE tablename = 'notifications';
```

## Production Considerations

### Scaling Strategies

1. **Database Scaling**: Monitor notification table size and implement archiving
2. **Real-time Limits**: Supabase has real-time connection limits
3. **Rate Limiting**: Implement rate limiting for notification creation
4. **Monitoring**: Set up alerts for notification system health
5. **Backups**: Ensure notification data is included in backups

### Maintenance Tasks

```sql
-- Cleanup old notifications (run weekly)
SELECT cleanup_old_notifications(30);

-- Update statistics (run daily)
ANALYZE notifications;

-- Monitor table size
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE tablename = 'notifications';
```

---

*This comprehensive notification system documentation provides complete coverage of SuperPrompt's notification platform, including architecture, implementation, testing, and production considerations for developers and technical stakeholders.*
