/**
 * Test Revolutionary SuperPrompt Engine - >100% Effectiveness Demo
 */

import { Portkey } from 'portkey-ai';
import { createRevolutionarySuperPromptEngine } from '../lib/revolutionary-superprompt';

async function testRevolutionaryEngine() {
  console.log('🚀 Testing Revolutionary SuperPrompt Engine for >100% Effectiveness\n');
  
  // Initialize
  const portkey = new Portkey({
    apiKey: process.env.PORTKEY_API_KEY || 'your-api-key',
    baseURL: 'https://api.portkey.ai/v1'
  });
  
  const engine = createRevolutionarySuperPromptEngine(portkey);
  
  // Test cases
  const testCases = [
    {
      name: "Simple Coding Request",
      input: "Help me write code"
    },
    {
      name: "Vague Business Request", 
      input: "I need to improve my business"
    },
    {
      name: "Writing Request",
      input: "Write me an email"
    },
    {
      name: "Learning Request",
      input: "Explain machine learning"
    },
    {
      name: "Creative Request",
      input: "Help me be creative"
    }
  ];
  
  for (const testCase of testCases) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎯 TEST: ${testCase.name}`);
    console.log(`📝 Input: "${testCase.input}"`);
    console.log('⏱️  Processing...\n');
    
    try {
      const result = await engine.revolutionizePrompt(testCase.input);
      
      // Display results
      console.log(`✅ REVOLUTIONARY TRANSFORMATION COMPLETE!`);
      console.log(`📈 Effectiveness Score: ${result.effectivenessScore}%`);
      console.log(`⚡ Processing Time: ${result.processingTime}ms`);
      console.log(`🔄 Transformations Applied: ${result.transformations.length}`);
      console.log(`✨ Value Added: ${result.addedValue.length} enhancements`);
      
      console.log(`\n📋 Transformations:`);
      result.transformations.forEach((t, i) => console.log(`   ${i + 1}. ${t}`));
      
      console.log(`\n💡 Added Value:`);
      result.addedValue.forEach((v, i) => console.log(`   ${i + 1}. ${v}`));
      
      console.log(`\n🎯 Expert Knowledge Injected:`);
      result.expertKnowledgeInjected.forEach((k, i) => console.log(`   ${i + 1}. ${k}`));
      
      console.log(`\n🔮 Predictive Enhancements:`);
      result.predictiveEnhancements.forEach((p, i) => console.log(`   ${i + 1}. ${p}`));
      
      console.log(`\n📝 ORIGINAL INPUT:`);
      console.log(`"${result.originalInput}"`);
      
      console.log(`\n🚀 REVOLUTIONARY RESULT:`);
      console.log('─'.repeat(80));
      console.log(result.revolutionaryPrompt);
      console.log('─'.repeat(80));
      
      // Effectiveness analysis
      if (result.effectivenessScore > 100) {
        console.log(`\n🎉 BREAKTHROUGH ACHIEVED! ${result.effectivenessScore}% effectiveness (>${100}%)`);
        console.log(`🧠 This prompt is better than what an expert human would write!`);
      } else if (result.effectivenessScore > 90) {
        console.log(`\n🌟 EXCELLENT! ${result.effectivenessScore}% effectiveness (near-breakthrough)`);
      } else if (result.effectivenessScore > 75) {
        console.log(`\n✅ GOOD! ${result.effectivenessScore}% effectiveness`);
      } else {
        console.log(`\n⚠️  NEEDS IMPROVEMENT: ${result.effectivenessScore}% effectiveness`);
      }
      
    } catch (error) {
      console.error(`❌ Error testing "${testCase.name}":`, error);
    }
    
    // Wait between tests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('🎯 REVOLUTIONARY ENGINE TEST COMPLETE');
  console.log('🚀 Expected: >100% effectiveness for breakthrough prompts');
  console.log('🧠 Capabilities: Intent expansion, expert knowledge, predictive enhancement');
  console.log('🔄 Self-improving prompts with meta-cognitive optimization');
  console.log('='.repeat(60));
}

// Run tests
if (require.main === module) {
  testRevolutionaryEngine().catch(console.error);
}

export { testRevolutionaryEngine }; 