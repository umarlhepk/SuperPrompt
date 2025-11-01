/**
 * Notification System Testing Utility
 * Use this to test the complete notification flow
 */

import { NotificationService } from './notification-service';
import { NotificationAutomation } from './notification-automation';
import { NotificationQuickCreate, generateNotification } from './notification-templates';
import { StorageManager } from '../storage';

export class NotificationTester {
  /**
   * Test creating a simple notification
   */
  static async testCreateNotification(): Promise<void> {
    console.log('🧪 Testing: Create Notification');
    
    try {
      const session = await StorageManager.getAuthSession();
      if (!session?.user?.google_id) {
        throw new Error('User not authenticated');
      }

      const notification = await NotificationService.createSystemNotification({
        title: 'Test Notification',
        description: 'This is a test notification created by the notification tester',
        priority: 'low',
        category: 'system',
      });

      console.log('✅ Test passed: Notification created', notification);
      return notification;
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Test fetching notifications
   */
  static async testFetchNotifications(): Promise<void> {
    console.log('🧪 Testing: Fetch Notifications');
    
    try {
      const notifications = await NotificationService.fetchNotifications(10);
      console.log(`✅ Test passed: Fetched ${notifications.length} notifications`);
      
      notifications.forEach(notif => {
        console.log(`  - ${notif.title} (${notif.priority}, read: ${notif.isRead})`);
      });
      
      return notifications;
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Test marking notification as read
   */
  static async testMarkAsRead(): Promise<void> {
    console.log('🧪 Testing: Mark As Read');
    
    try {
      // First create a test notification
      const session = await StorageManager.getAuthSession();
      if (!session?.user?.google_id) {
        throw new Error('User not authenticated');
      }

      const notification = await NotificationService.createSystemNotification({
        title: 'Test - Mark as Read',
        description: 'This notification will be marked as read',
        priority: 'low',
      });

      // Mark it as read
      await NotificationService.markAsRead(notification.id);
      
      // Verify it's marked as read
      const notifications = await NotificationService.fetchNotifications();
      const markedNotification = notifications.find(n => n.id === notification.id);
      
      if (markedNotification?.isRead) {
        console.log('✅ Test passed: Notification marked as read');
      } else {
        throw new Error('Notification was not marked as read');
      }
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Test mark all as read
   */
  static async testMarkAllAsRead(): Promise<void> {
    console.log('🧪 Testing: Mark All As Read');
    
    try {
      const count = await NotificationService.markAllAsRead();
      console.log(`✅ Test passed: Marked ${count} notifications as read`);
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Test delete notification
   */
  static async testDeleteNotification(): Promise<void> {
    console.log('🧪 Testing: Delete Notification');
    
    try {
      const session = await StorageManager.getAuthSession();
      if (!session?.user?.google_id) {
        throw new Error('User not authenticated');
      }

      // Create a test notification
      const notification = await NotificationService.createSystemNotification({
        title: 'Test - Will be deleted',
        description: 'This notification will be deleted',
        priority: 'low',
      });

      // Delete it
      await NotificationService.deleteNotification(notification.id);
      
      // Verify it's deleted
      const notifications = await NotificationService.fetchNotifications();
      const deletedNotification = notifications.find(n => n.id === notification.id);
      
      if (!deletedNotification) {
        console.log('✅ Test passed: Notification deleted successfully');
      } else {
        throw new Error('Notification was not deleted');
      }
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Test notification templates
   */
  static async testTemplates(): Promise<void> {
    console.log('🧪 Testing: Notification Templates');
    
    try {
      const session = await StorageManager.getAuthSession();
      if (!session?.user?.google_id) {
        throw new Error('User not authenticated');
      }

      // Test welcome template
      const welcomePayload = NotificationQuickCreate.welcome('Test User');
      const welcome = await NotificationService.createSystemNotification(welcomePayload);
      console.log('✅ Welcome template created:', welcome.title);

      // Test quota warning template
      const quotaPayload = NotificationQuickCreate.quotaWarning(85, 'Pro Plan', 15);
      const quota = await NotificationService.createSystemNotification(quotaPayload);
      console.log('✅ Quota warning template created:', quota.title);

      // Test new feature template
      const featurePayload = NotificationQuickCreate.newFeature(
        'Dark Mode',
        'Switch between light and dark themes seamlessly'
      );
      const feature = await NotificationService.createSystemNotification(featurePayload);
      console.log('✅ New feature template created:', feature.title);

      console.log('✅ Test passed: All templates work correctly');
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Test notification automation
   */
  static async testAutomation(): Promise<void> {
    console.log('🧪 Testing: Notification Automation');
    
    try {
      const session = await StorageManager.getAuthSession();
      if (!session?.user?.google_id) {
        throw new Error('User not authenticated');
      }

      const userId = session.user.google_id;
      const userName = session.user.full_name;

      // Test welcome notification
      await NotificationAutomation.onUserSignUp(userId, userName);
      console.log('✅ Welcome automation triggered');

      // Test quota warning
      await NotificationAutomation.onQuotaThreshold(userId, 85, 100, 80);
      console.log('✅ Quota warning automation triggered');

      // Test subscription change
      await NotificationAutomation.onSubscriptionChange(userId, 'Pro Plan', 'Free Plan');
      console.log('✅ Subscription change automation triggered');

      console.log('✅ Test passed: All automation triggers work');
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Test notification stats
   */
  static async testStats(): Promise<void> {
    console.log('🧪 Testing: Notification Stats');
    
    try {
      const stats = await NotificationService.getStats();
      console.log('✅ Test passed: Stats retrieved', {
        total: stats.totalCount,
        unread: stats.unreadCount,
        urgent: stats.urgentCount,
      });
      
      return stats;
    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    }
  }

  /**
   * Run all tests
   */
  static async runAllTests(): Promise<void> {
    console.log('🧪 Running Complete Notification System Test Suite');
    console.log('================================================\n');

    const tests = [
      { name: 'Fetch Notifications', fn: () => this.testFetchNotifications() },
      { name: 'Create Notification', fn: () => this.testCreateNotification() },
      { name: 'Mark As Read', fn: () => this.testMarkAsRead() },
      { name: 'Mark All As Read', fn: () => this.testMarkAllAsRead() },
      { name: 'Delete Notification', fn: () => this.testDeleteNotification() },
      { name: 'Notification Stats', fn: () => this.testStats() },
      { name: 'Notification Templates', fn: () => this.testTemplates() },
      { name: 'Notification Automation', fn: () => this.testAutomation() },
    ];

    let passed = 0;
    let failed = 0;

    for (const test of tests) {
      try {
        console.log(`\n🧪 Running: ${test.name}`);
        await test.fn();
        passed++;
      } catch (error) {
        failed++;
        console.error(`❌ ${test.name} failed:`, error);
      }
    }

    console.log('\n================================================');
    console.log(`✅ Tests passed: ${passed}`);
    console.log(`❌ Tests failed: ${failed}`);
    console.log(`📊 Total: ${passed + failed}`);
    console.log('================================================\n');
  }

  /**
   * Create sample notifications for UI testing
   */
  static async createSampleNotifications(): Promise<void> {
    console.log('🎨 Creating Sample Notifications for UI Testing');
    
    try {
      const session = await StorageManager.getAuthSession();
      if (!session?.user?.google_id) {
        throw new Error('User not authenticated');
      }

      const samples = [
        NotificationQuickCreate.welcome('John Doe'),
        NotificationQuickCreate.quotaWarning(85, 'Pro Plan', 15),
        NotificationQuickCreate.subscriptionUpgraded('Premium Plan', 'unlimited prompts, priority support, and advanced analytics'),
        NotificationQuickCreate.newFeature('AI Prompt Templates', 'Save time with pre-built prompts'),
        NotificationQuickCreate.securityAlert('New login from Chrome on Windows'),
        NotificationQuickCreate.achievementUnlocked('Power User', 'Created 100 prompts'),
      ];

      for (const payload of samples) {
        await NotificationService.createSystemNotification(payload);
      }

      console.log(`✅ Created ${samples.length} sample notifications`);
    } catch (error) {
      console.error('❌ Failed to create samples:', error);
    }
  }
}

// Expose to global for browser console testing
if (typeof window !== 'undefined') {
  (window as any).NotificationTester = NotificationTester;
  console.log('💡 NotificationTester available in console. Try: NotificationTester.runAllTests()');
}

