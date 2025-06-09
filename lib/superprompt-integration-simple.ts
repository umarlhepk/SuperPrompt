/**
 * SuperPrompt Integration Layer - Simplified for Cost Efficiency
 * 
 * This module integrates the SuperPrompt Engine with the global trigger system,
 * focusing on cost-effective single API call optimization.
 */

import { createSuperPromptEngine, SuperPromptEngine, OptimizationResult } from './superprompt-engine';
import { Portkey } from 'portkey-ai';

// Simplified state management
interface SuperPromptState {
  engine: SuperPromptEngine | null;
  isInitialized: boolean;
  lastOptimization: OptimizationResult | null;
  totalOptimizations: number;
}

// Global state
let superPromptState: SuperPromptState = {
  engine: null,
  isInitialized: false,
  lastOptimization: null,
  totalOptimizations: 0
};

/**
 * Initialize the SuperPrompt Engine with Portkey client
 */
export const initializeSuperPrompt = (portkeyClient: Portkey): void => {
  try {
    superPromptState.engine = createSuperPromptEngine(portkeyClient);
    superPromptState.isInitialized = true;
    console.log('SuperPrompt Engine initialized successfully');
  } catch (error) {
    console.error('Failed to initialize SuperPrompt Engine:', error);
    superPromptState.isInitialized = false;
  }
};

/**
 * Main optimization function - Single API call approach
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
}> => {
  
  // Check if engine is initialized
  if (!superPromptState.isInitialized || !superPromptState.engine) {
    return {
      success: false,
      optimizedPrompt: userInput,
      error: 'SuperPrompt Engine not initialized'
    };
  }

  try {
    // Single API call optimization
    const result = await superPromptState.engine.optimizePrompt(userInput, options);
    
    // Update tracking
    superPromptState.lastOptimization = result;
    superPromptState.totalOptimizations += 1;
    
    console.log(`SuperPrompt: ${result.improvementType} optimization completed in ${result.processingTime}ms`);
    
    return {
      success: true,
      optimizedPrompt: result.optimizedPrompt,
      metadata: result
    };
    
  } catch (error) {
    console.error('SuperPrompt optimization failed:', error);
    
    // Simple fallback
    const fallbackPrompt = userInput.trim() || 'Please provide a clear description.';
    
    return {
      success: false,
      optimizedPrompt: fallbackPrompt,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

/**
 * Quick optimization for simple cases
 */
export const quickOptimize = async (userInput: string): Promise<string> => {
  const result = await optimizeWithSuperPrompt(userInput, {
    minimalChanges: true
  });
  
  return result.optimizedPrompt;
};

/**
 * Smart optimization that preserves context
 */
export const smartOptimize = async (userInput: string): Promise<{
  optimizedPrompt: string;
  improvementType: string;
  processingTime: number;
}> => {
  
  const result = await optimizeWithSuperPrompt(userInput, {
    preserveContext: true,
    minimalChanges: false
  });
  
  return {
    optimizedPrompt: result.optimizedPrompt,
    improvementType: result.metadata?.improvementType || 'minimal',
    processingTime: result.metadata?.processingTime || 0
  };
};

/**
 * Get simple performance statistics
 */
export const getPerformanceStats = () => {
  const engineStats = superPromptState.engine?.getStats();
  
  return {
    engineInitialized: superPromptState.isInitialized,
    totalOptimizations: superPromptState.totalOptimizations,
    cacheSize: engineStats?.cacheSize || 0,
    lastOptimization: superPromptState.lastOptimization ? {
      improvementType: superPromptState.lastOptimization.improvementType,
      processingTime: superPromptState.lastOptimization.processingTime
    } : null
  };
};

/**
 * Reset engine state
 */
export const resetSuperPrompt = (): void => {
  superPromptState = {
    engine: null,
    isInitialized: false,
    lastOptimization: null,
    totalOptimizations: 0
  };
};

// Export the state getter for debugging
export const getSuperPromptState = () => superPromptState; 