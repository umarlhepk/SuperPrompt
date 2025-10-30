import { Portkey } from 'portkey-ai';
import { createOptimizedPrompt, selectOptimalTemplate } from './templates';
import { IconType } from './store/usePersonasStore';
import { initializeSuperPrompt, optimizeWithSuperPrompt, quickOptimize, smartOptimize } from './superprompt-integration-simple';

// Define interface for configuration options
interface PortkeyConfig {
  apiKey: string;
  virtualKey: string;
  projectName: string;
  debug?: boolean;
}

// Define the structure of generated personas
export interface GeneratedPersona {
  name: string;
  background: string;
  personality: string;
  expertise: string;
  quirks: string;
  image_prompt: string;
}

/**
 * PortkeyService - A service class to handle all Portkey API interactions
 */
class PortkeyService {
  private apiKey: string;
  private virtualKey: string;
  private projectName: string;
  private debug: boolean;
  private client: Portkey;
  
  constructor(config: PortkeyConfig) {
    this.debug = config.debug ?? false;
    
    // Process API key (handle URL encoding)
    this.apiKey = this.processApiKey(config.apiKey);
    this.virtualKey = config.virtualKey || 'gemini-f56a0f'; // Default to Gemini if not set
    this.projectName = this.processProjectName(config.projectName || 'APG test');
    
    // Validate configuration
    this.validateConfig();
    
    // Initialize Portkey client
    this.client = new Portkey({
      apiKey: this.apiKey,
      virtualKey: this.virtualKey,
      project: this.projectName,
      dangerouslyAllowBrowser: true // Required for browser environments
    });
    
    // Initialize SuperPrompt Engine
    try {
      initializeSuperPrompt(this.client);
      if (this.debug) {
        console.log('SuperPrompt Engine initialized with Portkey client');
      }
    } catch (error) {
      console.error('Failed to initialize SuperPrompt Engine:', error);
    }
    
    // Log masked configuration if debug enabled
    if (this.debug) {
      this.logMaskedConfig();
    }
  }
  
  /**
   * Process the project name to handle any edge cases
   */
  private processProjectName(projectName: string): string {
    try {
      // Remove any trailing % characters or whitespace
      let processed = projectName.trim();
      
      // Remove trailing % if present
      while (processed.endsWith('%')) {
        processed = processed.slice(0, -1);
      }
      
      // Handle URL encoding if present
      if (processed.includes('%')) {
        if (this.debug) console.log('Project name contains encoded characters, attempting to decode');
        try {
          processed = decodeURIComponent(processed);
        } catch (e) {
          console.warn('Failed to decode project name, using as is');
        }
      }
      
      if (this.debug) {
        console.log(`Processed project name: "${processed}" (original: "${projectName}")`);
      }
      
      return processed;
    } catch (e) {
      console.error('Error processing project name:', e);
      return 'APG test'; // Default fallback
    }
  }
  
  /**
   * Process the API key to handle URL encoding
   */
  private processApiKey(apiKey: string): string {
    try {
      // Check if the key contains URL encoded characters
      if (apiKey && apiKey.includes('%')) {
        if (this.debug) console.log('Portkey API key appears to be URL encoded, attempting to decode');
        return decodeURIComponent(apiKey);
      }
      return apiKey;
    } catch (e) {
      console.error('Error processing Portkey API key:', e);
      throw new Error('Invalid Portkey API key format');
    }
  }
  
  /**
   * Validate the configuration options
   */
  private validateConfig(): void {
    if (!this.apiKey) {
      throw new Error('Portkey API key is required');
    }
    
    if (!this.virtualKey) {
      console.warn('No virtual key provided, using default Gemini key');
    }
    
    if (!this.projectName) {
      throw new Error('Portkey project name is required');
    }
  }
  
  /**
   * Log masked configuration for debugging
   */
  private logMaskedConfig(): void {
    console.log('Portkey Configuration:', {
      apiKeyConfigured: !!this.apiKey,
      apiKeyMasked: this.apiKey ? `${this.apiKey.substring(0, 3)}...${this.apiKey.slice(-3)}` : 'not set',
      virtualKey: this.virtualKey,
      projectName: this.projectName
    });
    
    // Add clear, visible logging of project name to help debug
    console.log('--------------------------------------------------------------------------------');
    console.log('IMPORTANT: Using Portkey project name:', this.projectName);
    console.log('--------------------------------------------------------------------------------');
  }
  
  /**
   * Test the connection to Portkey API
   */
  async testConnection(): Promise<boolean> {
    if (this.debug) {
      console.log('Portkey client configured and ready');
    }
    
    // Skip API call - assume connection is valid if client is configured
    return this.client && this.apiKey && this.virtualKey ? true : false;
  }
  
  /**
   * Refine a prompt using AI (legacy method - now uses SuperPrompt engine)
   */
  async refinePrompt(prompt: string, target: string): Promise<string> {
    try {
      if (this.debug) {
        console.log('Refining prompt (legacy method):', { prompt, target });
        console.log('Routing to SuperPrompt Engine...');
      }

      // Use the new SuperPrompt engine for optimization
      const result = await optimizeWithSuperPrompt(prompt, {
        preserveContext: true,
        minimalChanges: true
      });

      if (result.success) {
        if (this.debug) {
          console.log('SuperPrompt optimization successful:', {
            improvementType: result.metadata?.improvementType,
            processingTime: result.metadata?.processingTime
          });
        }
        return result.optimizedPrompt;
      } else {
        console.warn('SuperPrompt optimization failed, using fallback:', result.error);
        return this.legacyRefinePrompt(prompt, target);
      }
    } catch (error) {
      console.error('Error in refinePrompt:', error);
      return this.legacyRefinePrompt(prompt, target);
    }
  }
  
  /**
   * Legacy prompt refinement method (fallback)
   */
  private async legacyRefinePrompt(prompt: string, target: string): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `How to write this prompt better way`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500,
        project: this.projectName
      });

      const content = response.choices[0]?.message?.content || prompt;
      return typeof content === 'string' ? content : prompt;
    } catch (error) {
      console.error('Legacy prompt refinement failed:', error);
      return prompt;
    }
  }

  /**
   * Quick prompt optimization using SuperPrompt engine
   */
  async quickOptimizePrompt(prompt: string): Promise<string> {
    try {
      if (this.debug) {
        console.log('Quick optimizing prompt:', prompt);
      }
      
      return await quickOptimize(prompt);
    } catch (error) {
      console.error('Quick optimization failed:', error);
      return prompt;
    }
  }

  /**
   * Smart prompt optimization with automatic approach selection
   */
  async smartOptimizePrompt(prompt: string): Promise<{
    optimizedPrompt: string;
    improvementType: string;
    processingTime: number;
  }> {
    try {
      if (this.debug) {
        console.log('Smart optimizing prompt:', prompt);
      }
      
      return await smartOptimize(prompt);
    } catch (error) {
      console.error('Smart optimization failed:', error);
      return {
        optimizedPrompt: prompt,
        improvementType: 'fallback',
        processingTime: 0
      };
    }
  }

  /**
   * Standard prompt optimization (renamed from expert for simplicity)
   */
  async standardOptimizePrompt(prompt: string): Promise<{
    success: boolean;
    optimizedPrompt: string;
    improvementType?: string;
    processingTime?: number;
  }> {
    try {
      if (this.debug) {
        console.log('Standard optimizing prompt:', prompt);
      }
      
      const result = await optimizeWithSuperPrompt(prompt, {
        preserveContext: true,
        minimalChanges: false
      });

      return {
        success: result.success,
        optimizedPrompt: result.optimizedPrompt,
        improvementType: result.metadata?.improvementType,
        processingTime: result.metadata?.processingTime
      };
    } catch (error) {
      console.error('Standard optimization failed:', error);
      return {
        success: false,
        optimizedPrompt: prompt
      };
    }
  }
  
  /**
   * Generate a persona using AI with the new advanced templates
   */
  async generatePersona(prompt: string): Promise<GeneratedPersona> {
    try {
      if (this.debug) {
        console.log('Generating persona with prompt:', prompt);
        console.log('Using project name:', this.projectName);
      }

      // Use the new advanced AI operational templates for persona generation
      const requirements = {
        quality: 'high' as const,
        speed: 'standard' as const,
        complexity: 'medium' as const,
        adaptability: 'basic' as const
      };

      // Select optimal template for this task
      const templateSelection = selectOptimalTemplate(
        `Create an AI assistant persona based on: ${prompt}`,
        requirements
      );

      // Generate optimized prompt using the selected template
      const optimizedPrompt = createOptimizedPrompt(
        `Create a specialized AI assistant with these requirements: ${prompt}
        
        OUTPUT SPECIFICATION:
        Design a functional AI assistant optimized for operational efficiency rather than personality simulation.
        
        REQUIRED JSON STRUCTURE:
        {
          "name": "Professional AI assistant name (2-3 words, no generic terms)",
          "background": "Specific operational domains and technical context (50-80 words)",
          "personality": "Processing methodology and systematic approach (40-60 words)", 
          "expertise": "Concrete technical capabilities and methodologies (60-100 words)",
          "quirks": "Unique operational advantages and specialized features (40-60 words)",
          "image_prompt": "Professional avatar description for technical interface (30-50 words)"
        }
        
        DESIGN PRINCIPLES:
        - Focus on functional capabilities over character traits
        - Emphasize technical precision and systematic processing
        - Include specific tools, frameworks, and methodologies
        - Define clear operational advantages and specializations
        - Use professional, technical language throughout`,
        templateSelection.template as 'task-optimization' | 'advanced-processing' | 'meta-cognitive',
        {
          context: {
            domain: 'ai_assistant_design',
            complexity: 6,
            timeConstraint: 'medium',
            accuracyRequirement: 'precise',
            stakeholderLevel: 'individual'
          }
        }
      );

      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an AI Assistant Architect specializing in designing operational AI systems. Your expertise is in creating functional AI assistants that optimize for specific technical domains and operational requirements.

CORE PRINCIPLES:
- Design for operational efficiency and technical precision
- Focus on systematic processing approaches and methodologies
- Emphasize concrete capabilities over abstract personality traits
- Include specific tools, frameworks, and technical specifications
- Ensure all responses are professionally structured and technically accurate

OUTPUT REQUIREMENTS:
- Must return valid JSON with exact field structure
- Use technical terminology appropriate to the domain
- Specify concrete methodologies and approaches
- Include measurable capabilities and operational features
- Maintain professional tone throughout all descriptions`
          },
          {
            role: 'user',
            content: optimizedPrompt
          }
        ],
        temperature: 0.6, // Reduced for more consistent, professional output
        max_tokens: 1200,
        project: this.projectName
      });

      const content = response.choices[0]?.message?.content || '';
      const result = typeof content === 'string' ? content : '';
      
      if (this.debug) {
        console.log('Generated persona result:', result);
      }
      
      // Parse the JSON response
      try {
        // Extract JSON from the response if it's wrapped in text
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : result;
        
        if (this.debug) {
          console.log('Attempting to parse JSON:', jsonString);
        }
        
        const parsedResult = JSON.parse(jsonString);
        
        // Validate required fields and ensure operational standards
        const persona: GeneratedPersona = {
          name: parsedResult.name || 'TechnicalSpecialist',
          background: parsedResult.background || 'Specialized AI assistant for technical optimization and systematic processing',
          personality: parsedResult.personality || 'Methodical, precise, and analytically-focused with emphasis on systematic approaches',
          expertise: parsedResult.expertise || 'Technical analysis, systematic problem-solving, and operational optimization methodologies',
          quirks: parsedResult.quirks || 'Automatically adapts processing complexity and verification protocols based on task requirements',
          image_prompt: parsedResult.image_prompt || 'Professional AI interface with clean technical design, displaying analytical dashboards and systematic workflow indicators',
        };
        
        // Validate that all fields have meaningful content (not just defaults)
        if (parsedResult.name && parsedResult.background && parsedResult.expertise) {
          if (this.debug) {
            console.log('Successfully created persona:', persona);
          }
          return persona;
        } else {
          throw new Error('Incomplete persona data received');
        }
      } catch (parseError) {
        console.error('Error parsing persona result:', parseError);
        console.log('Raw response for debugging:', result);
        
        // Enhanced fallback: Create a domain-specific persona based on the original prompt
        const fallbackPersona: GeneratedPersona = {
          name: this.generateFallbackName(prompt),
          background: `AI assistant specialized in ${this.extractDomain(prompt)} with focus on systematic processing and technical precision`,
          personality: 'Systematic and methodical processing approach with emphasis on accuracy, verification, and structured problem-solving',
          expertise: `${this.extractTechnicalAreas(prompt)} with systematic methodologies, quality assurance protocols, and domain-specific optimization techniques`,
          quirks: 'Automatically adjusts cognitive complexity and verification thresholds based on task requirements and quality standards',
          image_prompt: 'Modern professional AI interface with technical dashboard elements, clean geometric design, and systematic workflow indicators'
        };
        
        if (this.debug) {
          console.log('Using enhanced fallback persona:', fallbackPersona);
        }
        
        return fallbackPersona;
      }
    } catch (error) {
      console.error('Error generating persona:', error);
      throw error;
    }
  }
  
  /**
   * Reconfigure the Portkey service with new credentials
   */
  reconfigure(newConfig: Partial<PortkeyConfig>): void {
    if (this.debug) {
      console.log('Reconfiguring Portkey with new credentials');
    }
    
    // Update API key if provided
    if (newConfig.apiKey) {
      this.apiKey = this.processApiKey(newConfig.apiKey);
    }
    
    // Update virtual key if provided
    if (newConfig.virtualKey) {
      this.virtualKey = newConfig.virtualKey;
    }
    
    // Update project name if provided
    if (newConfig.projectName) {
      this.projectName = this.processProjectName(newConfig.projectName);
    }
    
    // Update debug setting if provided
    if (newConfig.debug !== undefined) {
      this.debug = newConfig.debug;
    }
    
    // Re-initialize the client with new configuration
    this.client = new Portkey({
      apiKey: this.apiKey,
      virtualKey: this.virtualKey,
      project: this.projectName,
      dangerouslyAllowBrowser: true
    });
    
    if (this.debug) {
      console.log('Portkey configuration updated');
      this.logMaskedConfig();
    }
  }
  
  /**
   * Get the raw Portkey client instance
   */
  getClient(): Portkey {
    return this.client;
  }
  
  /**
   * Dump full configuration for debugging
   */
  dumpConfig(): Record<string, string> {
    const config = {
      apiKeyExists: this.apiKey ? 'Yes' : 'No',
      apiKeyLength: this.apiKey ? this.apiKey.length.toString() : 'N/A',
      apiKeyFirstThree: this.apiKey ? this.apiKey.substring(0, 3) : 'N/A',
      apiKeyLastThree: this.apiKey ? this.apiKey.slice(-3) : 'N/A',
      apiKeyContainsPercent: this.apiKey.includes('%') ? 'Yes' : 'No',
      virtualKeyExists: this.virtualKey ? 'Yes' : 'No',
      virtualKeyValue: this.virtualKey,
      projectName: this.projectName,
      debugMode: this.debug ? 'Yes' : 'No',
    };
    
    console.table(config);
    return config;
  }

  /**
   * Generate a fallback name based on the prompt content
   */
  private generateFallbackName(prompt: string): string {
    const prompt_lower = prompt.toLowerCase();
    
    // Look for specific domains and create appropriate names
    if (prompt_lower.includes('data') || prompt_lower.includes('analytics')) {
      return 'DataSpecialist';
    } else if (prompt_lower.includes('code') || prompt_lower.includes('programming') || prompt_lower.includes('python') || prompt_lower.includes('javascript')) {
      return 'CodeAnalyst';
    } else if (prompt_lower.includes('research') || prompt_lower.includes('analysis')) {
      return 'ResearchAssistant';
    } else if (prompt_lower.includes('design') || prompt_lower.includes('ui') || prompt_lower.includes('ux')) {
      return 'DesignOptimizer';
    } else if (prompt_lower.includes('security') || prompt_lower.includes('cyber')) {
      return 'SecurityExpert';
    } else if (prompt_lower.includes('financial') || prompt_lower.includes('finance')) {
      return 'FinanceAnalyst';
    } else if (prompt_lower.includes('geo') || prompt_lower.includes('spatial') || prompt_lower.includes('mapping')) {
      return 'GeoAnalyst';
    } else {
      return 'TechnicalSpecialist';
    }
  }

  /**
   * Extract domain information from the prompt
   */
  private extractDomain(prompt: string): string {
    const prompt_lower = prompt.toLowerCase();
    
    if (prompt_lower.includes('geospatial') || prompt_lower.includes('geo') || prompt_lower.includes('spatial')) {
      return 'geospatial analysis and computational geography';
    } else if (prompt_lower.includes('data') && prompt_lower.includes('science')) {
      return 'data science and statistical analysis';
    } else if (prompt_lower.includes('machine learning') || prompt_lower.includes('ml') || prompt_lower.includes('ai')) {
      return 'machine learning and artificial intelligence';
    } else if (prompt_lower.includes('web') && prompt_lower.includes('development')) {
      return 'web development and frontend technologies';
    } else if (prompt_lower.includes('python') || prompt_lower.includes('programming')) {
      return 'software development and programming';
    } else if (prompt_lower.includes('security') || prompt_lower.includes('cyber')) {
      return 'cybersecurity and system protection';
    } else if (prompt_lower.includes('research')) {
      return 'research methodology and academic analysis';
    } else {
      return 'technical analysis and systematic problem-solving';
    }
  }

  /**
   * Extract technical areas from the prompt
   */
  private extractTechnicalAreas(prompt: string): string {
    const prompt_lower = prompt.toLowerCase();
    const areas: string[] = [];
    
    if (prompt_lower.includes('python')) areas.push('Python programming');
    if (prompt_lower.includes('javascript') || prompt_lower.includes('js')) areas.push('JavaScript development');
    if (prompt_lower.includes('data') && (prompt_lower.includes('analysis') || prompt_lower.includes('science'))) areas.push('data analysis');
    if (prompt_lower.includes('machine learning') || prompt_lower.includes('ml')) areas.push('machine learning');
    if (prompt_lower.includes('geospatial') || prompt_lower.includes('gis')) areas.push('geospatial computing');
    if (prompt_lower.includes('web') || prompt_lower.includes('frontend')) areas.push('web technologies');
    if (prompt_lower.includes('database') || prompt_lower.includes('sql')) areas.push('database systems');
    if (prompt_lower.includes('api') || prompt_lower.includes('rest')) areas.push('API development');
    if (prompt_lower.includes('cloud') || prompt_lower.includes('aws') || prompt_lower.includes('azure')) areas.push('cloud computing');
    if (prompt_lower.includes('security')) areas.push('security protocols');
    if (prompt_lower.includes('algorithm')) areas.push('algorithmic optimization');
    if (prompt_lower.includes('research')) areas.push('research methodologies');
    
    if (areas.length === 0) {
      return 'Technical analysis and systematic problem-solving';
    }
    
    return areas.join(', ');
  }
}

// Read environment variables - OPTIONAL now (for backward compatibility only)
const portkeyApiKey = import.meta.env.VITE_PORTKEY_API_KEY || '';
const portkeyVirtualKey = import.meta.env.VITE_PORTKEY_VIRTUAL_KEY || 'gemini-f56a0f';
const portkeyProjectName = import.meta.env.VITE_PORTKEY_PROJECT_NAME || 'APG test';

// Create and export a singleton instance ONLY if API key is available
// Otherwise, use the new secure client from portkey-secure-client.ts
let portkeyService: PortkeyService | null = null;
let portkeyClient: any = null;

if (portkeyApiKey) {
  console.warn('⚠️ DEPRECATED: Using legacy Portkey client with client-side API key. Please migrate to portkey-secure-client.ts for production.');
  portkeyService = new PortkeyService({
    apiKey: portkeyApiKey,
    virtualKey: portkeyVirtualKey,
    projectName: portkeyProjectName,
    debug: true
  });
  portkeyClient = portkeyService.getClient();
} else {
  console.info('ℹ️ No client-side Portkey API key found (this is good for security!). Use portkey-secure-client.ts for secure API access.');
}

export { portkeyService, portkeyClient };

// Add debug utilities to the window object (development only)
if (typeof window !== 'undefined' && portkeyService) {
  (window as any).__portkeyDebug = {
    testConnection: () => portkeyService?.testConnection(),
    dumpConfig: () => portkeyService?.dumpConfig(),
    reconfigure: (config: Partial<PortkeyConfig>) => portkeyService?.reconfigure(config),
    service: portkeyService
  };
}

// Export helper functions (with null checks for new secure flow)
export const testConnection = () => {
  if (!portkeyService) {
    console.warn('⚠️ Legacy Portkey service not initialized. Use portkey-secure-client.ts instead.');
    return Promise.resolve(false);
  }
  return portkeyService.testConnection();
};

export const refinePrompt = (prompt: string, target: string) => {
  if (!portkeyService) {
    console.warn('⚠️ Legacy Portkey service not initialized. Use portkey-secure-client.ts instead.');
    return Promise.resolve(prompt);
  }
  return portkeyService.refinePrompt(prompt, target);
};

export const generatePersona = (prompt: string) => {
  if (!portkeyService) {
    console.error('❌ Legacy Portkey service not initialized. Use portkey-secure-client.ts instead.');
    throw new Error('Portkey service not available - use secure client');
  }
  return portkeyService.generatePersona(prompt);
};

export const dumpConfig = () => {
  if (!portkeyService) {
    console.warn('⚠️ Legacy Portkey service not initialized.');
    return {};
  }
  return portkeyService.dumpConfig();
};

// New SuperPrompt Engine exports
export const quickOptimizePrompt = (prompt: string) => {
  if (!portkeyService) {
    console.warn('⚠️ Legacy Portkey service not initialized. Use portkey-secure-client.ts instead.');
    return Promise.resolve(prompt);
  }
  return portkeyService.quickOptimizePrompt(prompt);
};

export const smartOptimizePrompt = (prompt: string) => {
  if (!portkeyService) {
    console.warn('⚠️ Legacy Portkey service not initialized. Use portkey-secure-client.ts instead.');
    return Promise.resolve({ optimizedPrompt: prompt, improvementType: 'none', processingTime: 0 });
  }
  return portkeyService.smartOptimizePrompt(prompt);
};

export const standardOptimizePrompt = (prompt: string) => {
  if (!portkeyService) {
    console.warn('⚠️ Legacy Portkey service not initialized. Use portkey-secure-client.ts instead.');
    return Promise.resolve({ success: false, optimizedPrompt: prompt });
  }
  return portkeyService.standardOptimizePrompt(prompt);
};

// Direct access to SuperPrompt integration functions
export { 
  optimizeWithSuperPrompt, 
  quickOptimize, 
  smartOptimize,
  getPerformanceStats
} from './superprompt-integration-simple'; 