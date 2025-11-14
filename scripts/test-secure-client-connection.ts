/**
 * Test Script: Secure Client Connection
 * 
 * Tests the secure client virtual key flow
 */

import { portkeySecureClient } from '../lib/services/portkey-secure-client';

async function testSecureClientConnection() {
  console.log('🧪 === TESTING SECURE CLIENT CONNECTION ===\n');

  try {
    // Test 1: Get Virtual Key
    console.log('Test 1: Getting virtual key...');
    const vkResponse = await portkeySecureClient.getVirtualKey();
    
    if (vkResponse.success) {
      console.log('✅ Virtual key obtained successfully');
      console.log('   Provider:', vkResponse.provider);
      console.log('   Expires:', vkResponse.expiresAt);
      console.log('   Quota:', vkResponse.quota);
    } else {
      console.error('❌ Failed to get virtual key:', vkResponse.error);
      return;
    }

    // Test 2: Simple Chat Completion
    console.log('\nTest 2: Testing chat completion...');
    const response = await portkeySecureClient.chatCompletion(
      [
        {
          role: 'system',
          content: 'You are a helpful assistant.'
        },
        {
          role: 'user',
          content: 'Say "test successful" in 2 words.'
        }
      ],
      'gpt-4o-mini',
      0.3
    );

    console.log('✅ Chat completion successful');
    console.log('   Response:', response);

    // Test 3: Prompt Refinement Simulation
    console.log('\nTest 3: Testing prompt refinement...');
    const refinedPrompt = await portkeySecureClient.chatCompletion(
      [
        {
          role: 'system',
          content: `You are SuperPrompt AI. Transform user inputs into effective prompts.`
        },
        {
          role: 'user',
          content: 'Enhance this prompt: write code for sorting array'
        }
      ],
      'gpt-4o-mini',
      0.3
    );

    console.log('✅ Prompt refinement test successful');
    console.log('   Refined:', refinedPrompt);

    console.log('\n🎉 ALL TESTS PASSED');

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error);
    
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Stack:', error.stack);
    }
  }
}

// Run the test
testSecureClientConnection();

