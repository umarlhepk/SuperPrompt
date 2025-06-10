/**
 * SuperPrompt Integration - Production Ready
 * Integrates with Chrome extension and provides optimized prompts
 */

import { Portkey } from 'portkey-ai';
import { createSuperPromptEngine, SuperPromptEngine, OptimizationResult } from './superprompt-engine.js';
import { portkeyClient } from './portkey-client.js';

// Export the main types for use in the extension
export type { OptimizationResult, SuperPromptEngine };

// Singleton instance for the extension
let engineInstance: SuperPromptEngine | null = null;

/**
 * Initialize the SuperPrompt engine for the extension
 */
export async function initializeSuperPrompt(): Promise<SuperPromptEngine> {
  if (!engineInstance) {
    try {
      const portkey = portkeyClient;
      engineInstance = createSuperPromptEngine(portkey, {
        useQuantum: true,
        useAi: true
      });
      console.log('✅ SuperPrompt engine initialized');
    } catch (error) {
      console.warn('⚠️  SuperPrompt initialization with limited features:', error);
      // Create with fallback client
      const fallbackPortkey = new Portkey({
        apiKey: 'demo-key',
        baseURL: 'https://api.portkey.ai/v1'
      });
      engineInstance = createSuperPromptEngine(fallbackPortkey, {
        useQuantum: true,
        useAi: false // Disable AI if Portkey unavailable
      });
    }
  }
  return engineInstance;
}

/**
 * Get the SuperPrompt engine instance
 */
export async function getSuperPromptEngine(): Promise<SuperPromptEngine> {
  if (!engineInstance) {
    return await initializeSuperPrompt();
  }
  return engineInstance;
}

/**
 * Optimize a prompt using the production engine
 */
export async function optimizePrompt(prompt: string, options?: {
  useQuantum?: boolean;
  useAi?: boolean;
  preserveContext?: boolean;
}): Promise<OptimizationResult> {
  const engine = await getSuperPromptEngine();
  return engine.optimizePrompt(prompt, options);
}

/**
 * Quick optimization - just returns the optimized text
 */
export async function quickOptimize(prompt: string): Promise<string> {
  const result = await optimizePrompt(prompt);
  return result.optimizedPrompt;
}

/**
 * Batch optimize multiple prompts
 */
export async function batchOptimize(prompts: string[]): Promise<OptimizationResult[]> {
  const engine = await getSuperPromptEngine();
  const results = await Promise.all(
    prompts.map(prompt => engine.optimizePrompt(prompt))
  );
  return results;
}

/**
 * Get system statistics
 */
export async function getSystemStats(): Promise<{
  cacheSize: number;
  quantumEnabled: boolean;
  aiEnabled: boolean;
  systemType: string;
}> {
  const engine = await getSuperPromptEngine();
  return engine.getStats();
}

/**
 * Clear optimization cache
 */
export async function clearCache(): Promise<void> {
  const engine = await getSuperPromptEngine();
  engine.clearCache();
}

/**
 * Test system functionality
 */
export async function testSystem(): Promise<{
  working: boolean;
  features: {
    quantum: boolean;
    ai: boolean;
    fallback: boolean;
  };
  sampleOptimization?: {
    input: string;
    output: string;
    score: number;
  };
}> {
  try {
    const engine = await getSuperPromptEngine();
    const testResult = await engine.optimizePrompt('test prompt');
    
    return {
      working: true,
      features: {
        quantum: testResult.quantumScore !== undefined && testResult.quantumScore > 0,
        ai: testResult.aiScore !== undefined && testResult.aiScore > 0,
        fallback: true
      },
      sampleOptimization: {
        input: 'test prompt',
        output: testResult.optimizedPrompt,
        score: testResult.combinedScore || 0
      }
    };
  } catch (error) {
    console.error('System test failed:', error);
    return {
      working: false,
      features: {
        quantum: false,
        ai: false,
        fallback: false
      }
    };
  }
}

// Extension-specific utilities
export const SuperPromptIntegration = {
  initialize: initializeSuperPrompt,
  optimize: optimizePrompt,
  quickOptimize,
  batchOptimize,
  getStats: getSystemStats,
  clearCache,
  testSystem
}; 