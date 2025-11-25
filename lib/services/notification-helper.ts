import { NotificationService } from './notification-service';
import { BrowserNotificationService } from './browser-notification-service';
import { useSettingsStore } from '../store/useSettingsStore';

/**
 * Notification Helper
 * 
 * Provides convenient methods to create system notifications
 * for various events (quota warnings, errors, system messages)
 * Supports both in-app and browser (toast) notifications
 */

export class NotificationHelper {
  /**
   * Check if browser notifications are enabled
   */
  private static areBrowserNotificationsEnabled(): boolean {
    const state = useSettingsStore.getState();
    return state.notificationsEnabled;
  }
  /**
   * Create a quota warning notification
   */
  static async notifyQuotaWarning(used: number, limit: number) {
    try {
      const remaining = limit - used;
      const percentUsed = (used / limit) * 100;
      
      let priority: 'low' | 'medium' | 'high' = 'low';
      let title = '';
      let description = '';
      let browserPriority: 0 | 1 | 2 = 1;
      
      if (percentUsed >= 90) {
        priority = 'high';
        browserPriority = 2;
        title = '⚠️ Almost out of prompts!';
        description = `You've used ${used} of ${limit} prompts this month. Only ${remaining} left!`;
      } else if (percentUsed >= 75) {
        priority = 'medium';
        browserPriority = 1;
        title = '📊 Quota reminder';
        description = `You've used ${used} of ${limit} prompts this month. ${remaining} remaining.`;
      } else {
        return; // Don't notify below 75%
      }
      
      // Create in-app notification
      await NotificationService.createSystemNotification({
        title,
        description,
        priority,
        category: 'quota',
        actionUrl: '#',
        actionLabel: 'Upgrade Plan',
        metadata: { used, limit, remaining },
      });

      // Show browser notification if enabled
      if (this.areBrowserNotificationsEnabled()) {
        await BrowserNotificationService.show({
          title,
          message: description,
          priority: browserPriority,
        });
      }
    } catch (error) {
      console.error('Failed to create quota warning notification:', error);
    }
  }
  
  /**
   * Create a rate limit notification
   */
  static async notifyRateLimit() {
    try {
      const title = '⏱️ Slow down!';
      const description = 'Too many requests. Please wait a few seconds and try again.';
      
      await NotificationService.createSystemNotification({
        title,
        description,
        priority: 'medium',
        category: 'rate-limit',
      });

      if (this.areBrowserNotificationsEnabled()) {
        await BrowserNotificationService.show({
          title,
          message: description,
          priority: 1,
        });
      }
    } catch (error) {
      console.error('Failed to create rate limit notification:', error);
    }
  }
  
  /**
   * Create a quota exceeded notification
   */
  static async notifyQuotaExceeded(used: number, limit: number) {
    try {
      const title = '🚫 Monthly limit reached';
      const description = `You've used all ${limit} prompts for this month. Upgrade your plan to continue.`;
      
      await NotificationService.createSystemNotification({
        title,
        description,
        priority: 'high',
        category: 'quota',
        actionUrl: '#',
        actionLabel: 'View Plans',
        metadata: { used, limit },
      });

      if (this.areBrowserNotificationsEnabled()) {
        await BrowserNotificationService.show({
          title,
          message: description,
          priority: 2,
          requireInteraction: true,
        });
      }
    } catch (error) {
      console.error('Failed to create quota exceeded notification:', error);
    }
  }
  
  /**
   * Create an authentication error notification
   */
  static async notifyAuthError() {
    try {
      await NotificationService.createSystemNotification({
        title: '🔐 Sign in required',
        description: 'Please sign in to use prompt refinement.',
        priority: 'high',
        category: 'auth',
        actionUrl: '#',
        actionLabel: 'Sign In',
      });
    } catch (error) {
      console.error('Failed to create auth error notification:', error);
    }
  }
  
  /**
   * Create a maintenance mode notification
   */
  static async notifyMaintenance() {
    try {
      await NotificationService.createSystemNotification({
        title: '🛠️ Maintenance in progress',
        description: "We're doing maintenance. Please try again later.",
        priority: 'medium',
        category: 'system',
      });
    } catch (error) {
      console.error('Failed to create maintenance notification:', error);
    }
  }
  
  /**
   * Create an API error notification
   */
  static async notifyApiError(errorMessage?: string) {
    try {
      await NotificationService.createSystemNotification({
        title: '⚠️ AI service error',
        description: errorMessage || 'AI request failed. Please try again.',
        priority: 'medium',
        category: 'error',
      });
    } catch (error) {
      console.error('Failed to create API error notification:', error);
    }
  }
  
  /**
   * Create a welcome notification (for new users)
   */
  static async notifyWelcome(userName?: string) {
    try {
      await NotificationService.createSystemNotification({
        title: `👋 Welcome${userName ? `, ${userName}` : ''}!`,
        description: 'Get started by selecting text and pressing Ctrl+Shift+Space to refine your prompts.',
        priority: 'low',
        category: 'welcome',
        actionUrl: '#',
        actionLabel: 'Learn More',
      });
    } catch (error) {
      console.error('Failed to create welcome notification:', error);
    }
  }
  
  /**
   * Create a successful refinement notification (optional, can be disabled)
   */
  static async notifyRefinementSuccess(tokensUsed?: number) {
    try {
      // Silent by default - success notifications are disabled to avoid noise
      // Can be enabled in the future by adding notifyOnSuccess to settings store
      return;
      
      // Future implementation when notifyOnSuccess setting is added:
      // const settings = useSettingsStore.getState();
      // if (!settings.notifyOnSuccess) {
      //   return;
      // }
      // await NotificationService.createSystemNotification({
      //   title: '✅ Prompt refined',
      //   description: `Your prompt has been successfully enhanced${tokensUsed ? ` (${tokensUsed} tokens)` : ''}.`,
      //   priority: 'low',
      //   category: 'success',
      // });
    } catch (error) {
      console.error('Failed to create success notification:', error);
    }
  }
  
  /**
   * Create a budget alert notification (from budget monitor)
   */
  static async notifyBudgetAlert(type: 'warning' | 'critical', dailyCost?: number, monthlyCost?: number) {
    try {
      const title = type === 'critical' ? '🚨 Budget alert!' : '⚠️ Budget warning';
      const description = type === 'critical'
        ? `Critical spending threshold reached${dailyCost ? ` ($${dailyCost.toFixed(2)} today)` : ''}.`
        : `Approaching spending limit${dailyCost ? ` ($${dailyCost.toFixed(2)} today)` : ''}.`;
      
      await NotificationService.createSystemNotification({
        title,
        description,
        priority: type === 'critical' ? 'high' : 'medium',
        category: 'budget',
        metadata: { dailyCost, monthlyCost },
      });

      if (this.areBrowserNotificationsEnabled()) {
        await BrowserNotificationService.show({
          title,
          message: description,
          priority: type === 'critical' ? 2 : 1,
          requireInteraction: type === 'critical',
        });
      }
    } catch (error) {
      console.error('Failed to create budget alert notification:', error);
    }
  }
}

/**
 * Test notification system
 * Call this from browser console: testNotifications()
 */
export async function testNotifications() {
  console.log('🧪 Testing notification system...');
  console.log('Make sure browser notifications are enabled in Settings!');
  
  // Test quota warning (75%)
  console.log('\n1. Testing quota warning (75%)...');
  await NotificationHelper.notifyQuotaWarning(23, 30);
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Test quota warning (90%)
  console.log('2. Testing quota warning (90%)...');
  await NotificationHelper.notifyQuotaWarning(27, 30);
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Test quota exceeded
  console.log('3. Testing quota exceeded...');
  await NotificationHelper.notifyQuotaExceeded(30, 30);
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Test rate limit
  console.log('4. Testing rate limit...');
  await NotificationHelper.notifyRateLimit();
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Test auth error
  console.log('5. Testing auth error...');
  await NotificationHelper.notifyAuthError();
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Test budget warning
  console.log('6. Testing budget warning...');
  await NotificationHelper.notifyBudgetAlert('warning', 25.50, 150.00);
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Test budget critical
  console.log('7. Testing budget critical...');
  await NotificationHelper.notifyBudgetAlert('critical', 55.00, 220.00);
  
  console.log('\n✅ All tests complete!');
  console.log('Check:');
  console.log('  1. Bell icon in extension popup (in-app notifications)');
  console.log('  2. Browser notification toasts (if enabled in Settings)');
}

// Make it available globally for testing
if (typeof window !== 'undefined') {
  (window as any).testNotifications = testNotifications;
}



