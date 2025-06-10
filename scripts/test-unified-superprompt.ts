#!/usr/bin/env tsx

/**
 * Comprehensive Test Suite for Unified Semantic Topology SuperPrompt System
 * 
 * Tests all mathematical components, optimization algorithms, and integration layers.
 */

import { 
  quickUnifiedOptimize, 
  advancedUnifiedOptimize, 
  getUnifiedSuperPromptIntegration,
  UnifiedOptimizationMessage 
} from '../lib/unified-superprompt-integration';

interface TestCase {
  name: string;
  input: string;
  expectedImprovements: string[];
  context?: any;
}

const testCases: TestCase[] = [
  // Basic clarity test
  {
    name: 'Basic Clarity Enhancement',
    input: 'Help me code',
    expectedImprovements: ['domain-specific', 'actionable', 'specific']
  },
  
  // Complex domain-specific test
  {
    name: 'Complex Technical Request',
    input: 'I need to optimize my database performance but its slow and sometimes crashes',
    expectedImprovements: ['structured', 'specific-metrics', 'troubleshooting-steps'],
    context: { website: 'production-app.com' }
  },
  
  // Creative domain test
  {
    name: 'Creative Domain Adaptation',
    input: 'Design something beautiful for my brand',
    expectedImprovements: ['creative-brief', 'specific-requirements', 'measurable-outcomes']
  },
  
  // Business strategy test
  {
    name: 'Business Strategy Enhancement',
    input: 'Help me grow my startup',
    expectedImprovements: ['strategic-framework', 'metrics', 'actionable-steps']
  },
  
  // Mathematical/academic test
  {
    name: 'Academic/Research Enhancement',
    input: 'Analyze this data and tell me what it means',
    expectedImprovements: ['methodology', 'statistical-approach', 'specific-deliverables']
  },
  
  // Ambiguous context test
  {
    name: 'High Ambiguity Resolution',
    input: 'Fix this thing that is not working right',
    expectedImprovements: ['context-gathering', 'problem-definition', 'diagnostic-steps']
  },
  
  // Chain-of-thought test
  {
    name: 'Complex Multi-Step Process',
    input: 'Build a complete web application with user authentication, database, and deployment',
    expectedImprovements: ['step-by-step', 'technical-specs', 'milestone-structure']
  }
];

/**
 * Run comprehensive test suite
 */
async function runComprehensiveTests(): Promise<void> {
  console.log('🧪 Starting Unified Semantic Topology SuperPrompt Test Suite\n');
  
  const system = getUnifiedSuperPromptIntegration();
  const systemStatus = system.getSystemStatus();
  
  console.log('🚀 System Status:');
  console.log(`   Initialized: ${systemStatus.initialized}`);
  console.log(`   Engine: ${systemStatus.engineType}`);
  console.log(`   Queue Size: ${systemStatus.queueSize}`);
  console.log(`   Capabilities: ${systemStatus.capabilities.length} advanced features\n`);

  let passedTests = 0;
  let totalTests = testCases.length;

  for (const [index, testCase] of testCases.entries()) {
    console.log(`📋 Test ${index + 1}/${totalTests}: ${testCase.name}`);
    console.log(`   Input: "${testCase.input}"`);
    
    try {
      const startTime = Date.now();
      
      // Test both quick and advanced optimization
      const quickResult = await quickUnifiedOptimize(testCase.input);
      const advancedResult = await advancedUnifiedOptimize(testCase.input, testCase.context);
      
      const processingTime = Date.now() - startTime;
      
      console.log(`   ⏱️  Processing Time: ${processingTime}ms`);
      console.log(`   📊 Mathematical Analysis:`);
      console.log(`      Semantic Magnitude: ${advancedResult.payload.mathematicalAnalysis.semanticMagnitude.toFixed(3)}`);
      console.log(`      Information Entropy: ${advancedResult.payload.mathematicalAnalysis.informationEntropy.toFixed(3)} bits`);
      console.log(`      Quantum Coherence: ${advancedResult.payload.mathematicalAnalysis.quantumCoherence.toFixed(3)}`);
      console.log(`      Topological Curvature: ${advancedResult.payload.mathematicalAnalysis.topologicalCurvature.toFixed(3)}`);
      console.log(`      Fractal Dimension: ${advancedResult.payload.mathematicalAnalysis.fractalDimension.toFixed(3)}`);
      console.log(`      Improvement Score: ${(advancedResult.payload.mathematicalAnalysis.improvementScore * 100).toFixed(1)}%`);
      console.log(`      Confidence: ${(advancedResult.payload.mathematicalAnalysis.confidence * 100).toFixed(1)}%`);
      
      console.log(`   🔬 Domain Analysis:`);
      console.log(`      Primary Domain: ${advancedResult.payload.domainAnalysis.primaryDomain}`);
      console.log(`      Domain Confidence: ${(advancedResult.payload.domainAnalysis.confidence * 100).toFixed(1)}%`);
      console.log(`      Adaptive Framework: ${advancedResult.payload.domainAnalysis.adaptiveFramework}`);
      
      console.log(`   🧠 Optimization Reasoning:`);
      advancedResult.payload.optimizationReasoning.forEach((reason, i) => {
        console.log(`      ${i + 1}. ${reason}`);
      });
      
      console.log(`   📈 Quick Result Length: ${quickResult.length} chars`);
      console.log(`   📈 Advanced Result Length: ${advancedResult.payload.optimizedPrompt.length} chars`);
      console.log(`   📈 Expansion Ratio: ${(quickResult.length / testCase.input.length).toFixed(2)}x`);
      
      // Quality assessment
      const qualityScore = assessOptimizationQuality(
        testCase.input, 
        quickResult, 
        testCase.expectedImprovements,
        advancedResult.payload.mathematicalAnalysis
      );
      
      console.log(`   ✅ Quality Score: ${qualityScore.toFixed(1)}/10`);
      
      if (qualityScore >= 7.0 && advancedResult.payload.success) {
        console.log(`   🎉 PASSED\n`);
        passedTests++;
      } else {
        console.log(`   ❌ FAILED (Quality: ${qualityScore.toFixed(1)}, Success: ${advancedResult.payload.success})\n`);
      }
      
      // Show optimized output for review
      console.log(`   📝 Optimized Output:`);
      console.log(`   "${quickResult.substring(0, 200)}${quickResult.length > 200 ? '...' : ''}"\n`);
      
    } catch (error) {
      console.log(`   💥 ERROR: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.log(`   ❌ FAILED\n`);
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Final results
  console.log('📊 FINAL RESULTS:');
  console.log(`   Tests Passed: ${passedTests}/${totalTests}`);
  console.log(`   Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  
  if (passedTests === totalTests) {
    console.log('   🎉 ALL TESTS PASSED! Semantic Topology System is working perfectly.');
  } else if (passedTests >= totalTests * 0.8) {
    console.log('   ✅ Most tests passed. System is functioning well with minor issues.');
  } else {
    console.log('   ⚠️  Multiple test failures. System needs debugging.');
  }
}

/**
 * Assess optimization quality based on expected improvements and mathematical metrics
 */
function assessOptimizationQuality(
  original: string, 
  optimized: string, 
  expectedImprovements: string[],
  mathematicalAnalysis: any
): number {
  let score = 0;
  
  // Base score from mathematical metrics (40%)
  const mathScore = (
    mathematicalAnalysis.improvementScore * 10 +
    mathematicalAnalysis.confidence * 10 +
    (mathematicalAnalysis.informationEntropy / 5) * 10 +
    mathematicalAnalysis.quantumCoherence * 10
  ) / 4;
  score += mathScore * 0.4;
  
  // Length improvement (20%) - should be longer and more detailed
  const lengthRatio = optimized.length / original.length;
  const lengthScore = Math.min(10, Math.max(0, (lengthRatio - 1) * 2));
  score += lengthScore * 0.2;
  
  // Expected improvements present (40%)
  let improvementsFound = 0;
  const optimizedLower = optimized.toLowerCase();
  
  expectedImprovements.forEach(improvement => {
    switch (improvement) {
      case 'domain-specific':
        if (optimizedLower.includes('expert') || optimizedLower.includes('professional') || 
            optimizedLower.includes('senior') || optimizedLower.includes('specialist')) {
          improvementsFound++;
        }
        break;
      case 'actionable':
        if (optimizedLower.includes('step') || optimizedLower.includes('action') || 
            optimizedLower.includes('implement') || optimizedLower.includes('execute')) {
          improvementsFound++;
        }
        break;
      case 'specific':
        if (optimizedLower.includes('specific') || optimizedLower.includes('exactly') || 
            optimizedLower.includes('precisely') || optimizedLower.includes('detailed')) {
          improvementsFound++;
        }
        break;
      case 'structured':
        if (optimizedLower.includes('1.') || optimizedLower.includes('requirements:') || 
            optimizedLower.includes('deliverables:') || optimizedLower.includes('steps:')) {
          improvementsFound++;
        }
        break;
      case 'metrics':
        if (optimizedLower.includes('metric') || optimizedLower.includes('measure') || 
            optimizedLower.includes('kpi') || optimizedLower.includes('target')) {
          improvementsFound++;
        }
        break;
      case 'context-gathering':
        if (optimizedLower.includes('context') || optimizedLower.includes('background') || 
            optimizedLower.includes('current') || optimizedLower.includes('situation')) {
          improvementsFound++;
        }
        break;
      default:
        // Generic improvement check
        if (optimizedLower.includes(improvement.replace('-', ' '))) {
          improvementsFound++;
        }
    }
  });
  
  const improvementScore = (improvementsFound / expectedImprovements.length) * 10;
  score += improvementScore * 0.4;
  
  return Math.min(10, Math.max(0, score));
}

/**
 * Test specific mathematical components
 */
async function testMathematicalComponents(): Promise<void> {
  console.log('🔬 Testing Mathematical Components...\n');
  
  const testInputs = [
    'Simple test',
    'This is a moderately complex test with multiple concepts and requirements that need sophisticated analysis.',
    'Build a comprehensive enterprise-level application with microservices architecture, real-time analytics, machine learning integration, user authentication, scalable database design, containerized deployment, monitoring systems, and automated CI/CD pipelines.'
  ];
  
  for (const [index, input] of testInputs.entries()) {
    console.log(`📐 Mathematical Test ${index + 1}: "${input.substring(0, 50)}..."`);
    
    try {
      const result = await advancedUnifiedOptimize(input);
      const analysis = result.payload.mathematicalAnalysis;
      
      console.log(`   Semantic Magnitude: ${analysis.semanticMagnitude.toFixed(4)}`);
      console.log(`   Information Entropy: ${analysis.informationEntropy.toFixed(4)} bits`);
      console.log(`   Quantum Coherence: ${analysis.quantumCoherence.toFixed(4)}`);
      console.log(`   Topological Curvature: ${analysis.topologicalCurvature.toFixed(4)}`);
      console.log(`   Fractal Dimension: ${analysis.fractalDimension.toFixed(4)}`);
      console.log(`   Improvement Score: ${(analysis.improvementScore * 100).toFixed(2)}%`);
      console.log(`   Confidence: ${(analysis.confidence * 100).toFixed(2)}%\n`);
      
    } catch (error) {
      console.log(`   ERROR: ${error instanceof Error ? error.message : 'Unknown error'}\n`);
    }
  }
}

/**
 * Main test execution
 */
async function main(): Promise<void> {
  try {
    console.log('🌟 UNIFIED SEMANTIC TOPOLOGY SUPERPROMPT TEST SUITE 🌟\n');
    
    // Test mathematical components first
    await testMathematicalComponents();
    
    // Run comprehensive tests
    await runComprehensiveTests();
    
    console.log('\n🏁 Test suite completed successfully!');
    
  } catch (error) {
    console.error('💥 Test suite failed:', error);
    process.exit(1);
  }
}

// Run the tests
if (require.main === module) {
  main().catch(console.error);
} 