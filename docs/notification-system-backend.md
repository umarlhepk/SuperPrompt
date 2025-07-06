# Notification System Backend Documentation

## Overview

The SuperPrompt extension now includes a complete backend notification system powered by Supabase. This system provides real-time notifications, user-specific messaging, admin controls, and comprehensive analytics.

## Architecture

```
┌─────────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│   React Frontend    │    │   Notification      │    │    Supabase         │
│                     │    │   Store (Zustand)   │    │    Database         │
│ ┌─----------------┐ │    │                     │    │                     │
│ │ NotificationUI  │◄┼────┤ useNotifications()  │◄───┤ notifications table │
│ │ (RigidUI)       │ │    │                     │    │ Real-time subs      │
│ └─────────────────┘ │    │ Real-time updates   │    │ RLS policies        │
│                     │    │ Optimistic UI       │    │                     │
└─────────────────────┘    └─────────────────────┘    └─────────────────────┘
                                      │
                                      ▼
                           ┌─────────────────────┐
                           │ NotificationService │
                           │ NotificationAdmin   │
                           │                     │
                           │ CRUD operations     │
                           │ Bulk operations     │
                           │ Templates           │
                           └─────────────────────┘
```

## Database Setup

### 1. Run the Migration

Execute the SQL migration in your Supabase SQL editor:

```sql
-- Copy and paste contents from:
-- migrations/20240228_create_notifications_table.sql
```

This creates:
- `notifications` table with proper schema
- Row Level Security (RLS) policies
- Indexes for performance
- Helper functions for common operations
- Triggers for automatic timestamp updates

### 2. Verify Tables

After running the migration, verify these tables exist:
- `public.notifications` - Main notifications table
- `public.notification_stats` - View for quick statistics

## Database Schema

```sql
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  priority text CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  is_read boolean DEFAULT false,
  category text,
  action_url text,
  action_label text,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  read_at timestamp with time zone
);
```

## API Services

### NotificationService

Primary service for user-specific notification operations:

```typescript
import { NotificationService } from '../services/notification-service';

// Fetch user's notifications
const notifications = await NotificationService.fetchNotifications();

// Create notification for current user
const notification = await NotificationService.createSystemNotification({
  title: 'Welcome!',
  description: 'Thanks for joining',
  priority: 'medium',
  category: 'onboarding'
});

// Mark as read
await NotificationService.markAsRead(notificationId);

// Mark all as read
await NotificationService.markAllAsRead();

// Delete notification
await NotificationService.deleteNotification(notificationId);

// Get statistics
const stats = await NotificationService.getStats();

// Real-time subscription
const unsubscribe = NotificationService.subscribeToNotifications((payload) => {
  console.log('Real-time update:', payload);
});
```

### NotificationAdminService

Admin service for system-wide operations:

```typescript
import { NotificationAdminService } from '../services/notification-admin-service';

// Send welcome notification to new user
await NotificationAdminService.sendWelcomeNotification(userId, userName);

// Send maintenance alert to all users
await NotificationAdminService.sendMaintenanceNotification('Dec 15th, 2-4 AM PST');

// Send quota warning to specific user
await NotificationAdminService.sendQuotaWarning(userId, 85, 'Pro Plan');

// Bulk notification to specific users
await NotificationAdminService.createBulkNotification({
  title: 'Important Update',
  description: 'New features available',
  priority: 'high',
  userIds: ['user1', 'user2'] // Optional: if not provided, sends to all users
});

// Get global statistics
const globalStats = await NotificationAdminService.getGlobalStats();

// Cleanup old notifications
const deletedCount = await NotificationAdminService.cleanupOldNotifications(30);
```

## React Integration

### useNotifications Hook

Primary hook for components:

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
    refresh
  } = useNotifications({
    autoFetch: true,      // Auto-fetch on mount
    enableRealtime: true, // Enable real-time updates
    pollInterval: 30000   // Fallback polling interval
  });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h3>Notifications ({unreadCount} unread)</h3>
      {notifications.map(notification => (
        <div key={notification.id}>
          <h4>{notification.title}</h4>
          <p>{notification.description}</p>
          {!notification.isRead && (
            <button onClick={() => markAsRead(notification.id)}>
              Mark as Read
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
```

### useNotificationStats Hook

Lightweight hook for badges/counters:

```typescript
import { useNotificationStats } from '../hooks/useNotifications';

function NotificationBadge() {
  const { unreadCount, urgentCount } = useNotificationStats();
  
  return (
    <div>
      {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      {urgentCount > 0 && <span className="urgent">!</span>}
    </div>
  );
}
```

## Notification Templates

Pre-built templates for common notifications:

```typescript
import { NotificationAdminService, SYSTEM_NOTIFICATION_TEMPLATES } from '../services/notification-admin-service';

// Available templates:
// - WELCOME: Welcome new users
// - MAINTENANCE: System maintenance alerts
// - QUOTA_WARNING: Usage quota warnings
// - FEATURE_ANNOUNCEMENT: New feature announcements
// - SECURITY_ALERT: Security-related alerts

// Use template with variables
await NotificationAdminService.createFromTemplate('MAINTENANCE', {
  date: 'Dec 15th, 2-4 AM PST',
  duration: '2 hours'
});

// Custom template variables
await NotificationAdminService.createFromTemplate('QUOTA_WARNING', {
  percentage: '85',
  planName: 'Pro Plan'
}, [userId]); // Optional: specific user IDs
```

## Real-time Features

The system includes real-time capabilities:

1. **Automatic Updates**: New notifications appear instantly
2. **Read Status Sync**: Mark as read across all devices
3. **Deletion Sync**: Deleted notifications sync in real-time
4. **Fallback Polling**: If real-time fails, falls back to polling

## Error Handling

The system includes comprehensive error handling:

```typescript
const { error, clearError } = useNotifications();

// Handle errors
if (error) {
  console.error('Notification error:', error);
  // Show user-friendly message
  // Auto-retry with exponential backoff
  clearError(); // Clear error when appropriate
}
```

## Performance Optimizations

1. **Optimistic UI**: Updates happen immediately, sync with backend
2. **Efficient Queries**: Indexed database queries
3. **Smart Subscriptions**: Only subscribe to user's notifications
4. **Automatic Cleanup**: Old read notifications are automatically cleaned up
5. **Pagination**: Support for paginated notification loading

## Security

1. **Row Level Security (RLS)**: Users only see their own notifications
2. **Authentication Required**: All operations require valid user session
3. **Input Validation**: All inputs are validated and sanitized
4. **HTTPS Only**: All communications encrypted

## Testing

Test the notification system:

```bash
# Run the test script
npm run test:notifications

# Or create a test notification manually:
node scripts/test-notifications.js
```

## Database Functions

The migration includes several helper functions:

```sql
-- Mark all notifications as read for a user
SELECT mark_all_notifications_read('user-uuid-here');

-- Create system notification
SELECT create_system_notification(
  'user-uuid-here',
  'Test Title',
  'Test Description',
  'high',
  'system'
);

-- Cleanup old notifications (30 days)
SELECT cleanup_old_notifications(30);
```

## Monitoring and Analytics

Track notification performance:

```typescript
// Get global statistics
const stats = await NotificationAdminService.getGlobalStats();

console.log('Total notifications:', stats.totalNotifications);
console.log('Total unread:', stats.totalUnread);
console.log('By priority:', stats.notificationsByPriority);
console.log('By category:', stats.notificationsByCategory);
```

## Troubleshooting

### Common Issues

1. **Real-time not working**: Check Supabase real-time settings and user authentication
2. **Notifications not appearing**: Verify RLS policies and user permissions
3. **Performance issues**: Check database indexes and query performance

### Debug Mode

Enable debug logging:

```typescript
// Add to your component
useEffect(() => {
  // Enable debug logging
  localStorage.setItem('notification-debug', 'true');
}, []);
```

## Migration Checklist

- [ ] Run database migration SQL
- [ ] Verify tables and indexes created
- [ ] Test RLS policies
- [ ] Update environment variables
- [ ] Test real-time subscriptions
- [ ] Verify notification creation/reading
- [ ] Test admin functions
- [ ] Set up monitoring

## Production Considerations

1. **Database Scaling**: Monitor notification table size and implement archiving
2. **Real-time Limits**: Supabase has real-time connection limits
3. **Rate Limiting**: Implement rate limiting for notification creation
4. **Monitoring**: Set up alerts for notification system health
5. **Backups**: Ensure notification data is included in backups

---

The notification system is now ready for production use with full backend support, real-time updates, and comprehensive admin controls. 