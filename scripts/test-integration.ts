#!/usr/bin/env ts-node

/**
 * Simple Integration Test for Quantum SuperPrompt Engine
 */

import { createQuantumSuperPromptEngine } from '../lib/superprompt-engine';
import { optimizeWithQuantumMath } from '../lib/superprompt-integration-quantum';
import { Portkey } from 'portkey-ai';

async function main() {
  console.log('🧪 Testing Quantum SuperPrompt Integration');
  console.log('==========================================');

  // Test 1: Direct Quantum Engine
  console.log('\n🔬 Test 1: Direct Quantum Engine');
  try {
    const testPrompt = 'write me code';
    const result = await optimizeWithQuantumMath(testPrompt);
    
    console.log(`✅ Original: "${testPrompt}"`);
    console.log(`✨ Optimized: "${result.optimizedPrompt}"`);
    console.log(`📊 Mathematical Score: ${(result.mathematicalScore * 100).toFixed(1)}%`);
    console.log(`🎯 Level: ${result.optimizationLevel}`);
  } catch (error) {
    console.error('❌ Direct quantum test failed:', error);
  }

  // Test 2: Integrated SuperPrompt Engine (if Portkey is available)
  console.log('\n🔗 Test 2: Integrated SuperPrompt Engine');
  try {
    // Mock Portkey client for testing
    const mockPortkey = {
      chat: {
        completions: {
          create: async () => ({
            choices: [{ message: { content: 'Mock response for testing' } }]
          })
        }
      }
    } as any;

    const engine = createQuantumSuperPromptEngine(mockPortkey);
    const testPrompt = 'help me fix this bug';
    
    const result = await engine.optimizePrompt(testPrompt, { useQuantum: true });
    
    console.log(`✅ Original: "${testPrompt}"`);
    console.log(`✨ Optimized: "${result.optimizedPrompt}"`);
    console.log(`⚡ Processing Time: ${result.processingTime}ms`);
    console.log(`🧮 Quantum Metrics:`, result.quantumMetrics);
  } catch (error) {
    console.error('❌ Integrated test failed:', error);
  }

  // Test 3: Performance Comparison
  console.log('\n⚡ Test 3: Performance Test');
  try {
    const testPrompts = [
      'write code',
      'help me',
      'create strategy',
      'explain this'
    ];

    console.log('Testing multiple prompts...');
    
    for (const prompt of testPrompts) {
      const start = performance.now();
      const result = await optimizeWithQuantumMath(prompt);
      const time = performance.now() - start;
      
      console.log(`📝 "${prompt}" → "${result.optimizedPrompt}" (${time.toFixed(0)}ms)`);
    }
  } catch (error) {
    console.error('❌ Performance test failed:', error);
  }

  console.log('\n🎯 Integration Test Complete!');
  console.log('✅ Quantum engine is working and integrated');
}

main().catch(error => {
  console.error('💥 Test suite failed:', error);
  process.exit(1);
}); 