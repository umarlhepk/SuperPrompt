/**
 * Notification Automation Service
 * Automatically creates notifications based on system events
 */

import { NotificationService, CreateNotificationPayload } from './notification-service';
import { NotificationAdminService } from './notification-admin-service';
import { supabase } from '../supabase';
import { StorageManager } from '../storage';

export class NotificationAutomation {
  /**
   * Send welcome notification when user signs up
   */
  static async onUserSignUp(userId: string, userName?: string): Promise<void> {
    try {
      await NotificationAdminService.sendWelcomeNotification(userId, userName);
      console.log(`✅ Welcome notification sent to user ${userId}`);
    } catch (error) {
      console.error('Failed to send welcome notification:', error);
    }
  }

  /**
   * Send quota warning when user reaches usage threshold
   */
  static async onQuotaThreshold(
    userId: string,
    currentUsage: number,
    limit: number,
    threshold: number = 80
  ): Promise<void> {
    try {
      const percentage = (currentUsage / limit) * 100;
      
      if (percentage >= threshold) {
        const priority = percentage >= 95 ? 'high' : 'medium';
        
        await NotificationService.createNotification(userId, {
          title: 'Usage Alert',
          description: `You've used ${Math.round(percentage)}% of your monthly quota (${currentUsage}/${limit} prompts). ${percentage >= 95 ? 'Consider upgrading to avoid service interruption.' : 'Plan ahead for your usage.'}`,
          priority,
          category: 'billing',
          actionLabel: percentage >= 95 ? 'Upgrade Now' : 'View Usage',
          actionUrl: '/dashboard',
        });
        
        console.log(`✅ Quota warning sent to user ${userId}: ${percentage}%`);
      }
    } catch (error) {
      console.error('Failed to send quota warning:', error);
    }
  }

  /**
   * Send notification when subscription changes
   */
  static async onSubscriptionChange(
    userId: string,
    newPlan: string,
    oldPlan?: string
  ): Promise<void> {
    try {
      const isUpgrade = oldPlan && oldPlan !== newPlan;
      
      await NotificationService.createNotification(userId, {
        title: isUpgrade ? '🎉 Subscription Upgraded!' : 'Subscription Updated',
        description: isUpgrade
          ? `You've successfully upgraded to ${newPlan}. Enjoy your new features!`
          : `Your subscription has been updated to ${newPlan}.`,
        priority: 'medium',
        category: 'billing',
        actionLabel: 'View Plan',
        actionUrl: '/dashboard',
      });
      
      console.log(`✅ Subscription change notification sent to user ${userId}`);
    } catch (error) {
      console.error('Failed to send subscription notification:', error);
    }
  }

  /**
   * Send security alert for suspicious activity
   */
  static async onSecurityEvent(
    userId: string,
    eventType: string,
    details: string
  ): Promise<void> {
    try {
      await NotificationAdminService.sendSecurityAlert(
        userId,
        eventType,
        details
      );
      
      console.log(`✅ Security alert sent to user ${userId}`);
    } catch (error) {
      console.error('Failed to send security alert:', error);
    }
  }

  /**
   * Send feature announcement to user
   */
  static async announceFeature(
    userId: string,
    featureName: string,
    description: string
  ): Promise<void> {
    try {
      await NotificationService.createNotification(userId, {
        title: `🚀 New: ${featureName}`,
        description,
        priority: 'low',
        category: 'feature',
        actionLabel: 'Try It Now',
        actionUrl: '/dashboard',
      });
      
      console.log(`✅ Feature announcement sent to user ${userId}`);
    } catch (error) {
      console.error('Failed to send feature announcement:', error);
    }
  }

  /**
   * Send maintenance notification to all users
   */
  static async scheduleMaintenanceAlert(
    date: string,
    duration: string = '2 hours'
  ): Promise<void> {
    try {
      await NotificationAdminService.sendMaintenanceNotification(date, duration);
      console.log(`✅ Maintenance alert sent to all users`);
    } catch (error) {
      console.error('Failed to send maintenance alert:', error);
    }
  }

  /**
   * Monitor and automatically send quota warnings
   * Call this periodically (e.g., after each prompt usage)
   */
  static async checkAndNotifyQuota(userId: string): Promise<void> {
    try {
      // Get user's current usage from database
      const { data: subscription, error: subError } = await supabase
        .from('subscriptions')
        .select('plan_name')
        .eq('user_id', userId)
        .single();

      if (subError) {
        console.error('Error fetching subscription:', subError);
        return;
      }

      const { data: usage, error: usageError } = await supabase
        .from('prompt_usage')
        .select('used')
        .eq('user_id', userId)
        .eq('cycle_start', supabase.rpc('date_trunc', { 
          text: 'month', 
          timestamp: new Date() 
        }))
        .single();

      if (usageError || !usage) {
        return; // No usage data yet
      }

      // Get plan limits (you should have this in a plans table or config)
      const planLimits: Record<string, number> = {
        'free': 10,
        'pro': 100,
        'premium': 1000,
      };

      const limit = planLimits[subscription.plan_name?.toLowerCase()] || 10;
      const currentUsage = usage.used || 0;

      // Send warning at 80% and 95% thresholds
      await this.onQuotaThreshold(userId, currentUsage, limit, 80);
      await this.onQuotaThreshold(userId, currentUsage, limit, 95);
      
    } catch (error) {
      console.error('Error checking quota for notifications:', error);
    }
  }

  /**
   * Setup automatic notifications for extension events
   * Call this from background script
   */
  static setupAutomation(): void {
    // Listen for storage changes to detect important events
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.onChanged.addListener(async (changes, areaName) => {
        if (areaName === 'local') {
          // Check for auth changes (new signup)
          if (changes['auth-session']) {
            const newSession = changes['auth-session'].newValue;
            const oldSession = changes['auth-session'].oldValue;
            
            // New user signed up
            if (newSession && !oldSession) {
              const userId = newSession.user?.google_id;
              const userName = newSession.user?.full_name;
              
              if (userId) {
                await this.onUserSignUp(userId, userName);
              }
            }
          }

          // Check for subscription changes
          if (changes['subscription-storage']) {
            const newSub = changes['subscription-storage'].newValue;
            const oldSub = changes['subscription-storage'].oldValue;
            
            if (newSub && oldSub) {
              const newPlan = newSub.state?.plan;
              const oldPlan = oldSub.state?.plan;
              
              if (newPlan && oldPlan && newPlan !== oldPlan) {
                const session = await StorageManager.getAuthSession();
                if (session?.user?.google_id) {
                  await this.onSubscriptionChange(
                    session.user.google_id,
                    newPlan,
                    oldPlan
                  );
                }
              }
            }
          }
        }
      });
    }

    console.log('✅ Notification automation setup complete');
  }

  /**
   * Create a custom notification
   */
  static async createCustom(
    userId: string,
    notification: CreateNotificationPayload
  ): Promise<void> {
    try {
      await NotificationService.createNotification(userId, notification);
      console.log(`✅ Custom notification sent to user ${userId}`);
    } catch (error) {
      console.error('Failed to send custom notification:', error);
    }
  }
}

// Auto-setup when imported in background script
if (typeof chrome !== 'undefined' && chrome.runtime) {
  // Only setup in background context
  if (chrome.runtime.getURL('').includes('background')) {
    NotificationAutomation.setupAutomation();
  }
}
