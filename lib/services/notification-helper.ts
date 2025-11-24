import { NotificationService } from './notification-service';
import { StorageManager } from '../storage';

/**
 * Notification Helper
 * 
 * Provides convenient methods to create system notifications
 * for various events (quota warnings, errors, system messages)
 */

export class NotificationHelper {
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
      
      if (percentUsed >= 90) {
        priority = 'high';
        title = '⚠️ Almost out of prompts!';
        description = `You've used ${used} of ${limit} prompts this month. Only ${remaining} left!`;
      } else if (percentUsed >= 75) {
        priority = 'medium';
        title = '📊 Quota reminder';
        description = `You've used ${used} of ${limit} prompts this month. ${remaining} remaining.`;
      } else {
        return; // Don't notify below 75%
      }
      
      await NotificationService.createSystemNotification({
        title,
        description,
        priority,
        category: 'quota',
        actionUrl: '#',
        actionLabel: 'Upgrade Plan',
        metadata: { used, limit, remaining },
      });
    } catch (error) {
      console.error('Failed to create quota warning notification:', error);
    }
  }
  
  /**
   * Create a rate limit notification
   */
  static async notifyRateLimit() {
    try {
      await NotificationService.createSystemNotification({
        title: '⏱️ Slow down!',
        description: 'Too many requests. Please wait a few seconds and try again.',
        priority: 'medium',
        category: 'rate-limit',
      });
    } catch (error) {
      console.error('Failed to create rate limit notification:', error);
    }
  }
  
  /**
   * Create a quota exceeded notification
   */
  static async notifyQuotaExceeded(used: number, limit: number) {
    try {
      await NotificationService.createSystemNotification({
        title: '🚫 Monthly limit reached',
        description: `You've used all ${limit} prompts for this month. Upgrade your plan to continue.`,
        priority: 'high',
        category: 'quota',
        actionUrl: '#',
        actionLabel: 'View Plans',
        metadata: { used, limit },
      });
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
      // Only notify if user has enabled success notifications (optional feature)
      const settings = await StorageManager.getSettings();
      if (!settings?.notifyOnSuccess) {
        return; // Silent by default
      }
      
      await NotificationService.createSystemNotification({
        title: '✅ Prompt refined',
        description: `Your prompt has been successfully enhanced${tokensUsed ? ` (${tokensUsed} tokens)` : ''}.`,
        priority: 'low',
        category: 'success',
      });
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
    } catch (error) {
      console.error('Failed to create budget alert notification:', error);
    }
  }
}



