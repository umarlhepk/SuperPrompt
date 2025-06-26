// Debug Professional Timing - Run in browser console
// Copy and paste this into browser console on ChatGPT after using global trigger

console.log('🔍 === DEBUGGING PROFESSIONAL TIMING ===');

// Check if message send listeners are active
if (typeof messageSendListeners !== 'undefined') {
  console.log('📱 Message send listeners status:', messageSendListeners);
} else {
  console.log('❌ messageSendListeners not found in global scope');
}

// Check if control panel is visible
const trigger = document.querySelector('.superprompt-trigger-icon');
if (trigger) {
  console.log('🎯 Trigger element found:', {
    hasShowControls: trigger.classList.contains('show-controls'),
    hasHideControls: trigger.classList.contains('hide-controls'),
    hasRefined: trigger.classList.contains('has-refined')
  });
  
  const controlPanel = trigger.querySelector('.superprompt-control-panel');
  if (controlPanel) {
    const styles = window.getComputedStyle(controlPanel);
    console.log('📱 Control panel styles:', {
      opacity: styles.opacity,
      visibility: styles.visibility,
      display: styles.display
    });
  }
} else {
  console.log('❌ SuperPrompt trigger not found');
}

// Test Enter key detection
console.log('🧪 Testing Enter key detection...');
const chatInput = document.querySelector('div[contenteditable="true"], textarea');
if (chatInput) {
  console.log('📝 Chat input found:', chatInput.tagName);
  
  // Simulate Enter key
  const enterEvent = new KeyboardEvent('keydown', {
    key: 'Enter',
    code: 'Enter',
    which: 13,
    keyCode: 13,
    bubbles: true
  });
  
  console.log('⌨️ Simulating Enter key press...');
  chatInput.dispatchEvent(enterEvent);
} else {
  console.log('❌ Chat input not found');
}

// Test send button detection
console.log('🧪 Testing send button detection...');
const sendSelectors = [
  'button[data-testid="send-button"]',
  'button[type="submit"]',
  'button[aria-label*="send" i]',
  '[data-testid="frictionlessSubmit"]'
];

sendSelectors.forEach(selector => {
  const elements = document.querySelectorAll(selector);
  console.log(`🔍 ${selector}: ${elements.length} elements found`);
});

console.log('✅ Debug complete - check logs above for issues'); 