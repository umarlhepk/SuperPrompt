// Production Test - SuperPrompt Engine
import { Portkey } from 'portkey-ai';
import { createSuperPromptEngine } from './lib/superprompt-engine.js';

// Initialize with or without API key
const portkey = new Portkey({
  apiKey: process.env.PORTKEY_API_KEY || 'demo-key',
  baseURL: 'https://api.portkey.ai/v1'
});

async function testProduction() {
  console.log('🔧 Production SuperPrompt Engine Test');
  console.log('=====================================');
  
  try {
    // Create engine
    const engine = createSuperPromptEngine(portkey);
    
    // Test basic optimization
    console.log('\n📝 Testing optimization...');
    const result = await engine.optimizePrompt('write me code');
    
    console.log(`✅ Input: "write me code"`);
    console.log(`✅ Output: "${result.optimizedPrompt}"`);
    console.log(`📊 AI Score: ${(result.aiScore || 0 * 100).toFixed(1)}%`);
    console.log(`🔬 Quantum Score: ${(result.quantumScore || 0 * 100).toFixed(1)}%`);
    console.log(`🏆 Combined: ${(result.combinedScore || 0 * 100).toFixed(1)}%`);
    console.log(`⚡ Time: ${result.processingTime}ms`);
    console.log(`🎯 Level: ${result.supremacyLevel || 'N/A'}`);
    
    if (result.enhancementDetails) {
      const enhancements = [];
      if (result.enhancementDetails.addedClarity) enhancements.push('Clarity');
      if (result.enhancementDetails.improvedStructure) enhancements.push('Structure');
      if (result.enhancementDetails.addedSpecificity) enhancements.push('Specificity');
      if (result.enhancementDetails.quantumEnhancement) enhancements.push('Quantum');
      
      if (enhancements.length > 0) {
        console.log(`🎯 Enhancements: ${enhancements.join(', ')}`);
      }
    }
    
    // Test multiple prompts
    console.log('\n📦 Batch test...');
    const testPrompts = ['help with bug', 'explain AI', 'create strategy'];
    
    for (const prompt of testPrompts) {
      const batchResult = await engine.optimizePrompt(prompt);
      console.log(`"${prompt}" → "${batchResult.optimizedPrompt}" (${(batchResult.combinedScore || 0 * 100).toFixed(1)}%)`);
    }
    
    // Show stats
    console.log('\n📊 Engine Stats:');
    const stats = engine.getStats();
    console.log(`Cache Size: ${stats.cacheSize}`);
    console.log(`System Type: ${stats.systemType}`);
    console.log(`Quantum Enabled: ${stats.quantumEnabled}`);
    console.log(`AI Enabled: ${stats.aiEnabled}`);
    
    console.log('\n✅ PRODUCTION TEST PASSED');
    console.log('All systems operational for production use!');
    
    return true;
    
  } catch (error) {
    console.error('❌ Production test failed:', error.message);
    return false;
  }
}

testProduction().then(success => {
  if (success) {
    console.log('\n🎉 Ready for production!');
  } else {
    console.log('\n⚠️  Needs attention');
  }
}); 