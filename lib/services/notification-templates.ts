/**
 * Pre-built Notification Templates
 * Use these for consistent messaging across the app
 */

import { CreateNotificationPayload } from './notification-service';

export interface NotificationTemplate {
  id: string;
  name: string;
  generator: (params: Record<string, any>) => CreateNotificationPayload;
}

// Template generators
export const NOTIFICATION_TEMPLATES: Record<string, NotificationTemplate> = {
  WELCOME: {
    id: 'welcome',
    name: 'Welcome Message',
    generator: (params) => ({
      title: 'Welcome to SuperPrompt! 🎉',
      description: `Hi ${params.userName || 'there'}! Thanks for joining. Start by creating your first enhanced prompt.`,
      priority: 'medium',
      category: 'onboarding',
      actionLabel: 'Get Started',
      actionUrl: '/dashboard',
    }),
  },

  QUOTA_WARNING_80: {
    id: 'quota_warning_80',
    name: 'Quota Warning (80%)',
    generator: (params) => ({
      title: 'Usage Alert',
      description: `You've used ${params.percentage}% of your ${params.planName} quota. You have ${params.remaining} prompts remaining this month.`,
      priority: 'medium',
      category: 'billing',
      actionLabel: 'View Usage',
      actionUrl: '/dashboard',
    }),
  },

  QUOTA_WARNING_95: {
    id: 'quota_warning_95',
    name: 'Quota Warning (95%)',
    generator: (params) => ({
      title: '⚠️ Quota Almost Exhausted',
      description: `You've used ${params.percentage}% of your quota! Only ${params.remaining} prompts left. Upgrade to avoid interruption.`,
      priority: 'high',
      category: 'billing',
      actionLabel: 'Upgrade Now',
      actionUrl: '/pricing',
    }),
  },

  SUBSCRIPTION_UPGRADED: {
    id: 'subscription_upgraded',
    name: 'Subscription Upgraded',
    generator: (params) => ({
      title: '🎉 Successfully Upgraded!',
      description: `Welcome to ${params.newPlan}! You now have access to ${params.features || 'all premium features'}.`,
      priority: 'medium',
      category: 'billing',
      actionLabel: 'Explore Features',
      actionUrl: '/dashboard',
    }),
  },

  SUBSCRIPTION_RENEWED: {
    id: 'subscription_renewed',
    name: 'Subscription Renewed',
    generator: (params) => ({
      title: 'Subscription Renewed ✓',
      description: `Your ${params.planName} subscription has been automatically renewed for ${params.period || 'another month'}.`,
      priority: 'low',
      category: 'billing',
    }),
  },

  SUBSCRIPTION_EXPIRING: {
    id: 'subscription_expiring',
    name: 'Subscription Expiring Soon',
    generator: (params) => ({
      title: 'Subscription Expiring Soon',
      description: `Your ${params.planName} subscription expires in ${params.daysRemaining} days. Renew now to keep your benefits.`,
      priority: 'high',
      category: 'billing',
      actionLabel: 'Renew Now',
      actionUrl: '/billing',
    }),
  },

  NEW_FEATURE: {
    id: 'new_feature',
    name: 'New Feature Announcement',
    generator: (params) => ({
      title: `🚀 New: ${params.featureName}`,
      description: params.description || `${params.featureName} is now available! Check it out in your dashboard.`,
      priority: 'low',
      category: 'feature',
      actionLabel: 'Try It Now',
      actionUrl: params.actionUrl || '/dashboard',
    }),
  },

  SECURITY_ALERT: {
    id: 'security_alert',
    name: 'Security Alert',
    generator: (params) => ({
      title: '🔒 Security Alert',
      description: `${params.message}. If this wasn't you, please review your account security immediately.`,
      priority: 'high',
      category: 'security',
      actionLabel: 'Review Security',
      actionUrl: '/settings/security',
    }),
  },

  MAINTENANCE_SCHEDULED: {
    id: 'maintenance_scheduled',
    name: 'Scheduled Maintenance',
    generator: (params) => ({
      title: 'Scheduled Maintenance',
      description: `We'll be performing maintenance on ${params.date} for approximately ${params.duration}. Services may be temporarily unavailable.`,
      priority: 'high',
      category: 'system',
      actionLabel: 'View Status',
      actionUrl: '/status',
    }),
  },

  MAINTENANCE_COMPLETED: {
    id: 'maintenance_completed',
    name: 'Maintenance Completed',
    generator: (params) => ({
      title: 'Maintenance Complete ✓',
      description: `Scheduled maintenance is complete. All services are back to normal. ${params.improvements || ''}`,
      priority: 'low',
      category: 'system',
    }),
  },

  API_KEY_EXPIRING: {
    id: 'api_key_expiring',
    name: 'API Key Expiring',
    generator: (params) => ({
      title: 'API Key Expiring Soon',
      description: `Your ${params.keyName || 'API key'} expires in ${params.daysRemaining} days. Rotate your key to maintain access.`,
      priority: 'medium',
      category: 'security',
      actionLabel: 'Rotate Key',
      actionUrl: '/settings/api',
    }),
  },

  CREDITS_LOW: {
    id: 'credits_low',
    name: 'Credits Running Low',
    generator: (params) => ({
      title: 'Credits Running Low',
      description: `You have ${params.creditsRemaining} credits remaining. Purchase more to continue using premium features.`,
      priority: 'medium',
      category: 'billing',
      actionLabel: 'Buy Credits',
      actionUrl: '/credits',
    }),
  },

  FEEDBACK_REQUEST: {
    id: 'feedback_request',
    name: 'Feedback Request',
    generator: (params) => ({
      title: 'How are we doing? 💭',
      description: `We'd love to hear your thoughts! Share your feedback to help us improve SuperPrompt.`,
      priority: 'low',
      category: 'system',
      actionLabel: 'Share Feedback',
      actionUrl: '/feedback',
    }),
  },

  ACHIEVEMENT_UNLOCKED: {
    id: 'achievement_unlocked',
    name: 'Achievement Unlocked',
    generator: (params) => ({
      title: `🏆 Achievement Unlocked: ${params.achievementName}`,
      description: params.description || `Congratulations! You've unlocked a new achievement.`,
      priority: 'low',
      category: 'feature',
    }),
  },

  EXPORT_READY: {
    id: 'export_ready',
    name: 'Export Ready',
    generator: (params) => ({
      title: 'Export Ready ✓',
      description: `Your ${params.exportType || 'data'} export is ready for download.`,
      priority: 'medium',
      category: 'system',
      actionLabel: 'Download',
      actionUrl: params.downloadUrl || '/exports',
    }),
  },
};

/**
 * Generate a notification from a template
 */
export function generateNotification(
  templateId: string,
  params: Record<string, any>
): CreateNotificationPayload {
  const template = NOTIFICATION_TEMPLATES[templateId];
  
  if (!template) {
    throw new Error(`Notification template '${templateId}' not found`);
  }

  return template.generator(params);
}

/**
 * Get all available templates
 */
export function getAvailableTemplates(): NotificationTemplate[] {
  return Object.values(NOTIFICATION_TEMPLATES);
}

/**
 * Quick notification creators for common scenarios
 */
export const NotificationQuickCreate = {
  welcome(userName: string) {
    return generateNotification('WELCOME', { userName });
  },

  quotaWarning(percentage: number, planName: string, remaining: number) {
    const templateId = percentage >= 95 ? 'QUOTA_WARNING_95' : 'QUOTA_WARNING_80';
    return generateNotification(templateId, { percentage, planName, remaining });
  },

  subscriptionUpgraded(newPlan: string, features?: string) {
    return generateNotification('SUBSCRIPTION_UPGRADED', { newPlan, features });
  },

  subscriptionRenewed(planName: string, period?: string) {
    return generateNotification('SUBSCRIPTION_RENEWED', { planName, period });
  },

  newFeature(featureName: string, description?: string, actionUrl?: string) {
    return generateNotification('NEW_FEATURE', { featureName, description, actionUrl });
  },

  securityAlert(message: string) {
    return generateNotification('SECURITY_ALERT', { message });
  },

  maintenanceScheduled(date: string, duration: string) {
    return generateNotification('MAINTENANCE_SCHEDULED', { date, duration });
  },

  achievementUnlocked(achievementName: string, description?: string) {
    return generateNotification('ACHIEVEMENT_UNLOCKED', { achievementName, description });
  },
};

