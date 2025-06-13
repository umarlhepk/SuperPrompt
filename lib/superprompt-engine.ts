/**
 * SuperPrompt Engine - Simple Template
 */

import { Portkey } from 'portkey-ai';

export interface OptimizationResult {
  originalInput: string;
  optimizedPrompt: string;
  improvementType: 'simple';
  processingTime: number;
}

export class SuperPromptEngine {
  private client: Portkey;
  
  constructor(portkeyClient: Portkey) {
    this.client = portkeyClient;
  }

  async optimizePrompt(userInput: string): Promise<OptimizationResult> {
    const startTime = Date.now();
    
    // Create the prompt template with user input
    const promptTemplate = `Refine this prompt for clarity and effectiveness. Fix any grammar, spelling, and punctuation errors. Return ONLY the improved prompt without any commentary, explanations, or meta-text:

${userInput}`;

    try {
      // Send to AI for processing  
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: promptTemplate
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      });

      const aiResponse = response.choices[0]?.message?.content || userInput;
      
      return {
        originalInput: userInput,
        optimizedPrompt: typeof aiResponse === 'string' ? aiResponse : userInput,
        improvementType: 'simple',
        processingTime: Date.now() - startTime
      };
    } catch (error) {
      console.error('AI processing failed, returning original input:', error);
      
      // Fallback: return original input if AI fails
      return {
        originalInput: userInput,
        optimizedPrompt: userInput,
        improvementType: 'simple',
        processingTime: Date.now() - startTime
      };
    }
  }

  getStats() {
    return {
      systemType: 'Simple Template Engine'
    };
  }
}

export const createSuperPromptEngine = (portkeyClient: Portkey): SuperPromptEngine => {
  return new SuperPromptEngine(portkeyClient);
};

export const quickClarify = async (input: string, engine: SuperPromptEngine): Promise<string> => {
  const result = await engine.optimizePrompt(input);
  return result.optimizedPrompt;
};

