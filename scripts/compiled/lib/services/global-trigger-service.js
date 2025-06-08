"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refineWithGlobalTrigger = refineWithGlobalTrigger;
exports.testGlobalTriggerService = testGlobalTriggerService;
exports.getGlobalTriggerServiceStatus = getGlobalTriggerServiceStatus;
const portkey_client_1 = require("../portkey-client");
const global_trigger_template_1 = require("../templates/global-trigger-template");
/**
 * Refines user input using PortkeyAI and the global trigger template
 */
async function refineWithGlobalTrigger(userInput) {
    try {
        // Validate input
        if (!userInput || userInput.trim() === '') {
            return {
                originalText: userInput,
                refinedPrompt: 'Please provide a clear description of what you want to accomplish, including any specific requirements or context.',
                success: true
            };
        }
        // Create the structured prompt using our template
        const { systemPrompt, userPrompt, context } = (0, global_trigger_template_1.createGlobalTriggerPrompt)(userInput);
        console.log('Global Trigger - Refining input:', {
            originalInput: userInput,
            detectedType: context.inputType,
            complexity: context.complexity,
            domain: context.domain
        });
        // Use PortkeyAI to refine the prompt
        const client = portkey_client_1.portkeyService.getClient();
        const config = portkey_client_1.portkeyService.dumpConfig();
        const response = await client.chat.completions.create({
            model: 'gpt-4',
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: userPrompt
                }
            ],
            temperature: 0.7, // Balanced creativity and consistency
            max_tokens: 800, // Allow for comprehensive refinements
            project: config.projectName
        });
        const refinedContent = response.choices[0]?.message?.content;
        if (!refinedContent || typeof refinedContent !== 'string') {
            throw new Error('Invalid response from PortkeyAI');
        }
        // Clean up the response (remove any unwanted formatting)
        const refinedPrompt = refinedContent.trim();
        console.log('Global Trigger - Refinement successful:', {
            originalLength: userInput.length,
            refinedLength: refinedPrompt.length,
            enhancement: ((refinedPrompt.length - userInput.length) / userInput.length * 100).toFixed(1) + '%'
        });
        return {
            originalText: userInput,
            refinedPrompt,
            success: true
        };
    }
    catch (error) {
        console.error('Global Trigger - Refinement failed:', error);
        // Provide a fallback refinement if PortkeyAI fails
        const fallbackRefinement = createFallbackRefinement(userInput);
        return {
            originalText: userInput,
            refinedPrompt: fallbackRefinement,
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error during refinement'
        };
    }
}
/**
 * Creates a fallback refinement when PortkeyAI is unavailable
 */
function createFallbackRefinement(userInput) {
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
 * Test the global trigger service connection
 */
async function testGlobalTriggerService() {
    try {
        const testResult = await refineWithGlobalTrigger('test connection');
        return testResult.success;
    }
    catch (error) {
        console.error('Global Trigger Service test failed:', error);
        return false;
    }
}
/**
 * Get service status and configuration
 */
function getGlobalTriggerServiceStatus() {
    const config = portkey_client_1.portkeyService.dumpConfig();
    return {
        serviceName: 'Global Trigger Service',
        version: '1.0.0',
        portkeyConnected: !!portkey_client_1.portkeyService,
        projectName: config.projectName || 'Unknown'
    };
}
