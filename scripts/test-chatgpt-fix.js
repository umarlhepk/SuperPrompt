/**
 * Test ChatGPT URL Fix
 * Run in browser console on chatgpt.com to test the fix
 */

// Test the URL matching logic
function testChatGptUrlMatching() {
  console.log('🧪 Testing ChatGPT URL Matching Fix');
  
  // Current URLs to test
  const testUrls = [
    'https://chatgpt.com',
    'https://chat.openai.com', 
    'https://chatgpt.com/c/some-chat-id',
    'https://chat.openai.com/c/some-chat-id'
  ];
  
  const platforms = [
    { name: "ChatGPT", enabled: true, url: "https://chatgpt.com" },
    { name: "ChatGPT (Legacy)", enabled: true, url: "https://chat.openai.com" }
  ];
  
  testUrls.forEach(testUrl => {
    const hostname = new URL(testUrl).hostname;
    console.log(`\n🔍 Testing URL: ${testUrl}`);
    console.log(`   Hostname: ${hostname}`);
    
    const matches = platforms.filter(platform => {
      if (!platform.enabled) return false;
      
      try {
        const platformHostname = new URL(platform.url).hostname;
        const isMatch = hostname.includes(platformHostname) || platformHostname.includes(hostname);
        console.log(`   Platform "${platform.name}" (${platformHostname}): ${isMatch ? '✅ MATCH' : '❌ NO MATCH'}`);
        return isMatch;
      } catch (e) {
        console.log(`   Platform "${platform.name}": ❌ ERROR`);
        return false;
      }
    });
    
    console.log(`   Result: ${matches.length > 0 ? '✅ ENABLED' : '❌ DISABLED'}`);
  });
  
  console.log('\n✅ URL Matching Test Complete');
}

// Test element detection on ChatGPT
function testChatGptElementDetection() {
  console.log('\n🔍 Testing ChatGPT Element Detection');
  
  const selectors = [
    'main textarea',
    'form textarea', 
    '[data-testid="textbox"]',
    'div[contenteditable="true"]',
    '#prompt-textarea',
    'textarea[placeholder*="Message ChatGPT"]',
    'textarea[placeholder*="Send a message"]'
  ];
  
  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    console.log(`${selector}: ${elements.length} elements found`);
    
    if (elements.length > 0) {
      elements.forEach((el, i) => {
        const rect = el.getBoundingClientRect();
        const isVisible = rect.width > 0 && rect.height > 0;
        console.log(`  Element ${i}: ${isVisible ? 'Visible' : 'Hidden'}, Text: ${el.textContent?.substring(0, 30) || 'Empty'}`);
      });
    }
  });
}

// Test if SuperPrompt global trigger is loaded
function testSuperPromptLoaded() {
  console.log('\n🚀 Testing SuperPrompt Global Trigger Status');
  
  const triggerElement = document.querySelector('[data-superprompt-trigger]');
  console.log(`Global Trigger Element: ${triggerElement ? '✅ Found' : '❌ Not Found'}`);
  
  if (triggerElement) {
    const isEnabled = triggerElement.getAttribute('data-superprompt-trigger') === 'enabled';
    console.log(`Trigger Status: ${isEnabled ? '✅ Enabled' : '⚠️ Disabled'}`);
    
    const triggerIcon = document.querySelector('.superprompt-trigger-icon');
    console.log(`Trigger Icon: ${triggerIcon ? '✅ Visible' : '❌ Hidden'}`);
  }
}

// Run all tests
function runChatGptFixTests() {
  console.log('🧪 === CHATGPT GLOBAL TRIGGER FIX TESTS ===');
  console.log(`Current URL: ${window.location.href}`);
  console.log(`Domain: ${window.location.hostname}`);
  
  testChatGptUrlMatching();
  testChatGptElementDetection();
  testSuperPromptLoaded();
  
  console.log('\n🎯 === TESTS COMPLETE ===');
  console.log('If tests show issues, try:');
  console.log('1. Reload the extension');
  console.log('2. Refresh this page');
  console.log('3. Check Integration tab settings');
}

// Make functions available globally
window.testChatGptUrlMatching = testChatGptUrlMatching;
window.testChatGptElementDetection = testChatGptElementDetection;
window.testSuperPromptLoaded = testSuperPromptLoaded;
window.runChatGptFixTests = runChatGptFixTests;

// Auto-run if on ChatGPT
if (window.location.hostname.includes('chatgpt.com') || window.location.hostname.includes('openai.com')) {
  setTimeout(runChatGptFixTests, 1000);
} 