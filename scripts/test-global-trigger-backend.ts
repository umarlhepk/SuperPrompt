/**
 * Test script for Global Trigger Backend using PersonaTab infrastructure
 */

// Simulate browser environment for testing
if (typeof global !== 'undefined') {
  (global as any).import = {
    meta: {
      env: {
        VITE_PORTKEY_API_KEY: process.env.VITE_PORTKEY_API_KEY || '',
        VITE_PORTKEY_VIRTUAL_KEY: process.env.VITE_PORTKEY_VIRTUAL_KEY || 'gemini-f56a0f',
        VITE_PORTKEY_PROJECT_NAME: process.env.VITE_PORTKEY_PROJECT_NAME || 'APG test'
      }
    }
  };
}

async function testGlobalTriggerBackend() {
  try {
    console.log('🚀 Testing Global Trigger Backend with PersonaTab Infrastructure...\n');
    
    // Test 1: Import and test basic PortkeyAI functions
    console.log('1. Testing PortkeyAI connection...');
    const { testConnection, dumpConfig } = await import('../lib/portkey-client');
    
    console.log('Configuration:');
    dumpConfig();
    
    const isConnected = await testConnection();
    console.log(`Connection result: ${isConnected ? '✅ SUCCESS' : '❌ FAILED'}\n`);
    
    if (!isConnected) {
      console.log('❌ Cannot proceed with tests - PortkeyAI connection failed\n');
      return;
    }
    
    // Test 2: Test Global Trigger Service
    console.log('2. Testing Global Trigger Service...');
    const { refineWithGlobalTrigger, testGlobalTriggerService } = await import('../lib/services/global-trigger-service');
    
    const serviceWorking = await testGlobalTriggerService();
    console.log(`Global Trigger Service: ${serviceWorking ? '✅ WORKING' : '❌ FAILED'}\n`);
    
    // Test 3: Test actual refinement with sample inputs
    console.log('3. Testing prompt refinement...');
    
    const testCases = [
      'how to code',
      'make a function',
      'explain machine learning'
    ];
    
    for (const testInput of testCases) {
      console.log(`\nTesting: "${testInput}"`);
      try {
        const result = await refineWithGlobalTrigger(testInput);
        
        if (result.success) {
          console.log('✅ Refinement successful');
          console.log(`Original (${result.originalText.length} chars): ${result.originalText}`);
          console.log(`Refined (${result.refinedPrompt.length} chars): ${result.refinedPrompt.substring(0, 100)}...`);
        } else {
          console.log('⚠️ Refinement used fallback');
          console.log(`Error: ${result.error}`);
          console.log(`Fallback result: ${result.refinedPrompt.substring(0, 100)}...`);
        }
      } catch (error) {
        console.log('❌ Refinement failed');
        console.error('Error:', error);
      }
    }
    
    console.log('\n🎉 Global Trigger Backend test completed!');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

// Run the test
testGlobalTriggerBackend().catch(console.error); 