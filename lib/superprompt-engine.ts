/**
 * SuperPrompt Engine - Optimized for Cost Efficiency and Input Clarification
 * 
 * This engine refines user input to be better written for LLMs without changing
 * the context or adding ambiguous words. Single API call approach for cost savings.
 */

import { Portkey } from 'portkey-ai';
import { optimizeWithQuantumMath, QUANTUM_PRESETS, QuantumSuperpromptResult } from './superprompt-integration-quantum';

// Simplified interfaces for cost-effective optimization
export interface OptimizationResult {
  originalInput: string;
  optimizedPrompt: string;
  improvementType: 'clarity' | 'structure' | 'specificity' | 'minimal';
  processingTime: number;
  quantumMetrics?: {
    mathematicalScore: number;
    optimizationLevel: string;
    tensorScore?: number;
    quantumCoherence?: number;
  };
}

// Core optimization principles for input clarification
const CLARIFICATION_PRINCIPLES = `
CORE PRINCIPLES FOR INPUT CLARIFICATION:

1. CLARITY WITHOUT EXPANSION:
   - Fix grammatical issues and unclear phrasing
   - Remove ambiguous pronouns and vague terms
   - Make implicit requests explicit
   - Do NOT add new context or requirements

2. STRUCTURE FOR LLM COMPREHENSION:
   - Use clear, direct language
   - Organize multi-part requests logically
   - Separate different aspects with clear boundaries
   - Maintain the original intent exactly

3. SPECIFICITY WITHOUT SCOPE CREEP:
   - Replace vague terms with precise language
   - Clarify what "it", "this", "that" refer to
   - Be specific about the desired action
   - Do NOT add examples unless explicitly requested

4. MINIMAL VIABLE IMPROVEMENT:
   - Make the smallest change necessary for clarity
   - Preserve the user's tone and style
   - Keep the same level of detail
   - Focus only on reducing LLM confusion
`;

/**
 * Optimized SuperPrompt Engine Class - Single API Call Approach
 */
export class SuperPromptEngine {
  private client: Portkey;
  private optimizationCache: Map<string, OptimizationResult> = new Map();
  private useQuantumOptimization: boolean = true; // Enable quantum by default
  
  constructor(portkeyClient: Portkey, useQuantum: boolean = true) {
    this.client = portkeyClient;
    this.useQuantumOptimization = useQuantum;
  }

  /**
   * Main optimization method - Single API call for cost efficiency
   */
  async optimizePrompt(
    userInput: string, 
    options: {
      preserveContext?: boolean;
      minimalChanges?: boolean;
      useQuantum?: boolean;
    } = { preserveContext: true, minimalChanges: true, useQuantum: undefined }
  ): Promise<OptimizationResult> {
    
    const startTime = Date.now();
    
    // Check cache first
    const cacheKey = this.hashInput(userInput);
    if (this.optimizationCache.has(cacheKey)) {
      return this.optimizationCache.get(cacheKey)!;
    }

    // Determine if we should use quantum optimization
    const shouldUseQuantum = options.useQuantum !== undefined ? options.useQuantum : this.useQuantumOptimization;

    // Handle very short or already clear inputs with minimal processing
    if (userInput.trim().length < 10 || this.isAlreadyClear(userInput)) {
      const result: OptimizationResult = {
        originalInput: userInput,
        optimizedPrompt: userInput.trim(),
        improvementType: 'minimal',
        processingTime: Date.now() - startTime
      };
      this.optimizationCache.set(cacheKey, result);
      return result;
    }

    try {
      let optimizedPrompt: string;
      let quantumMetrics: any = undefined;

      if (shouldUseQuantum) {
        // Use revolutionary quantum-semantic optimization
        console.log('🔬 Using Quantum-Semantic Optimization Engine');
        const quantumResult = await optimizeWithQuantumMath(userInput, 
          options.minimalChanges ? QUANTUM_PRESETS.SPEED_OPTIMIZED : QUANTUM_PRESETS.MAXIMUM_PRECISION
        );
        
        if (quantumResult.success) {
          optimizedPrompt = quantumResult.optimizedPrompt;
          quantumMetrics = {
            mathematicalScore: quantumResult.mathematicalScore,
            optimizationLevel: quantumResult.optimizationLevel,
            tensorScore: quantumResult.quantumMetrics?.tensorScore,
            quantumCoherence: quantumResult.quantumMetrics?.quantumCoherence
          };
          console.log(`🧮 Quantum Score: ${(quantumResult.mathematicalScore * 100).toFixed(1)}%`);
          console.log(`🎯 Level: ${quantumResult.optimizationLevel}`);
        } else {
          console.warn('Quantum optimization failed, falling back to traditional method');
          optimizedPrompt = await this.clarifyInput(userInput);
        }
      } else {
        // Use traditional clarification
        optimizedPrompt = await this.clarifyInput(userInput);
      }
      
      const result: OptimizationResult = {
        originalInput: userInput,
        optimizedPrompt,
        improvementType: this.detectImprovementType(userInput, optimizedPrompt),
        processingTime: Date.now() - startTime,
        quantumMetrics
      };
      
      // Cache the result
      this.optimizationCache.set(cacheKey, result);
      return result;
      
    } catch (error) {
      console.error('Optimization failed:', error);
      
      // Fallback to local clarification
      const fallbackPrompt = this.localClarification(userInput);
      
      const result: OptimizationResult = {
        originalInput: userInput,
        optimizedPrompt: fallbackPrompt,
        improvementType: 'minimal',
        processingTime: Date.now() - startTime
      };
      
      return result;
    }
  }

  /**
   * Single API call for input clarification
   */
  private async clarifyInput(userInput: string): Promise<string> {
    const optimizationPrompt = `
${CLARIFICATION_PRINCIPLES}

TASK: Refine this user input to be clearer for LLM processing without changing the context or adding new requirements.

USER INPUT: "${userInput}"

REFINEMENT RULES:
1. Fix grammatical issues and unclear phrasing
2. Replace ambiguous pronouns with specific references
3. Make implicit requests explicit
4. Use direct, clear language
5. How to write this prompt in a better way
6. Do NOT add examples, context, or new requirements
7. Do NOT expand the scope beyond what the user asked
8. Keep the same level of detail and tone
9. Make minimal changes - only what's necessary for clarity

OUTPUT: Return ONLY the refined input, nothing else.
`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4', // Using GPT-4 for better quality output
      messages: [{ role: 'user', content: optimizationPrompt }],
      temperature: 0.1, // Low temperature for consistent clarification
      max_tokens: Math.min(userInput.length * 2, 500), // Limit tokens based on input size
    });

    const content = response.choices[0]?.message?.content;
    const optimized = (typeof content === 'string' ? content.trim() : userInput);
    
    // Safety check: ensure we didn't expand too much
    if (optimized.length > userInput.length * 3) {
      console.warn('Optimization expanded input too much, using fallback');
      return this.localClarification(userInput);
    }
    
    return optimized;
  }

  /**
   * Local clarification without API call for simple cases
   */
  private localClarification(userInput: string): string {
    let clarified = userInput.trim();
    
    // Basic grammatical fixes
    if (!clarified.endsWith('.') && !clarified.endsWith('?') && !clarified.endsWith('!')) {
      if (clarified.toLowerCase().includes('how') || clarified.toLowerCase().includes('what') || 
          clarified.toLowerCase().includes('why') || clarified.toLowerCase().includes('when')) {
        clarified += '?';
      } else {
        clarified += '.';
      }
    }
    
    // Capitalize first letter
    if (clarified.length > 0) {
      clarified = clarified.charAt(0).toUpperCase() + clarified.slice(1);
    }
    
    // Fix common ambiguous patterns
    clarified = clarified
      .replace(/\bhelp me with\b/gi, 'Please help me with')
      .replace(/\bcan you\b/gi, 'Please')
      .replace(/\bi want\b/gi, 'I would like')
      .replace(/\bmake it\b/gi, 'make this')
      .replace(/\bfix it\b/gi, 'fix this')
      .replace(/\bdo it\b/gi, 'do this');
    
    return clarified;
  }

  /**
   * Check if input is already clear and doesn't need optimization
   */
  private isAlreadyClear(input: string): boolean {
    const text = input.toLowerCase().trim();
    
    // Check for clear structure
    const hasSpecificRequest = /please|could you|can you|help me|write|create|generate|explain|describe/.test(text);
    const hasGoodGrammar = /^[A-Z].*[.?!]$/.test(input.trim());
    const isNotTooShort = input.trim().length > 15;
    const noAmbiguousPronouns = !/\b(it|this|that|these|those)\b(?!\s+(is|are|was|were))/.test(text);
    
    return hasSpecificRequest && hasGoodGrammar && isNotTooShort && noAmbiguousPronouns;
  }

  /**
   * Detect what type of improvement was made
   */
  private detectImprovementType(original: string, optimized: string): 'clarity' | 'structure' | 'specificity' | 'minimal' {
    const originalLower = original.toLowerCase();
    const optimizedLower = optimized.toLowerCase();
    
    // Check for structural improvements
    if (optimized.includes('1.') || optimized.includes('-') || optimized.includes(':')) {
      return 'structure';
    }
    
    // Check for specificity improvements
    if (optimizedLower.includes('specific') || optimizedLower.includes('please') || 
        optimized.length > original.length * 1.5) {
      return 'specificity';
    }
    
    // Check for clarity improvements
    if (optimized !== original && optimized.length <= original.length * 1.5) {
      return 'clarity';
    }
    
    return 'minimal';
  }

  /**
   * Utility methods
   */
  private hashInput(input: string): string {
    return btoa(input.toLowerCase().trim()).slice(0, 16);
  }

  /**
   * Get simple statistics
   */
  getStats() {
    return {
      cacheSize: this.optimizationCache.size,
      totalProcessed: this.optimizationCache.size
    };
  }

  /**
   * Clear cache to free memory
   */
  clearCache() {
    this.optimizationCache.clear();
  }
}

// Export simplified utility functions
export const createSuperPromptEngine = (portkeyClient: Portkey, useQuantum: boolean = true): SuperPromptEngine => {
  return new SuperPromptEngine(portkeyClient, useQuantum);
};

// Create quantum-enabled engine (recommended)
export const createQuantumSuperPromptEngine = (portkeyClient: Portkey): SuperPromptEngine => {
  return new SuperPromptEngine(portkeyClient, true);
};

// Quick optimization function for most use cases
export const quickClarify = async (input: string, engine: SuperPromptEngine): Promise<string> => {
  const result = await engine.optimizePrompt(input, { 
    preserveContext: true, 
    minimalChanges: true 
  });
  return result.optimizedPrompt;
};