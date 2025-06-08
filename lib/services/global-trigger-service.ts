import { refinePrompt, testConnection, portkeyService } from '../portkey-client';
import { analyzeUserInput } from '../templates/global-trigger-template';

/**
 * Global Trigger Service
 * 
 * This service handles prompt refinement when the global trigger icon is clicked.
 * It uses the exact same PortkeyAI infrastructure as PersonaTab for reliability.
 */

export interface GlobalTriggerRefinementResult {
  originalText: string;
  refinedPrompt: string;
  success: boolean;
  error?: string;
}

/**
 * Refines user input using PortkeyAI (same method as PersonaTab)
 */
export async function refineWithGlobalTrigger(userInput: string): Promise<GlobalTriggerRefinementResult> {
  console.log('🔧 === GLOBAL TRIGGER SERVICE DEBUG ===');
  console.log('📥 Received userInput:', `"${userInput}"`);
  console.log('📏 User input length:', userInput.length);
  
  try {
    // Validate input
    if (!userInput || userInput.trim() === '') {
      console.log('⚠️ Empty or whitespace-only input provided');
      return {
        originalText: userInput,
        refinedPrompt: 'Please provide a clear description of what you want to accomplish, including any specific requirements or context.',
        success: true
      };
    }

    console.log('🌐 Global Trigger - Testing connection first...');
    
    // Test connection first (same as PersonaTab)
    const isConnected = await testConnection();
    console.log('🔗 Connection test result:', isConnected);
    
    if (!isConnected) {
      console.log('❌ Global Trigger - Connection failed, using fallback');
      const fallbackText = createFallbackRefinement(userInput);
      return {
        originalText: userInput,
        refinedPrompt: fallbackText,
        success: false,
        error: 'PortkeyAI connection failed'
      };
    }

    // Analyze input to understand context
    const analysis = analyzeUserInput(userInput);
    console.log('🔍 Global Trigger - Input analysis result:', analysis);

    // Create enhancement target based on analysis
    const enhancementTarget = createEnhancementTarget(analysis);
    console.log('🎯 Global Trigger - Enhancement target:', `"${enhancementTarget}"`);

    console.log('📤 Global Trigger - Calling refinePrompt with:');
    console.log('   📝 User prompt:', `"${userInput}"`);
    console.log('   🎯 Target:', `"${enhancementTarget}"`);

    // Use the exact same refinePrompt method that PersonaTab uses
    const refinedPrompt = await refinePrompt(userInput, enhancementTarget);
    
    console.log('📥 Global Trigger - Received from PortkeyAI:', `"${refinedPrompt}"`);
    console.log('📊 Global Trigger - Refinement statistics:');
    console.log('   📏 Original length:', userInput.length);
    console.log('   📏 Refined length:', refinedPrompt.length);
    console.log('   📈 Length change:', ((refinedPrompt.length - userInput.length) / userInput.length * 100).toFixed(1) + '%');
    console.log('   🔄 Text changed:', refinedPrompt !== userInput);

    return {
      originalText: userInput,
      refinedPrompt,
      success: true
    };

  } catch (error) {
    console.error('❌ Global Trigger - Refinement failed:', error);
    
    // Provide a fallback refinement if PortkeyAI fails
    const fallbackRefinement = createFallbackRefinement(userInput);
    console.log('🔄 Global Trigger - Using fallback refinement:', `"${fallbackRefinement}"`);
    
    return {
      originalText: userInput,
      refinedPrompt: fallbackRefinement,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error during refinement'
    };
  }
}

/**
 * Create enhancement target based on input analysis
 */
function createEnhancementTarget(analysis: any): string {
  // Simple, unified enhancement target as requested
  return 'How to write this prompt better way';
}

/**
 * Creates a fallback refinement when PortkeyAI is unavailable
 */
function createFallbackRefinement(userInput: string): string {
  const trimmedInput = userInput.trim();
  
  // Basic enhancement patterns
  let enhanced = trimmedInput;
  
  // Add context request if the input is very short
  if (enhanced.length < 30) {
    enhanced += '. Please provide a detailed explanation with examples and step-by-step instructions.';
  }
  
  // Add structure for questions
  if (enhanced.endsWith('?')) {
    if (!enhanced.includes('example')) {
      enhanced = enhanced.slice(0, -1) + ', including relevant examples?';
    }
  }
  
  // Add clarity for code requests
  if (/\b(code|function|script|implement)\b/i.test(enhanced)) {
    if (!enhanced.includes('comment') && !enhanced.includes('document')) {
      enhanced += ' Include detailed comments and documentation.';
    }
  }
  
  // Add specificity for general requests
  if (/\b(create|make|build|generate)\b/i.test(enhanced)) {
    if (!enhanced.includes('requirement') && !enhanced.includes('specification')) {
      enhanced += ' Include specific requirements and implementation details.';
    }
  }
  
  return enhanced;
}

/**
 * Test the global trigger service connection (uses same method as PersonaTab)
 */
export async function testGlobalTriggerService(): Promise<boolean> {
  try {
    console.log('Testing Global Trigger Service...');
    
    // Use the same test connection method as PersonaTab
    const isConnected = await testConnection();
    
    if (isConnected) {
      console.log('✅ Global Trigger Service connection successful!');
      return true;
    } else {
      console.log('❌ Global Trigger Service connection failed');
      return false;
    }
  } catch (error) {
    console.error('Global Trigger Service test failed:', error);
    return false;
  }
}

/**
 * Get service status and configuration
 */
export function getGlobalTriggerServiceStatus() {
  return {
    serviceName: 'Global Trigger Service',
    version: '2.0.0',
    usingPersonaTabInfrastructure: true,
    portkeyConnected: !!portkeyService
  };
} 