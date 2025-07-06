import { supabase } from '../supabase';
import { NotificationService, CreateNotificationPayload, Notification } from './notification-service';

export interface BulkNotificationPayload extends CreateNotificationPayload {
  userIds?: string[]; // If provided, send to specific users. If not, send to all users
}

export interface NotificationTemplate {
  id: string;
  name: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  variables?: string[]; // Template variables like {{userName}}, {{date}}
}

// Predefined system notification templates
export const SYSTEM_NOTIFICATION_TEMPLATES: Record<string, NotificationTemplate> = {
  WELCOME: {
    id: 'welcome',
    name: 'Welcome Message',
    title: 'Welcome to SuperPrompt!',
    description: 'Thanks for joining! Get started by exploring our features and creating your first prompts.',
    priority: 'medium',
    category: 'onboarding',
    actionLabel: 'Get Started',
    variables: ['userName']
  },
  MAINTENANCE: {
    id: 'maintenance',
    name: 'Maintenance Alert',
    title: 'Scheduled Maintenance',
    description: 'We\'ll be performing scheduled maintenance on {{date}}. Services may be temporarily unavailable.',
    priority: 'high',
    category: 'system',
    variables: ['date', 'duration']
  },
  QUOTA_WARNING: {
    id: 'quota_warning',
    name: 'Quota Warning',
    title: 'Usage Warning',
    description: 'You\'ve used {{percentage}}% of your monthly quota. Consider upgrading your plan to avoid interruptions.',
    priority: 'high',
    category: 'billing',
    actionLabel: 'Upgrade Plan',
    variables: ['percentage', 'planName']
  },
  FEATURE_ANNOUNCEMENT: {
    id: 'feature_announcement',
    name: 'New Feature',
    title: 'New Feature Available!',
    description: '{{featureName}} is now available in your account. {{description}}',
    priority: 'medium',
    category: 'feature',
    actionLabel: 'Try It Now',
    variables: ['featureName', 'description']
  },
  SECURITY_ALERT: {
    id: 'security_alert',
    name: 'Security Alert',
    title: 'Security Alert',
    description: 'We detected {{activity}} on your account. If this wasn\'t you, please secure your account immediately.',
    priority: 'high',
    category: 'security',
    actionLabel: 'Review Security',
    variables: ['activity', 'location', 'time']
  }
};

export class NotificationAdminService {
  /**
   * Get all users (for admin operations)
   */
  private static async getAllUsers(): Promise<{ id: string; email: string; full_name: string }[]> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, full_name');

      if (error) {
        console.error('Error fetching users:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('NotificationAdminService.getAllUsers error:', error);
      throw error;
    }
  }

  /**
   * Create notification for specific users
   */
  static async createBulkNotification(
    payload: BulkNotificationPayload,
    variables?: Record<string, string>
  ): Promise<Notification[]> {
    try {
      let targetUsers: { id: string; email: string; full_name: string }[];

      if (payload.userIds && payload.userIds.length > 0) {
        // Get specific users
        const { data, error } = await supabase
          .from('users')
          .select('id, email, full_name')
          .in('id', payload.userIds);

        if (error) {
          console.error('Error fetching specific users:', error);
          throw error;
        }

        targetUsers = data || [];
      } else {
        // Get all users
        targetUsers = await this.getAllUsers();
      }

      const results: Notification[] = [];

      // Create notifications for each user
      for (const user of targetUsers) {
        try {
          // Replace template variables if provided
          let title = payload.title;
          let description = payload.description;

          if (variables) {
            // Add default user variables
            const userVariables = {
              ...variables,
              userName: user.full_name,
              userEmail: user.email,
            };

            // Replace variables in title and description
            Object.entries(userVariables).forEach(([key, value]) => {
              const placeholder = `{{${key}}}`;
              title = title.replace(new RegExp(placeholder, 'g'), value);
              description = description.replace(new RegExp(placeholder, 'g'), value);
            });
          }

          const notification = await NotificationService.createNotification(user.id, {
            ...payload,
            title,
            description,
          });

          results.push(notification);
        } catch (error) {
          console.error(`Error creating notification for user ${user.id}:`, error);
          // Continue with other users even if one fails
        }
      }

      return results;
    } catch (error) {
      console.error('NotificationAdminService.createBulkNotification error:', error);
      throw error;
    }
  }

  /**
   * Create notification using a template
   */
  static async createFromTemplate(
    templateId: string,
    variables: Record<string, string> = {},
    userIds?: string[]
  ): Promise<Notification[]> {
    const template = SYSTEM_NOTIFICATION_TEMPLATES[templateId.toUpperCase()];
    
    if (!template) {
      throw new Error(`Notification template '${templateId}' not found`);
    }

    return this.createBulkNotification({
      title: template.title,
      description: template.description,
      priority: template.priority,
      category: template.category,
      actionUrl: template.actionUrl,
      actionLabel: template.actionLabel,
      userIds,
    }, variables);
  }

  /**
   * Send welcome notification to new user
   */
  static async sendWelcomeNotification(userId: string, userName?: string): Promise<Notification> {
    try {
      return await NotificationService.createNotification(userId, {
        title: 'Welcome to SuperPrompt!',
        description: `Hi ${userName || 'there'}! Thanks for joining SuperPrompt. Get started by exploring our features and creating your first intelligent prompts.`,
        priority: 'medium',
        category: 'onboarding',
        actionLabel: 'Get Started',
        actionUrl: '/dashboard',
      });
    } catch (error) {
      console.error('Error sending welcome notification:', error);
      throw error;
    }
  }

  /**
   * Send maintenance notification to all users
   */
  static async sendMaintenanceNotification(
    date: string,
    duration: string = '2 hours'
  ): Promise<Notification[]> {
    return this.createFromTemplate('MAINTENANCE', {
      date,
      duration,
    });
  }

  /**
   * Send quota warning to specific user
   */
  static async sendQuotaWarning(
    userId: string,
    percentage: number,
    planName: string = 'Pro Plan'
  ): Promise<Notification> {
    return await NotificationService.createNotification(userId, {
      title: 'Usage Warning',
      description: `You've used ${percentage}% of your monthly quota. Consider upgrading to ${planName} to avoid interruptions.`,
      priority: 'high',
      category: 'billing',
      actionLabel: 'Upgrade Plan',
      actionUrl: '/billing',
    });
  }

  /**
   * Send feature announcement to all users
   */
  static async sendFeatureAnnouncement(
    featureName: string,
    description: string,
    actionUrl?: string
  ): Promise<Notification[]> {
    return this.createFromTemplate('FEATURE_ANNOUNCEMENT', {
      featureName,
      description,
    });
  }

  /**
   * Send security alert to specific user
   */
  static async sendSecurityAlert(
    userId: string,
    activity: string,
    location?: string,
    time?: string
  ): Promise<Notification> {
    return await NotificationService.createNotification(userId, {
      title: 'Security Alert',
      description: `We detected ${activity} on your account${location ? ` from ${location}` : ''}${time ? ` at ${time}` : ''}. If this wasn't you, please secure your account immediately.`,
      priority: 'high',
      category: 'security',
      actionLabel: 'Review Security',
      actionUrl: '/security',
    });
  }

  /**
   * Get notification statistics across all users (admin function)
   */
  static async getGlobalStats(): Promise<{
    totalNotifications: number;
    totalUnread: number;
    totalUsers: number;
    notificationsByPriority: Record<string, number>;
    notificationsByCategory: Record<string, number>;
  }> {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('priority, category, is_read');

      if (error) {
        console.error('Error fetching global notification stats:', error);
        throw error;
      }

      const users = await this.getAllUsers();

      const stats = {
        totalNotifications: data?.length || 0,
        totalUnread: data?.filter(n => !n.is_read).length || 0,
        totalUsers: users.length,
        notificationsByPriority: {} as Record<string, number>,
        notificationsByCategory: {} as Record<string, number>,
      };

      // Calculate priority distribution
      data?.forEach(notification => {
        const priority = notification.priority || 'medium';
        stats.notificationsByPriority[priority] = (stats.notificationsByPriority[priority] || 0) + 1;
        
        if (notification.category) {
          stats.notificationsByCategory[notification.category] = 
            (stats.notificationsByCategory[notification.category] || 0) + 1;
        }
      });

      return stats;
    } catch (error) {
      console.error('NotificationAdminService.getGlobalStats error:', error);
      throw error;
    }
  }

  /**
   * Cleanup old notifications for all users
   */
  static async cleanupOldNotifications(daysToKeep: number = 30): Promise<number> {
    return NotificationService.cleanupOldNotifications(daysToKeep);
  }
} 