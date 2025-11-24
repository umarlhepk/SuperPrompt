/**
 * Test Notifications Content Script
 * Makes testNotifications() available in browser console
 */

import { defineContentScript } from 'wxt/sandbox';
import { testNotifications } from '../lib/services/notification-helper';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_end',
  
  main() {
    // Make testNotifications available globally
    (window as any).testNotifications = testNotifications;
    
    console.log('✅ testNotifications() is now available in console');
    console.log('Usage: testNotifications()');
  },
});

