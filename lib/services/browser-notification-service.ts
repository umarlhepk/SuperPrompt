/**
 * Browser Notification Service
 * Handles Chrome browser notifications (toast notifications)
 */

export interface BrowserNotificationOptions {
  title: string;
  message: string;
  iconUrl?: string;
  priority?: 0 | 1 | 2; // 0 = low, 1 = default, 2 = high
  requireInteraction?: boolean;
  buttons?: Array<{
    title: string;
    iconUrl?: string;
  }>;
}

export class BrowserNotificationService {
  private static notificationId = 0;

  /**
   * Check if browser notifications are supported and permitted
   */
  static async isSupported(): Promise<boolean> {
    if (!chrome.notifications) {
      console.warn('Chrome notifications API not available');
      return false;
    }
    return true;
  }

  /**
   * Request notification permission (Chrome extensions have it by default if declared in manifest)
   */
  static async requestPermission(): Promise<boolean> {
    // Chrome extensions with "notifications" permission don't need to request
    return this.isSupported();
  }

  /**
   * Show a browser notification (toast)
   */
  static async show(options: BrowserNotificationOptions): Promise<string | null> {
    const supported = await this.isSupported();
    if (!supported) {
      console.warn('Browser notifications not supported');
      return null;
    }

    try {
      const notificationId = `nueprompt-${Date.now()}-${++this.notificationId}`;
      
      await chrome.notifications.create(notificationId, {
        type: 'basic',
        iconUrl: options.iconUrl || chrome.runtime.getURL('icon.png'),
        title: options.title,
        message: options.message,
        priority: options.priority || 1,
        requireInteraction: options.requireInteraction || false,
        buttons: options.buttons,
      });

      // Auto-clear after 5 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => {
          chrome.notifications.clear(notificationId);
        }, 5000);
      }

      return notificationId;
    } catch (error) {
      console.error('Failed to show browser notification:', error);
      return null;
    }
  }

  /**
   * Clear a notification
   */
  static async clear(notificationId: string): Promise<void> {
    try {
      await chrome.notifications.clear(notificationId);
    } catch (error) {
      console.error('Failed to clear notification:', error);
    }
  }

  /**
   * Show quota warning notification
   */
  static async showQuotaWarning(used: number, total: number): Promise<string | null> {
    const percent = Math.round((used / total) * 100);
    return this.show({
      title: '⚠️ Quota Warning',
      message: `You've used ${used} of ${total} prompts (${percent}%). Consider upgrading your plan.`,
      priority: 1,
      iconUrl: chrome.runtime.getURL('icon.png'),
    });
  }

  /**
   * Show quota exceeded notification
   */
  static async showQuotaExceeded(total: number): Promise<string | null> {
    return this.show({
      title: '🚫 Quota Exceeded',
      message: `You've reached your limit of ${total} prompts this month. Upgrade to continue.`,
      priority: 2,
      requireInteraction: true,
      iconUrl: chrome.runtime.getURL('icon.png'),
    });
  }

  /**
   * Show rate limit notification
   */
  static async showRateLimit(): Promise<string | null> {
    return this.show({
      title: '⏱️ Slow Down',
      message: 'You\'re making requests too quickly. Please wait a moment.',
      priority: 1,
      iconUrl: chrome.runtime.getURL('icon.png'),
    });
  }

  /**
   * Show auth error notification
   */
  static async showAuthError(): Promise<string | null> {
    return this.show({
      title: '🔐 Authentication Required',
      message: 'Please sign in to use NuePrompt.',
      priority: 1,
      iconUrl: chrome.runtime.getURL('icon.png'),
    });
  }

  /**
   * Show success notification
   */
  static async showSuccess(message: string): Promise<string | null> {
    return this.show({
      title: '✅ Success',
      message,
      priority: 0,
      iconUrl: chrome.runtime.getURL('icon.png'),
    });
  }

  /**
   * Show error notification
   */
  static async showError(message: string): Promise<string | null> {
    return this.show({
      title: '❌ Error',
      message,
      priority: 1,
      iconUrl: chrome.runtime.getURL('icon.png'),
    });
  }
}

