// Revolutionary Quantum-Hybrid SuperPrompt Engine
// Combines Portkey AI's power with quantum mathematical scoring

import { Portkey } from 'portkey-ai';
import { QuantumSemanticEngine, createQuantumSemanticEngine } from './quantum-semantic-engine.js';

export interface HybridOptimizationResult {
  success: boolean;
  originalPrompt: string;
  optimizedPrompt: string;
  improvementType: 'clarity' | 'structure' | 'specificity' | 'quantum-enhanced';
  processingTime: number;
  quantumScore: number;
  aiScore: number;
  supremacyLevel: string;
  quantumMetrics?: any;
  enhancementDetails: {
    addedClarity: boolean;
    improvedStructure: boolean;
    addedSpecificity: boolean;
    quantumEnhancement: boolean;
  };
}

export interface HybridOptions {
  useQuantumScoring: boolean;
  useAiOptimization: boolean;
  mathematicalPrecision: 'low' | 'medium' | 'high' | 'maximum';
  preserveContext: boolean;
  minimalChanges: boolean;
}

export class QuantumHybridEngine {
  private portkeyClient: Portkey;
  private quantumEngine: QuantumSemanticEngine;
  private optimizationCache = new Map<string, HybridOptimizationResult>();

  constructor(portkeyClient: Portkey) {
    this.portkeyClient = portkeyClient;
    this.quantumEngine = createQuantumSemanticEngine();
  }

  /**
   * Revolutionary hybrid optimization: AI + Quantum Math
   */
  async optimizePrompt(
    userInput: string,
    options: Partial<HybridOptions> = {}
  ): Promise<HybridOptimizationResult> {
    const startTime = performance.now();
    
    const opts = {
      useQuantumScoring: true,
      useAiOptimization: true,
      mathematicalPrecision: 'high' as const,
      preserveContext: true,
      minimalChanges: false,
      ...options
    };

    // Check cache
    const cacheKey = this.hashInput(userInput + JSON.stringify(opts));
    if (this.optimizationCache.has(cacheKey)) {
      return this.optimizationCache.get(cacheKey)!;
    }

    try {
      let optimizedPrompt = userInput;
      let aiScore = 0;
      let quantumScore = 0;
      let quantumMetrics: any = {};
      
      const enhancementDetails = {
        addedClarity: false,
        improvedStructure: false,
        addedSpecificity: false,
        quantumEnhancement: false
      };

      // Step 1: Try AI-powered optimization using Portkey (with fallback)
      if (opts.useAiOptimization) {
        try {
          console.log('🤖 Using Portkey AI for optimization...');
          const aiResult = await this.optimizeWithAI(userInput, opts);
          optimizedPrompt = aiResult.optimizedPrompt;
          aiScore = aiResult.score;
          
          // Detect enhancements
          enhancementDetails.addedClarity = this.hasAddedClarity(userInput, optimizedPrompt);
          enhancementDetails.improvedStructure = this.hasImprovedStructure(userInput, optimizedPrompt);
          enhancementDetails.addedSpecificity = this.hasAddedSpecificity(userInput, optimizedPrompt);
        } catch (aiError) {
          console.log('⚠️  Portkey unavailable, using enhanced quantum optimization...');
          // Fallback to enhanced local optimization
          const localResult = this.optimizeWithEnhancedLocal(userInput);
          optimizedPrompt = localResult.optimizedPrompt;
          aiScore = localResult.score;
          
          enhancementDetails.addedClarity = localResult.addedClarity;
          enhancementDetails.improvedStructure = localResult.improvedStructure;
          enhancementDetails.addedSpecificity = localResult.addedSpecificity;
        }
      }

      // Step 2: Quantum mathematical scoring and enhancement
      if (opts.useQuantumScoring) {
        console.log('🔬 Applying quantum mathematical analysis...');
        const quantumResult = await this.quantumEngine.optimizeWithTensors(optimizedPrompt);
        quantumMetrics = quantumResult;
        
        // Calculate proper quantum score
        quantumScore = this.calculateQuantumSupremacyScore(quantumResult, opts);
        
        // Apply quantum enhancement if score suggests improvements
        if (quantumScore > 0.4 || optimizedPrompt === userInput) {
          const enhanced = this.applyQuantumEnhancement(optimizedPrompt, quantumResult);
          if (enhanced !== optimizedPrompt) {
            optimizedPrompt = enhanced;
            enhancementDetails.quantumEnhancement = true;
          }
        }
      }

      // Step 3: Determine supremacy level
      const combinedScore = (aiScore + quantumScore) / 2;
      const supremacyLevel = this.determineSupremacyLevel(combinedScore);
      const improvementType = this.detectImprovementType(enhancementDetails);

      const result: HybridOptimizationResult = {
        success: true,
        originalPrompt: userInput,
        optimizedPrompt,
        improvementType,
        processingTime: performance.now() - startTime,
        quantumScore,
        aiScore,
        supremacyLevel,
        quantumMetrics,
        enhancementDetails
      };

      // Cache result
      this.optimizationCache.set(cacheKey, result);
      return result;

    } catch (error) {
      console.error('❌ Hybrid optimization failed:', error);
      
      return {
        success: false,
        originalPrompt: userInput,
        optimizedPrompt: userInput,
        improvementType: 'clarity',
        processingTime: performance.now() - startTime,
        quantumScore: 0,
        aiScore: 0,
        supremacyLevel: 'Fallback',
        enhancementDetails: {
          addedClarity: false,
          improvedStructure: false,
          addedSpecificity: false,
          quantumEnhancement: false
        }
      };
    }
  }

  /**
   * AI-powered optimization using Portkey
   */
  private async optimizeWithAI(
    userInput: string, 
    options: Partial<HybridOptions>
  ): Promise<{ optimizedPrompt: string; score: number }> {
    
    const optimizationPrompt = `You are a world-class prompt optimization expert. Your task is to refine the user's input to be clearer, more specific, and more effective for AI processing.

OPTIMIZATION PRINCIPLES:
1. Maintain the original intent and context
2. Add clarity where ambiguous
3. Make implicit requests explicit
4. Use direct, actionable language
5. Add specific details that improve results
6. Structure complex requests logically

USER INPUT: "${userInput}"

TASK: Transform this into an optimized prompt that will get better AI responses. Make it:
- Clear and unambiguous
- Specific and actionable  
- Well-structured
- Professional but natural

Return ONLY the optimized prompt, nothing else.`;

    const response = await this.portkeyClient.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: optimizationPrompt }],
      temperature: 0.3,
      max_tokens: Math.min(userInput.length * 3, 1000),
    });

    const content = response.choices[0]?.message?.content;
    const optimizedPrompt = (typeof content === 'string' ? content.trim() : userInput) || userInput;
    
    // Calculate AI score based on improvement quality
    const score = this.calculateAIScore(userInput, optimizedPrompt);
    
    return { optimizedPrompt, score };
  }

  /**
   * Calculate AI optimization score
   */
  private calculateAIScore(original: string, optimized: string): number {
    let score = 0.5; // Base score
    
    // Length improvement (not too long, not too short)
    const lengthRatio = optimized.length / original.length;
    if (lengthRatio >= 1.2 && lengthRatio <= 3.0) {
      score += 0.2;
    }
    
    // Added specificity
    const specificWords = ['specific', 'detailed', 'comprehensive', 'clear', 'please', 'exactly'];
    const addedSpecific = specificWords.some(word => 
      optimized.toLowerCase().includes(word) && !original.toLowerCase().includes(word)
    );
    if (addedSpecific) score += 0.15;
    
    // Improved structure
    if (optimized.includes(':') || optimized.includes('-') || optimized.includes('1.')) {
      score += 0.1;
    }
    
    // Professional language
    if (optimized.includes('Please') || optimized.includes('Could you')) {
      score += 0.05;
    }
    
    // Completeness check
    if (optimized.endsWith('.') || optimized.endsWith('?') || optimized.endsWith('!')) {
      score += 0.05;
    }
    
    return Math.min(1.0, score);
  }

  /**
   * Calculate quantum supremacy score (fixed version)
   */
  private calculateQuantumSupremacyScore(quantumResult: any, options: Partial<HybridOptions>): number {
    try {
      // Tensor score (normalized to 0-1)
      const tensorScore = Math.abs(quantumResult.tensorScore || 0) > 1 
        ? Math.tanh(Math.abs(quantumResult.tensorScore)) 
        : Math.abs(quantumResult.tensorScore || 0);
      
      // Entropy score (fixed calculation)
      const entropy = quantumResult.entropyMetrics || {};
      const entropyScore = entropy.mutualInformation > 0 
        ? Math.tanh(entropy.mutualInformation / 5) 
        : 0.3; // Default positive value
      
      // Graph connectivity score
      const graph = quantumResult.graphComplexity || {};
      const graphScore = Math.min(1, Math.max(0, graph.connectivity || 0.5));
      
      // Fractal dimension score (normalized)
      const fractalScore = quantumResult.fractalDimension 
        ? Math.exp(-Math.abs(quantumResult.fractalDimension - 1.618) / 2) 
        : 0.4;
      
      // Quantum coherence (fixed - ensure positive)
      const coherenceScore = quantumResult.quantumCoherence 
        ? Math.abs(Math.tanh(quantumResult.quantumCoherence / 2))
        : 0.5;
      
      // Weighted combination
      const weights = { tensor: 0.3, entropy: 0.2, graph: 0.2, fractal: 0.15, coherence: 0.15 };
      
      const finalScore = 
        tensorScore * weights.tensor +
        entropyScore * weights.entropy +
        graphScore * weights.graph +
        fractalScore * weights.fractal +
        coherenceScore * weights.coherence;
      
      // Apply precision multiplier
      const multiplier = options.mathematicalPrecision === 'maximum' ? 1.2 : 1.0;
      
      return Math.min(1.0, Math.max(0.0, finalScore * multiplier));
      
    } catch (error) {
      console.warn('Quantum scoring error:', error);
      return 0.5; // Fallback score
    }
  }

  /**
   * Apply quantum mathematical enhancement
   */
  private applyQuantumEnhancement(prompt: string, quantumResult: any): string {
    try {
      // Apply golden ratio spacing
      const sentences = prompt.split(/[.!?]+/).filter(s => s.trim());
      if (sentences.length > 1) {
        const phi = 1.618;
        const splitPoint = Math.floor(sentences.length / phi);
        
        if (splitPoint > 0 && splitPoint < sentences.length) {
          const firstPart = sentences.slice(0, splitPoint).join('. ').trim();
          const secondPart = sentences.slice(splitPoint).join('. ').trim();
          return `${firstPart}. ${secondPart}.`;
        }
      }
      
      // Ensure proper ending
      if (!prompt.endsWith('.') && !prompt.endsWith('?') && !prompt.endsWith('!')) {
        return prompt + '.';
      }
      
      return prompt;
    } catch (error) {
      return prompt;
    }
  }

  // Helper methods for enhancement detection
  private hasAddedClarity(original: string, optimized: string): boolean {
    const clarityWords = ['clear', 'specific', 'detailed', 'exactly', 'precisely'];
    return clarityWords.some(word => 
      optimized.toLowerCase().includes(word) && !original.toLowerCase().includes(word)
    );
  }

  private hasImprovedStructure(original: string, optimized: string): boolean {
    const structureMarkers = [':', '-', '1.', '2.', '•'];
    return structureMarkers.some(marker => 
      optimized.includes(marker) && !original.includes(marker)
    );
  }

  private hasAddedSpecificity(original: string, optimized: string): boolean {
    return optimized.length > original.length * 1.3 && 
           optimized.split(' ').length > original.split(' ').length * 1.2;
  }

  private determineSupremacyLevel(score: number): string {
    if (score >= 0.9) return 'Quantum-AI Supremacy';
    if (score >= 0.8) return 'Mathematical Excellence';
    if (score >= 0.7) return 'Advanced Optimization';
    if (score >= 0.6) return 'Enhanced Performance';
    if (score >= 0.5) return 'Standard Improvement';
    return 'Basic Enhancement';
  }

  private detectImprovementType(enhancements: any): 'clarity' | 'structure' | 'specificity' | 'quantum-enhanced' {
    if (enhancements.quantumEnhancement) return 'quantum-enhanced';
    if (enhancements.improvedStructure) return 'structure';
    if (enhancements.addedSpecificity) return 'specificity';
    return 'clarity';
  }

  private hashInput(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString();
  }

  /**
   * Get comprehensive analysis
   */
  getAnalysis() {
    return {
      cacheSize: this.optimizationCache.size,
      quantumEngine: this.quantumEngine.getAnalysis(),
      systemType: 'Quantum-AI Hybrid SuperPrompt Engine',
      capabilities: [
        'GPT-4 powered prompt optimization',
        '512-Dimensional quantum semantic analysis',
        'Mathematical supremacy scoring',
        'Golden ratio cognitive enhancement',
        'Multi-dimensional performance metrics'
      ],
      revolutionaryAdvantage: 'First system to combine AI optimization with quantum mathematics'
    };
  }

  /**
   * Enhanced local optimization when Portkey is unavailable
   */
  private optimizeWithEnhancedLocal(userInput: string): {
    optimizedPrompt: string;
    score: number;
    addedClarity: boolean;
    improvedStructure: boolean;
    addedSpecificity: boolean;
  } {
    let optimized = userInput.trim();
    let score = 0.3; // Base score for local optimization
    let addedClarity = false;
    let improvedStructure = false;
    let addedSpecificity = false;

    // 1. Fix basic grammar and structure
    if (!optimized.endsWith('.') && !optimized.endsWith('?') && !optimized.endsWith('!')) {
      if (optimized.toLowerCase().includes('how') || optimized.toLowerCase().includes('what') || 
          optimized.toLowerCase().includes('why') || optimized.toLowerCase().includes('when') ||
          optimized.toLowerCase().includes('where') || optimized.toLowerCase().includes('explain')) {
        optimized += '?';
      } else {
        optimized += '.';
      }
      score += 0.1;
    }

    // 2. Capitalize first letter
    if (optimized.length > 0) {
      optimized = optimized.charAt(0).toUpperCase() + optimized.slice(1);
      score += 0.05;
    }

    // 3. Enhance common prompts with specificity
    const enhancements = {
      'write me code': 'Please write clean, well-documented code with proper error handling and comments.',
      'write code': 'Please create a functional code solution with clear structure and documentation.',
      'help with bug': 'Please provide a step-by-step solution to diagnose and fix this specific issue.',
      'fix bug': 'Please help me identify and resolve this technical problem systematically.',
      'help me': 'Please provide detailed assistance with this specific request.',
      'create strategy': 'Please develop a comprehensive strategic plan with clear objectives and actionable steps.',
      'explain ai': 'Please provide a clear, detailed explanation of artificial intelligence concepts.',
      'explain': 'Please provide a thorough explanation with examples and context.'
    };

    const lowerInput = userInput.toLowerCase().trim();
    for (const [pattern, enhancement] of Object.entries(enhancements)) {
      if (lowerInput === pattern || lowerInput.startsWith(pattern)) {
        optimized = enhancement;
        score += 0.4;
        addedClarity = true;
        addedSpecificity = true;
        break;
      }
    }

    // 4. Add politeness and clarity modifiers
    if (!optimized.toLowerCase().includes('please') && !optimized.toLowerCase().includes('could you')) {
      if (optimized.toLowerCase().startsWith('write') || 
          optimized.toLowerCase().startsWith('create') ||
          optimized.toLowerCase().startsWith('make') ||
          optimized.toLowerCase().startsWith('generate')) {
        optimized = 'Please ' + optimized.charAt(0).toLowerCase() + optimized.slice(1);
        addedClarity = true;
        score += 0.1;
      }
    }

    // 5. Replace ambiguous terms
    const clarifications = {
      'it': 'this',
      'that thing': 'the specific item',
      'this thing': 'this specific item',
      'good': 'high-quality',
      'nice': 'well-designed',
      'some': 'specific',
      'stuff': 'information'
    };

    for (const [ambiguous, clear] of Object.entries(clarifications)) {
      if (optimized.toLowerCase().includes(ambiguous)) {
        optimized = optimized.replace(new RegExp(`\\b${ambiguous}\\b`, 'gi'), clear);
        addedClarity = true;
        score += 0.05;
      }
    }

    return {
      optimizedPrompt: optimized,
      score: Math.min(0.9, score), // Cap at 90% for local optimization
      addedClarity,
      improvedStructure,
      addedSpecificity
    };
  }
}

// Factory functions
export const createQuantumHybridEngine = (portkeyClient: Portkey): QuantumHybridEngine => {
  return new QuantumHybridEngine(portkeyClient);
};

// Quick optimization function
export const hybridOptimize = async (
  prompt: string, 
  portkeyClient: Portkey,
  options: Partial<HybridOptions> = {}
): Promise<string> => {
  const engine = new QuantumHybridEngine(portkeyClient);
  const result = await engine.optimizePrompt(prompt, options);
  return result.success ? result.optimizedPrompt : prompt;
}; 