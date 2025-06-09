/**
 * SuperPrompt Integration Layer
 * 
 * This module integrates the SuperPrompt Engine with the global trigger system,
 * replacing the current prompt refinement approach with the next-generation
 * intelligent engine.
 */

import { createQuantumSuperPromptEngine, SuperPromptEngine, OptimizationResult } from './superprompt-engine';
import { Portkey } from 'portkey-ai';

// Integration state management
interface SuperPromptState {
  engine: SuperPromptEngine | null;
  isInitialized: boolean;
  lastOptimization: OptimizationResult | null;
  performance: {
    totalOptimizations: number;
    averageProcessingTime: number;
  };
}

// Global state
let superPromptState: SuperPromptState = {
  engine: null,
  isInitialized: false,
  lastOptimization: null,
  performance: {
    totalOptimizations: 0,
    averageProcessingTime: 0
  }
};

/**
 * Initialize the SuperPrompt Engine with Portkey client
 */
export const initializeSuperPrompt = (portkeyClient: Portkey): void => {
  try {
    superPromptState.engine = createQuantumSuperPromptEngine(portkeyClient);
    superPromptState.isInitialized = true;
    console.log('🔬 Quantum SuperPrompt Engine initialized successfully');
  } catch (error) {
    console.error('Failed to initialize SuperPrompt Engine:', error);
    superPromptState.isInitialized = false;
  }
};

/**
 * Main function called by global trigger - Simplified for cost efficiency
 */
export const optimizeWithSuperPrompt = async (
  userInput: string,
  options: {
    preserveContext?: boolean;
    minimalChanges?: boolean;
  } = { preserveContext: true, minimalChanges: true }
): Promise<{
  success: boolean;
  optimizedPrompt: string;
  metadata?: OptimizationResult;
  error?: string;
  processingTime?: number;
}> => {
  
  const startTime = Date.now();
  
  // Check if engine is initialized
  if (!superPromptState.isInitialized || !superPromptState.engine) {
    return {
      success: false,
      optimizedPrompt: userInput,
      error: 'SuperPrompt Engine not initialized'
    };
  }

  try {
    // Use the SuperPrompt Engine for optimization (single API call)
    const result = await superPromptState.engine.optimizePrompt(userInput, options);
    
    // Update performance metrics
    updatePerformanceMetrics(result);
    
    // Store last optimization for debugging/analysis
    superPromptState.lastOptimization = result;
    
    // Log optimization for learning
    logOptimization(userInput, result, options);
    
    return {
      success: true,
      optimizedPrompt: result.optimizedPrompt,
      metadata: result,
      processingTime: result.processingTime
    };
    
  } catch (error) {
    console.error('SuperPrompt optimization failed:', error);
    
    // Fallback to original input with basic improvements
    const fallbackPrompt = applyBasicOptimization(userInput);
    
    return {
      success: false,
      optimizedPrompt: fallbackPrompt,
      error: error instanceof Error ? error.message : 'Unknown error',
      processingTime: Date.now() - startTime
    };
  }
};

/**
 * Quick optimization function for simple cases
 */
export const quickOptimize = async (userInput: string): Promise<string> => {
  const result = await optimizeWithSuperPrompt(userInput, {
    minimalChanges: true
  });
  
  return result.optimizedPrompt;
};

/**
 * Standard optimization (renamed from expert for simplicity)
 */
export const standardOptimize = async (userInput: string): Promise<OptimizationResult | null> => {
  const result = await optimizeWithSuperPrompt(userInput, {
    preserveContext: true,
    minimalChanges: false
  });
  
  return result.success ? result.metadata! : null;
};

/**
 * Get engine performance statistics
 */
export const getPerformanceStats = () => {
  const engineStats = superPromptState.engine?.getStats();
  
  return {
    engineInitialized: superPromptState.isInitialized,
    ...superPromptState.performance,
    ...engineStats,
    lastOptimization: superPromptState.lastOptimization ? {
      improvementType: superPromptState.lastOptimization.improvementType,
      processingTime: superPromptState.lastOptimization.processingTime,
      timestamp: Date.now()
    } : null
  };
};

/**
 * Reset engine state (useful for testing)
 */
export const resetSuperPrompt = (): void => {
  superPromptState = {
    engine: null,
    isInitialized: false,
    lastOptimization: null,
    performance: {
      totalOptimizations: 0,
      averageConfidence: 0,
      averageQuality: 0,
      averageProcessingTime: 0
    }
  };
};

/**
 * Update performance metrics with new optimization result
 */
const updatePerformanceMetrics = (result: OptimizationResult): void => {
  const { performance } = superPromptState;
  const total = performance.totalOptimizations;
  
  // Calculate rolling averages
  performance.averageProcessingTime = (performance.averageProcessingTime * total + result.processingTime) / (total + 1);
  performance.totalOptimizations += 1;
};

/**
 * Log optimization for learning and debugging
 */
const logOptimization = (
  userInput: string,
  result: SuperPromptResult,
  options: any
): void => {
  const logEntry = {
    timestamp: Date.now(),
    inputLength: userInput.length,
    outputLength: result.optimizedPrompt.length,
    strategy: result.strategy.id,
    confidence: result.confidenceScore,
    quality: result.qualityPrediction,
    complexity: result.analysis.complexityLevel,
    domain: result.analysis.domain,
    options
  };
  
  // In production, this would be sent to analytics service
  console.log('SuperPrompt Optimization Log:', logEntry);
};

/**
 * Fallback optimization using basic rules when engine fails
 */
const applyBasicOptimization = (userInput: string): string => {
  let optimized = userInput.trim();
  
  // Basic improvements
  if (!optimized.endsWith('.') && !optimized.endsWith('?') && !optimized.endsWith('!')) {
    optimized += '.';
  }
  
  // Add basic structure for very short inputs
  if (optimized.length < 20) {
    optimized = `Please provide a detailed response to: ${optimized}`;
  }
  
  // Add clarity request for ambiguous inputs
  if (optimized.toLowerCase().includes('help') && optimized.length < 50) {
    optimized += ' Please be specific and provide step-by-step guidance.';
  }
  
  return optimized;
};

/**
 * Advanced integration features
 */

/**
 * Batch optimize multiple prompts
 */
export const batchOptimize = async (
  prompts: string[],
  options: any = {}
): Promise<Array<{
  original: string;
  optimized: string;
  confidence: number;
}>> => {
  
  const results = await Promise.all(
    prompts.map(async (prompt) => {
      const result = await optimizeWithSuperPrompt(prompt, options);
      return {
        original: prompt,
        optimized: result.optimizedPrompt,
        confidence: result.metadata?.confidenceScore || 0
      };
    })
  );
  
  return results;
};

/**
 * Compare optimization strategies
 */
export const compareStrategies = async (
  userInput: string
): Promise<Array<{
  strategy: string;
  optimizedPrompt: string;
  confidence: number;
  quality: number;
}>> => {
  
  if (!superPromptState.engine) {
    return [];
  }
  
  const strategies = ['standard', 'high', 'expert'] as const;
  
  const results = await Promise.all(
    strategies.map(async (level) => {
      const result = await optimizeWithSuperPrompt(userInput, {
        qualityLevel: level
      });
      
      return {
        strategy: level,
        optimizedPrompt: result.optimizedPrompt,
        confidence: result.metadata?.confidenceScore || 0,
        quality: result.metadata?.qualityPrediction || 0
      };
    })
  );
  
  return results;
};

/**
 * Smart optimization that auto-selects quality level
 */
export const smartOptimize = async (userInput: string): Promise<{
  optimizedPrompt: string;
  qualityLevel: string;
  reasoning: string;
}> => {
  
  // Analyze input to determine optimal quality level
  const analysis = await analyzeInput(userInput);
  
  let qualityLevel: 'standard' | 'high' | 'expert' = 'standard';
  let reasoning = 'Using standard optimization for general input';
  
  if (analysis) {
    if (analysis.complexity === 'expert' || analysis.complexity === 'complex') {
      qualityLevel = 'expert';
      reasoning = 'Using expert optimization due to high complexity';
    } else if (analysis.complexity === 'moderate') {
      qualityLevel = 'high';
      reasoning = 'Using high-quality optimization for moderate complexity';
    }
  }
  
  const result = await optimizeWithSuperPrompt(userInput, { qualityLevel });
  
  return {
    optimizedPrompt: result.optimizedPrompt,
    qualityLevel,
    reasoning
  };
};

// Export the main integration functions
export {
  superPromptState as getSuperPromptState
}; 