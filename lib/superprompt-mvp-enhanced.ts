/**
 * SuperPrompt MVP - Enhanced Version with Real Calculation Utilization
 * Competitive advantage over Prompt Cowboy with Grammarly-like features
 */

import { Portkey } from 'portkey-ai';

export interface MVPOptimizationResult {
  originalInput: string;
  optimizedPrompt: string;
  
  // Calculation-driven improvements
  quantumScore: number;
  aiScore: number;
  combinedScore: number;
  
  // Grammarly-like features
  grammarIssues: GrammarIssue[];
  clarityIssues: ClarityIssue[];
  styleIssues: StyleIssue[];
  
  // Calculation-based decisions
  enhancementsApplied: Enhancement[];
  calculationLog: CalculationStep[];
  
  // Performance metrics
  processingTime: number;
  improvementReason: string;
  confidenceLevel: 'Low' | 'Medium' | 'High' | 'Quantum-Enhanced';
}

export interface GrammarIssue {
  type: 'spelling' | 'punctuation' | 'capitalization' | 'tense' | 'agreement';
  position: { start: number; end: number };
  original: string;
  suggestion: string;
  confidence: number;
}

export interface ClarityIssue {
  type: 'ambiguous_pronoun' | 'vague_term' | 'unclear_request' | 'missing_context';
  position: { start: number; end: number };
  original: string;
  suggestion: string;
  impact: 'low' | 'medium' | 'high';
}

export interface StyleIssue {
  type: 'tone' | 'formality' | 'specificity' | 'structure';
  position: { start: number; end: number };
  original: string;
  suggestion: string;
  reasoning: string;
}

export interface Enhancement {
  type: 'quantum' | 'grammar' | 'clarity' | 'style' | 'structure';
  description: string;
  calculationBased: boolean;
  scoreImpact: number;
}

export interface CalculationStep {
  step: string;
  calculation: string;
  result: number;
  decision: string;
}

export class SuperPromptMVP {
  private client: Portkey;
  private calculationCache: Map<string, any> = new Map();

  constructor(portkeyClient: Portkey) {
    this.client = portkeyClient;
  }

  /**
   * Main MVP optimization with real calculation utilization
   */
  async optimizePrompt(userInput: string): Promise<MVPOptimizationResult> {
    const startTime = Date.now();
    const calculationLog: CalculationStep[] = [];
    const enhancementsApplied: Enhancement[] = [];

    console.log('🚀 Starting calculation-driven optimization...');

    // Step 1: Calculate initial quantum score
    const initialQuantumScore = this.calculateQuantumScore(userInput);
    calculationLog.push({
      step: 'Initial Quantum Analysis',
      calculation: `φ-ratio: ${(userInput.split(' ').length * 1.618).toFixed(1)}, clarity: ${this.getClarity(userInput)}`,
      result: initialQuantumScore,
      decision: initialQuantumScore < 0.4 ? 'Apply quantum enhancement' : 'Quantum score acceptable'
    });

    // Step 2: Grammarly-like analysis
    const grammarIssues = this.detectGrammarIssues(userInput);
    const clarityIssues = this.detectClarityIssues(userInput);
    const styleIssues = this.detectStyleIssues(userInput);

    console.log(`📝 Found ${grammarIssues.length} grammar, ${clarityIssues.length} clarity, ${styleIssues.length} style issues`);

    // Step 3: Apply calculation-driven improvements
    let optimized = userInput;
    
    // Grammar fixes (always apply - calculation: error_count * impact_weight)
    const grammarImpact = grammarIssues.length * 0.1;
    optimized = this.applyGrammarFixes(optimized, grammarIssues);
    if (grammarIssues.length > 0) {
      enhancementsApplied.push({
        type: 'grammar',
        description: `Fixed ${grammarIssues.length} grammar issues`,
        calculationBased: true,
        scoreImpact: grammarImpact
      });
    }

    // Clarity improvements (apply if clarity score < 0.6)
    const clarityScore = this.calculateClarityScore(optimized);
    calculationLog.push({
      step: 'Clarity Analysis',
      calculation: `ambiguous_terms / total_terms = ${clarityIssues.length} / ${optimized.split(' ').length}`,
      result: clarityScore,
      decision: clarityScore < 0.6 ? 'Apply clarity enhancements' : 'Clarity acceptable'
    });

    if (clarityScore < 0.6) {
      optimized = this.applyClarityFixes(optimized, clarityIssues);
      enhancementsApplied.push({
        type: 'clarity',
        description: `Enhanced clarity (score: ${clarityScore.toFixed(2)} → target: 0.6+)`,
        calculationBased: true,
        scoreImpact: 0.6 - clarityScore
      });
    }

    // Quantum enhancement (apply if quantum score < 0.5 OR length not optimal)
    const optimalLength = userInput.split(' ').length * 1.618;
    const lengthDiff = Math.abs(optimized.split(' ').length - optimalLength);
    
    calculationLog.push({
      step: 'Golden Ratio Length Analysis',
      calculation: `current: ${optimized.split(' ').length}, optimal: ${optimalLength.toFixed(1)}, diff: ${lengthDiff.toFixed(1)}`,
      result: lengthDiff,
      decision: lengthDiff > 5 ? 'Apply golden ratio structuring' : 'Length optimal'
    });

    if (initialQuantumScore < 0.5 || lengthDiff > 5) {
      optimized = this.applyQuantumEnhancement(optimized);
      enhancementsApplied.push({
        type: 'quantum',
        description: `Applied golden ratio optimization (φ = 1.618)`,
        calculationBased: true,
        scoreImpact: 0.5 - initialQuantumScore
      });
    }

    // Step 4: AI enhancement (if available and combined score < 0.7)
    let aiScore = 0;
    const preliminaryScore = (this.calculateQuantumScore(optimized) + clarityScore) / 2;
    
    calculationLog.push({
      step: 'AI Enhancement Decision',
      calculation: `(quantum + clarity) / 2 = ${preliminaryScore.toFixed(2)}`,
      result: preliminaryScore,
      decision: preliminaryScore < 0.7 ? 'Apply AI optimization' : 'Skip AI (sufficient quality)'
    });

    if (preliminaryScore < 0.7) {
      try {
        const aiResult = await this.optimizeWithAI(optimized);
        optimized = aiResult.optimizedPrompt;
        aiScore = aiResult.score;
        
        enhancementsApplied.push({
          type: 'style',
          description: `AI optimization applied (score: ${aiScore.toFixed(2)})`,
          calculationBased: true,
          scoreImpact: aiScore - 0.5
        });
      } catch (error) {
        console.log('⚠️ AI unavailable, using calculation-only optimization');
        aiScore = 0.5; // Fallback score
      }
    } else {
      aiScore = 0.8; // High preliminary score = skip AI
    }

    // Step 5: Final calculations
    const finalQuantumScore = this.calculateQuantumScore(optimized);
    const combinedScore = (finalQuantumScore + aiScore) / 2;
    
    calculationLog.push({
      step: 'Final Score Calculation',
      calculation: `(quantum: ${finalQuantumScore.toFixed(2)} + ai: ${aiScore.toFixed(2)}) / 2`,
      result: combinedScore,
      decision: `Quality level: ${this.getQualityLevel(combinedScore)}`
    });

    const confidenceLevel = this.determineConfidence(combinedScore, enhancementsApplied);
    
    console.log(`✅ Optimization complete: ${(combinedScore * 100).toFixed(1)}% quality (${confidenceLevel})`);

    return {
      originalInput: userInput,
      optimizedPrompt: optimized,
      quantumScore: finalQuantumScore,
      aiScore,
      combinedScore,
      grammarIssues,
      clarityIssues,
      styleIssues,
      enhancementsApplied,
      calculationLog,
      processingTime: Date.now() - startTime,
      improvementReason: this.generateImprovementReason(calculationLog, enhancementsApplied),
      confidenceLevel
    };
  }

  /**
   * Quantum score calculation (Golden Ratio + semantic analysis)
   */
  private calculateQuantumScore(prompt: string): number {
    const words = prompt.toLowerCase().split(/\s+/);
    
    // Golden ratio length optimization
    const optimalLength = words.length * 1.618;
    const lengthScore = Math.exp(-Math.abs(words.length - optimalLength) / 10) * 0.3;
    
    // Semantic quality
    const clarityWords = ['please', 'specific', 'detailed', 'clear', 'exactly', 'step-by-step'];
    const semanticScore = clarityWords.filter(word => prompt.toLowerCase().includes(word)).length * 0.08;
    
    // Structure quality
    const structureScore = (prompt.includes(':') || prompt.includes('-') || /\d\./.test(prompt)) ? 0.15 : 0;
    
    // Professional tone
    const professionalScore = (prompt.includes('Please') || prompt.includes('Could you')) ? 0.1 : 0;
    
    return Math.min(1.0, 0.3 + lengthScore + semanticScore + structureScore + professionalScore);
  }

  /**
   * Grammarly-like grammar detection
   */
  private detectGrammarIssues(text: string): GrammarIssue[] {
    const issues: GrammarIssue[] = [];
    
    // Capitalization check
    if (text.length > 0 && text[0] !== text[0].toUpperCase()) {
      issues.push({
        type: 'capitalization',
        position: { start: 0, end: 1 },
        original: text[0],
        suggestion: text[0].toUpperCase(),
        confidence: 0.9
      });
    }
    
    // Missing punctuation
    if (!text.trim().match(/[.!?]$/)) {
      const needsQuestion = text.toLowerCase().includes('how') || text.toLowerCase().includes('what') || 
                           text.toLowerCase().includes('why') || text.toLowerCase().includes('when');
      issues.push({
        type: 'punctuation',
        position: { start: text.length, end: text.length },
        original: '',
        suggestion: needsQuestion ? '?' : '.',
        confidence: 0.8
      });
    }
    
    // Basic spelling/grammar patterns
    const corrections = {
      'recieve': 'receive',
      'seperate': 'separate',
      'definately': 'definitely',
      'occured': 'occurred',
      'begining': 'beginning'
    };
    
    for (const [wrong, correct] of Object.entries(corrections)) {
      const regex = new RegExp(`\\b${wrong}\\b`, 'gi');
      const match = text.match(regex);
      if (match) {
        const index = text.toLowerCase().indexOf(wrong);
        issues.push({
          type: 'spelling',
          position: { start: index, end: index + wrong.length },
          original: wrong,
          suggestion: correct,
          confidence: 0.95
        });
      }
    }
    
    return issues;
  }

  /**
   * Clarity issue detection
   */
  private detectClarityIssues(text: string): ClarityIssue[] {
    const issues: ClarityIssue[] = [];
    
    // Ambiguous pronouns
    const ambiguousPronouns = ['it', 'this', 'that', 'these', 'those'];
    for (const pronoun of ambiguousPronouns) {
      const regex = new RegExp(`\\b${pronoun}\\b`, 'gi');
      const matches = Array.from(text.matchAll(regex));
      for (const match of matches) {
        if (match.index !== undefined) {
          issues.push({
            type: 'ambiguous_pronoun',
            position: { start: match.index, end: match.index + pronoun.length },
            original: pronoun,
            suggestion: pronoun === 'it' ? 'the solution' : 'the specific item',
            impact: 'medium'
          });
        }
      }
    }
    
    // Vague terms
    const vagueTerms = ['good', 'nice', 'some', 'stuff', 'things', 'everything'];
    for (const term of vagueTerms) {
      const regex = new RegExp(`\\b${term}\\b`, 'gi');
      const match = text.match(regex);
      if (match) {
        const index = text.toLowerCase().indexOf(term);
        const suggestions = {
          'good': 'high-quality',
          'nice': 'well-designed',
          'some': 'specific',
          'stuff': 'information',
          'things': 'items',
          'everything': 'all components'
        };
        
        issues.push({
          type: 'vague_term',
          position: { start: index, end: index + term.length },
          original: term,
          suggestion: suggestions[term] || 'more specific term',
          impact: 'high'
        });
      }
    }
    
    return issues;
  }

  /**
   * Style issue detection
   */
  private detectStyleIssues(text: string): StyleIssue[] {
    const issues: StyleIssue[] = [];
    
    // Politeness check
    if (!text.toLowerCase().includes('please') && !text.toLowerCase().includes('could you')) {
      if (text.toLowerCase().startsWith('write') || text.toLowerCase().startsWith('create') ||
          text.toLowerCase().startsWith('make') || text.toLowerCase().startsWith('generate')) {
        issues.push({
          type: 'tone',
          position: { start: 0, end: 0 },
          original: '',
          suggestion: 'Please ',
          reasoning: 'Adding politeness improves AI response quality'
        });
      }
    }
    
    // Specificity check
    if (text.length < 20) {
      issues.push({
        type: 'specificity',
        position: { start: text.length, end: text.length },
        original: '',
        suggestion: ' Please provide detailed, step-by-step guidance.',
        reasoning: 'Short prompts often lack specificity'
      });
    }
    
    return issues;
  }

  /**
   * Apply grammar fixes
   */
  private applyGrammarFixes(text: string, issues: GrammarIssue[]): string {
    let fixed = text;
    
    // Sort by position (reverse order to maintain indices)
    const sortedIssues = issues.sort((a, b) => b.position.start - a.position.start);
    
    for (const issue of sortedIssues) {
      if (issue.confidence > 0.7) {
        if (issue.type === 'capitalization' && issue.position.start === 0) {
          fixed = issue.suggestion + fixed.slice(1);
        } else if (issue.type === 'punctuation' && issue.position.start === text.length) {
          fixed = fixed + issue.suggestion;
        } else {
          fixed = fixed.slice(0, issue.position.start) + issue.suggestion + fixed.slice(issue.position.end);
        }
      }
    }
    
    return fixed;
  }

  /**
   * Apply clarity fixes
   */
  private applyClarityFixes(text: string, issues: ClarityIssue[]): string {
    let fixed = text;
    
    // Replace vague terms with specific ones
    for (const issue of issues) {
      if (issue.impact === 'high' || issue.impact === 'medium') {
        const regex = new RegExp(`\\b${issue.original}\\b`, 'gi');
        fixed = fixed.replace(regex, issue.suggestion);
      }
    }
    
    return fixed;
  }

  /**
   * Apply quantum enhancement using golden ratio
   */
  private applyQuantumEnhancement(text: string): string {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim());
    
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
    if (!text.trim().match(/[.!?]$/)) {
      text += '.';
    }
    
    return text;
  }

  /**
   * AI optimization (fallback when calculations insufficient)
   */
  private async optimizeWithAI(text: string): Promise<{ optimizedPrompt: string; score: number }> {
    const optimizationPrompt = `You are an expert prompt optimizer. Enhance this prompt to be clearer, more specific, and more effective:

OPTIMIZATION PRINCIPLES:
1. Maintain original intent
2. Add clarity where ambiguous  
3. Make requests explicit
4. Use professional language
5. Add specific details
6. Structure logically
7. How to write this prompt in a better way

INPUT: "${text}"

Return ONLY the optimized prompt.`;

    const response = await this.client.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: optimizationPrompt }],
      temperature: 0.3,
      max_tokens: Math.min(text.length * 3, 1000),
    });

    const optimized = response.choices[0]?.message?.content?.trim() || text;
    const score = this.calculateAIScore(text, optimized);
    
    return { optimizedPrompt: optimized, score };
  }

  private calculateAIScore(original: string, optimized: string): number {
    let score = 0.5;
    
    const lengthRatio = optimized.length / original.length;
    if (lengthRatio >= 1.2 && lengthRatio <= 3.0) score += 0.2;
    
    const improvements = ['specific', 'detailed', 'clear', 'please', 'step-by-step'];
    const added = improvements.filter(word => 
      optimized.toLowerCase().includes(word) && !original.toLowerCase().includes(word)
    ).length;
    score += added * 0.1;
    
    return Math.min(1.0, score);
  }

  private calculateClarityScore(text: string): number {
    const words = text.split(/\s+/);
    const clarityWords = ['please', 'specific', 'detailed', 'clear', 'exactly'];
    const clarityCount = clarityWords.filter(word => text.toLowerCase().includes(word)).length;
    
    const vagueWords = ['it', 'this', 'that', 'good', 'nice', 'some', 'stuff'];
    const vagueCount = vagueWords.filter(word => text.toLowerCase().includes(word)).length;
    
    return Math.max(0, Math.min(1, (clarityCount * 0.2) - (vagueCount * 0.1) + 0.3));
  }

  private getClarity(text: string): number {
    return this.calculateClarityScore(text);
  }

  private getQualityLevel(score: number): string {
    if (score >= 0.9) return 'Quantum-AI Supremacy';
    if (score >= 0.8) return 'Mathematical Excellence';
    if (score >= 0.7) return 'Advanced Optimization';
    if (score >= 0.6) return 'Enhanced Performance';
    return 'Standard Improvement';
  }

  private determineConfidence(score: number, enhancements: Enhancement[]): 'Low' | 'Medium' | 'High' | 'Quantum-Enhanced' {
    const hasQuantum = enhancements.some(e => e.type === 'quantum');
    
    if (hasQuantum && score >= 0.8) return 'Quantum-Enhanced';
    if (score >= 0.8) return 'High';
    if (score >= 0.6) return 'Medium';
    return 'Low';
  }

  private generateImprovementReason(calculationLog: CalculationStep[], enhancements: Enhancement[]): string {
    const reasons = [];
    
    if (enhancements.some(e => e.type === 'quantum')) {
      reasons.push('Applied golden ratio optimization (φ = 1.618)');
    }
    
    if (enhancements.some(e => e.type === 'grammar')) {
      reasons.push('Fixed grammar and punctuation issues');
    }
    
    if (enhancements.some(e => e.type === 'clarity')) {
      reasons.push('Enhanced clarity by replacing vague terms');
    }
    
    const aiEnhancement = enhancements.find(e => e.type === 'style');
    if (aiEnhancement) {
      reasons.push('Applied AI-powered professional language enhancement');
    }
    
    return reasons.length > 0 ? reasons.join('; ') : 'Applied calculation-based optimizations';
  }
}

// Factory function
export const createSuperPromptMVP = (portkeyClient: Portkey): SuperPromptMVP => {
  return new SuperPromptMVP(portkeyClient);
}; 