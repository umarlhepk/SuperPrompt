/**
 * ChatGPT Global Trigger Detection Test
 * 
 * Use this script to test ChatGPT detection on the actual ChatGPT website
 * Run in browser console: window.testChatGptDetection()
 */

import { AdvancedTextDetector, debugChatGptDetection } from '../lib/services/global-trigger-service';

// Make available globally for console testing
declare global {
  interface Window {
    testChatGptDetection: () => Promise<any>;
    debugChatGptDetection: () => any;
  }
}

async function testChatGptDetection() {
  console.log('🚀 === CHATGPT GLOBAL TRIGGER TEST ===');
  console.log('📍 URL:', window.location.href);
  console.log('📍 Domain:', window.location.hostname);
  
  // Test 1: Basic detection
  console.log('\n🔍 Test 1: Basic Detection');
  const result = await AdvancedTextDetector.detectText();
  console.log('Detection result:', result);
  
  // Test 2: Debug detection
  console.log('\n🔍 Test 2: Debug Detection');
  const debugResult = debugChatGptDetection();
  console.log('Debug result:', debugResult);
  
  // Test 3: Manual selector testing
  console.log('\n🔍 Test 3: Manual Selector Testing');
  const manualSelectors = [
    'textarea',
    'div[contenteditable="true"]',
    '[role="textbox"]',
    '#prompt-textarea',
    '[data-testid="textbox"]',
    'main textarea',
    'form textarea'
  ];
  
  manualSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    console.log(`📍 ${selector}: ${elements.length} elements found`);
    
    if (elements.length > 0) {
      elements.forEach((el, i) => {
        const rect = el.getBoundingClientRect();
        const isVisible = rect.width > 0 && rect.height > 0;
        const hasText = el.textContent?.trim() || (el as HTMLInputElement).value;
        
        console.log(`  Element ${i}:`, {
          tagName: el.tagName,
          id: el.id,
          className: el.className.substring(0, 50) + '...',
          visible: isVisible,
          hasText: !!hasText,
          text: hasText?.substring(0, 50) + '...',
          focused: document.activeElement === el
        });
      });
    }
  });
  
  // Test 4: Check if ChatGPT is detected as enabled site
  console.log('\n🔍 Test 4: Platform Status Check');
  try {
    // This would normally be called from content script
    console.log('Note: Platform status check requires extension context');
  } catch (e) {
    console.log('Expected error in non-extension context:', (e as Error).message);
  }
  
  // Test 5: Real-time detection
  console.log('\n🔍 Test 5: Real-time Detection (type in ChatGPT input)');
  console.log('Type something in the ChatGPT input box and check the detection...');
  
  // Set up a listener for input changes
  const observer = new MutationObserver(() => {
    const newResult = AdvancedTextDetector.detectText();
    if (newResult) {
      console.log('🎯 Real-time detection update:', newResult);
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
  
  // Stop observing after 30 seconds
  setTimeout(() => {
    observer.disconnect();
    console.log('🏁 Real-time detection test completed');
  }, 30000);
  
  console.log('\n✅ ChatGPT detection test completed!');
  console.log('👆 Check the logs above for detailed results');
  
  return {
    basicDetection: result,
    debugDetection: debugResult,
    timestamp: new Date().toISOString()
  };
}

// Export for console usage
window.testChatGptDetection = testChatGptDetection;
window.debugChatGptDetection = debugChatGptDetection;

export { testChatGptDetection }; 