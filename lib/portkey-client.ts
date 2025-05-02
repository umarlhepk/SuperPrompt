import { Portkey } from 'portkey-ai';
import { personaGenerationTemplate } from './templates/persona-template';
import { IconType } from './store/usePersonasStore';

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
      console.log('Testing Portkey connection...');
      console.log('Using project name:', this.projectName);
    }
    
    try {
      // Use the Portkey client directly for chat completions
      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 50,
        // Add explicit project parameter to override any defaults
        project: this.projectName
      });
      
      const content = response.choices[0]?.message?.content;
      const responseText = typeof content === 'string' ? content : 'No response content';
      
      if (this.debug) {
        console.log('Connection test successful:', responseText);
      }
      
      return true;
    } catch (error) {
      if (error instanceof Error) {
        console.error('Connection test failed:', error.message);
        
        // Check for authentication errors
        if (error.message.includes('401') || error.message.includes('auth')) {
          console.error('Authentication error: Check your API key and virtual key');
        }
      } else {
        console.error('Connection test failed with unknown error type');
      }
      
      return false;
    }
  }
  
  /**
   * Refine a prompt using AI
   */
  async refinePrompt(prompt: string, target: string): Promise<string> {
    try {
      if (this.debug) {
        console.log('Refining prompt:', { prompt, target });
        console.log('Using project name:', this.projectName);
      }

      const response = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an AI prompt engineer. Your task is to refine the user's prompt to make it more effective for ${target}.`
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
      const refinedPrompt = typeof content === 'string' ? content : prompt;
      
      if (this.debug) {
        console.log('Refined prompt result:', refinedPrompt);
      }
      
      return refinedPrompt;
    } catch (error) {
      console.error('Error refining prompt:', error);
      // Return the original prompt if refinement fails
      return prompt;
    }
  }
  
  /**
   * Generate a persona using AI
   */
  async generatePersona(prompt: string): Promise<GeneratedPersona> {
    try {
      if (this.debug) {
        console.log('Generating persona with prompt:', prompt);
        console.log('Using project name:', this.projectName);
      }

      const response = await this.client.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a creative AI specialized in character creation. Create a detailed persona based on the user\'s input. Return a JSON object with the following fields: name, background, personality, expertise, quirks, and image_prompt (a detailed prompt to generate an image of this persona).'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 1000,
        project: this.projectName
      });

      const content = response.choices[0]?.message?.content || '';
      const result = typeof content === 'string' ? content : '';
      
      if (this.debug) {
        console.log('Generated persona result:', result);
      }
      
      // Parse the JSON response
      try {
        const parsedResult = JSON.parse(result);
        
        // Ensure all required fields are present
        const persona: GeneratedPersona = {
          name: parsedResult.name || 'Unknown',
          background: parsedResult.background || 'No background provided',
          personality: parsedResult.personality || 'No personality defined',
          expertise: parsedResult.expertise || 'No expertise defined',
          quirks: parsedResult.quirks || 'No quirks defined',
          image_prompt: parsedResult.image_prompt || 'A generic professional portrait',
        };
        
        return persona;
      } catch (parseError) {
        console.error('Error parsing persona result:', parseError);
        throw new Error('Failed to parse persona result');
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
}

// Read environment variables
const portkeyApiKey = import.meta.env.VITE_PORTKEY_API_KEY || '';
const portkeyVirtualKey = import.meta.env.VITE_PORTKEY_VIRTUAL_KEY || 'gemini-f56a0f';
const portkeyProjectName = import.meta.env.VITE_PORTKEY_PROJECT_NAME || 'APG test';

// Create and export a singleton instance of the Portkey service
export const portkeyService = new PortkeyService({
  apiKey: portkeyApiKey,
  virtualKey: portkeyVirtualKey,
  projectName: portkeyProjectName,
  debug: true // Set to false in production
});

// Export the client for direct access if needed
export const portkeyClient = portkeyService.getClient();

// Add debug utilities to the window object (development only)
if (typeof window !== 'undefined') {
  (window as any).__portkeyDebug = {
    testConnection: () => portkeyService.testConnection(),
    dumpConfig: () => portkeyService.dumpConfig(),
    reconfigure: (config: Partial<PortkeyConfig>) => portkeyService.reconfigure(config),
    service: portkeyService
  };
}

// Export helper functions
export const testConnection = () => portkeyService.testConnection();
export const refinePrompt = (prompt: string, target: string) => portkeyService.refinePrompt(prompt, target);
export const generatePersona = (prompt: string) => portkeyService.generatePersona(prompt);
export const dumpConfig = () => portkeyService.dumpConfig(); 