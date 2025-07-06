import { NotificationService } from '../lib/services/notification-service';
import { NotificationAdminService } from '../lib/services/notification-admin-service';

/**
 * Test script for the notification backend system
 * Run this after setting up the database migration
 */

async function testNotificationSystem() {
  console.log('🚀 Testing Notification Backend System...\n');

  try {
    // Test 1: Create a test notification
    console.log('1. Creating test notification...');
    const testNotification = await NotificationService.createSystemNotification({
      title: 'Test Notification',
      description: 'This is a test notification to verify the backend system is working.',
      priority: 'medium',
      category: 'test',
      actionLabel: 'View Test',
      actionUrl: '/test'
    });
    console.log('✅ Test notification created:', testNotification.id);

    // Test 2: Fetch notifications
    console.log('\n2. Fetching notifications...');
    const notifications = await NotificationService.fetchNotifications(10);
    console.log(`✅ Fetched ${notifications.length} notifications`);
    notifications.forEach(n => {
      console.log(`   - ${n.title} (${n.priority}, read: ${n.isRead})`);
    });

    // Test 3: Get statistics
    console.log('\n3. Getting notification statistics...');
    const stats = await NotificationService.getStats();
    console.log('✅ Statistics:', {
      total: stats.totalCount,
      unread: stats.unreadCount,
      urgent: stats.urgentCount
    });

    // Test 4: Mark notification as read
    console.log('\n4. Testing mark as read...');
    if (notifications.length > 0 && !notifications[0].isRead) {
      await NotificationService.markAsRead(notifications[0].id);
      console.log('✅ Marked notification as read:', notifications[0].id);
    } else {
      console.log('ℹ️  No unread notifications to mark as read');
    }

    // Test 5: Test admin functions (if user has admin access)
    console.log('\n5. Testing admin functions...');
    
    try {
      // Get global stats
      const globalStats = await NotificationAdminService.getGlobalStats();
      console.log('✅ Global statistics:', {
        totalNotifications: globalStats.totalNotifications,
        totalUnread: globalStats.totalUnread,
        totalUsers: globalStats.totalUsers,
        byPriority: globalStats.notificationsByPriority,
        byCategory: globalStats.notificationsByCategory
      });

      // Test templates
      console.log('\n6. Testing notification templates...');
      
      // Create a feature announcement for current user only
      const currentUserId = await getCurrentUserId();
      if (currentUserId) {
        const featureNotifications = await NotificationAdminService.createFromTemplate(
          'FEATURE_ANNOUNCEMENT',
          {
            featureName: 'Advanced Analytics',
            description: 'Now you can track detailed usage metrics and performance insights.'
          },
          [currentUserId] // Send only to current user for testing
        );
        console.log('✅ Feature announcement created:', featureNotifications.length, 'notifications');
      }

    } catch (adminError) {
      console.log('⚠️  Admin functions may require elevated permissions:', (adminError as Error).message);
    }

    // Test 6: Real-time subscription (brief test)
    console.log('\n7. Testing real-time subscription...');
    let realtimeTestPassed = false;
    
    const unsubscribe = NotificationService.subscribeToNotifications((payload) => {
      console.log('✅ Real-time update received:', payload.eventType);
      realtimeTestPassed = true;
    });

    // Create a notification to trigger real-time update
    setTimeout(async () => {
      try {
        await NotificationService.createSystemNotification({
          title: 'Real-time Test',
          description: 'Testing real-time notification delivery',
          priority: 'low',
          category: 'test'
        });
      } catch (error) {
        console.log('⚠️  Real-time test notification creation failed:', (error as Error).message);
      }
    }, 1000);

    // Wait a bit for real-time to trigger
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    if (realtimeTestPassed) {
      console.log('✅ Real-time subscription working');
    } else {
      console.log('⚠️  Real-time subscription may not be working (check Supabase real-time settings)');
    }
    
    unsubscribe();

    // Test 7: Error handling
    console.log('\n8. Testing error handling...');
    try {
      await NotificationService.markAsRead('invalid-id');
    } catch (error) {
      console.log('✅ Error handling working for invalid operations');
    }

    console.log('\n🎉 Notification system tests completed!');
    console.log('\nNext steps:');
    console.log('1. Run the database migration if you haven\'t already');
    console.log('2. Update your React components to use useNotifications() hook');
    console.log('3. Set up real-time subscriptions in your app');
    console.log('4. Configure notification templates for your use case');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.log('\nTroubleshooting:');
    console.log('1. Ensure database migration has been run');
    console.log('2. Check Supabase connection and authentication');
    console.log('3. Verify RLS policies are correctly set up');
    console.log('4. Check that users table exists and current user is authenticated');
  }
}

// Helper function to get current user ID
async function getCurrentUserId(): Promise<string | null> {
  try {
    // This would normally get from your auth system
    // For testing, you might need to provide a test user ID
    const testUserId = process.env.TEST_USER_ID;
    if (testUserId) {
      return testUserId;
    }
    
    // Try to get from Supabase auth
    const { supabase } = await import('../lib/supabase');
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  } catch (error) {
    console.log('Could not get current user ID for testing');
    return null;
  }
}

// Test notification templates
async function testNotificationTemplates() {
  console.log('\n📋 Testing Notification Templates...');
  
  const templates = [
    {
      name: 'Welcome',
      test: () => NotificationAdminService.sendWelcomeNotification('test-user', 'Test User')
    },
    {
      name: 'Maintenance',
      test: () => NotificationAdminService.sendMaintenanceNotification('Dec 25th, 2-4 AM PST', '2 hours')
    },
    {
      name: 'Quota Warning',
      test: () => NotificationAdminService.sendQuotaWarning('test-user', 85, 'Pro Plan')
    },
    {
      name: 'Security Alert',
      test: () => NotificationAdminService.sendSecurityAlert('test-user', 'login from new device', 'San Francisco', '2:30 PM')
    }
  ];

  for (const template of templates) {
    try {
      console.log(`Testing ${template.name} template...`);
      await template.test();
      console.log(`✅ ${template.name} template working`);
    } catch (error) {
      console.log(`⚠️  ${template.name} template failed:`, (error as Error).message);
    }
  }
}

// Performance test
async function performanceTest() {
  console.log('\n⚡ Running Performance Tests...');
  
  const startTime = Date.now();
  
  // Test batch notification creation
  const batchSize = 10;
  console.log(`Creating ${batchSize} notifications...`);
  
  const promises = Array.from({ length: batchSize }, (_, i) => 
    NotificationService.createSystemNotification({
      title: `Performance Test ${i + 1}`,
      description: `Testing notification creation performance - batch ${i + 1}`,
      priority: 'low',
      category: 'performance-test'
    })
  );
  
  try {
    await Promise.all(promises);
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`✅ Created ${batchSize} notifications in ${duration}ms`);
    console.log(`Average: ${(duration / batchSize).toFixed(2)}ms per notification`);
    
    // Test fetch performance
    const fetchStart = Date.now();
    const notifications = await NotificationService.fetchNotifications(50);
    const fetchEnd = Date.now();
    
    console.log(`✅ Fetched ${notifications.length} notifications in ${fetchEnd - fetchStart}ms`);
    
  } catch (error) {
    console.log('⚠️  Performance test failed:', (error as Error).message);
  }
}

// Main test runner
async function runAllTests() {
  await testNotificationSystem();
  await testNotificationTemplates();
  await performanceTest();
}

// Export for use in other scripts
export {
  testNotificationSystem,
  testNotificationTemplates,
  performanceTest,
  runAllTests
};

// Run tests if called directly
if (require.main === module) {
  runAllTests().catch(console.error);
} 