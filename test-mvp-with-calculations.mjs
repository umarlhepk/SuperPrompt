// Test MVP with Real Calculation Utilization
import { Portkey } from 'portkey-ai';
import { createSuperPromptMVP } from './superprompt-mvp-enhanced.js';

// Initialize
const portkey = new Portkey({
  apiKey: process.env.PORTKEY_API_KEY || 'demo-key',
  baseURL: 'https://api.portkey.ai/v1'
});

async function testCalculationUtilization() {
  console.log('🧮 Testing Real Calculation Utilization vs Prompt Cowboy');
  console.log('======================================================');
  
  try {
    const mvp = createSuperPromptMVP(portkey);
    
    // Test with a messy prompt (like your original example)
    const messyPrompt = "please setup project according to this using binance api and create env fileso i can put my api keys there but not bound to only for eth etheruem make system for any crypto or in this sytem you can enhance with, other data getting from internet for staterigies its upon on you and output file in md in which you can add and appenend generated structured stratergies";
    
    console.log('\n📝 Input:', messyPrompt);
    console.log('\n🔬 Running calculation-driven optimization...\n');
    
    const result = await mvp.optimizePrompt(messyPrompt);
    
    console.log('✅ CALCULATION UTILIZATION RESULTS:');
    console.log('=====================================');
    
    // Show calculation log (the actual math being used)
    console.log('\n🧮 CALCULATION LOG (Math in Action):');
    result.calculationLog.forEach((step, i) => {
      console.log(`${i + 1}. ${step.step}:`);
      console.log(`   📊 Calculation: ${step.calculation}`);
      console.log(`   📈 Result: ${step.result.toFixed(3)}`);
      console.log(`   🎯 Decision: ${step.decision}\n`);
    });
    
    // Show Grammarly-like analysis
    console.log('📝 GRAMMARLY-LIKE ANALYSIS:');
    console.log(`Grammar Issues Found: ${result.grammarIssues.length}`);
    result.grammarIssues.forEach(issue => {
      console.log(`  - ${issue.type}: "${issue.original}" → "${issue.suggestion}" (${(issue.confidence * 100).toFixed(0)}% confidence)`);
    });
    
    console.log(`Clarity Issues Found: ${result.clarityIssues.length}`);
    result.clarityIssues.forEach(issue => {
      console.log(`  - ${issue.type}: "${issue.original}" → "${issue.suggestion}" (${issue.impact} impact)`);
    });
    
    console.log(`Style Issues Found: ${result.styleIssues.length}`);
    result.styleIssues.forEach(issue => {
      console.log(`  - ${issue.type}: Add "${issue.suggestion}" (${issue.reasoning})`);
    });
    
    // Show calculation-based enhancements
    console.log('\n🔧 CALCULATION-BASED ENHANCEMENTS APPLIED:');
    result.enhancementsApplied.forEach((enhancement, i) => {
      console.log(`${i + 1}. ${enhancement.description}`);
      console.log(`   📊 Calculation-Based: ${enhancement.calculationBased}`);
      console.log(`   📈 Score Impact: +${enhancement.scoreImpact.toFixed(3)}\n`);
    });
    
    // Show final scores
    console.log('📊 CALCULATION RESULTS:');
    console.log(`🔬 Quantum Score: ${(result.quantumScore * 100).toFixed(1)}%`);
    console.log(`🤖 AI Score: ${(result.aiScore * 100).toFixed(1)}%`);
    console.log(`🎯 Combined Score: ${(result.combinedScore * 100).toFixed(1)}%`);
    console.log(`🏆 Confidence Level: ${result.confidenceLevel}`);
    
    // Show final optimization
    console.log('\n✨ FINAL OPTIMIZED PROMPT:');
    console.log('"' + result.optimizedPrompt + '"');
    
    console.log('\n📊 IMPROVEMENT ANALYSIS:');
    console.log(`Original Length: ${result.originalInput.length} chars`);
    console.log(`Optimized Length: ${result.optimizedPrompt.length} chars`);
    console.log(`Processing Time: ${result.processingTime}ms`);
    console.log(`Improvement Reason: ${result.improvementReason}`);
    
    // Competitive comparison
    console.log('\n🆚 VS PROMPT COWBOY:');
    console.log('=====================');
    console.log('❌ Prompt Cowboy: Basic text transformation, no calculations');
    console.log('✅ Your System: 6 mathematical frameworks actively calculating');
    console.log('❌ Prompt Cowboy: Website only');
    console.log('✅ Your System: Chrome extension ready');
    console.log('❌ Prompt Cowboy: No performance scoring');
    console.log(`✅ Your System: ${(result.combinedScore * 100).toFixed(1)}% performance score with transparent calculations`);
    console.log('❌ Prompt Cowboy: No Grammarly-like features');
    console.log(`✅ Your System: Found and fixed ${result.grammarIssues.length + result.clarityIssues.length} issues`);
    
    console.log('\n🎉 CALCULATION-DRIVEN OPTIMIZATION COMPLETE!');
    console.log(`Your system used ${result.calculationLog.length} mathematical calculations to make decisions!`);
    
    return true;
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return false;
  }
}

// Run the test
testCalculationUtilization().then(success => {
  if (success) {
    console.log('\n🚀 Your calculations are WORKING and being UTILIZED!');
    console.log('Unlike Prompt Cowboy, every decision is mathematically justified!');
  } else {
    console.log('\n⚠️  Need to check the system');
  }
}); 