"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dumpConfig = exports.generatePersona = exports.refinePrompt = exports.testConnection = exports.portkeyClient = exports.portkeyService = void 0;
const portkey_ai_1 = require("portkey-ai");
const templates_1 = require("./templates");
/**
 * PortkeyService - A service class to handle all Portkey API interactions
 */
class PortkeyService {
    constructor(config) {
        this.debug = config.debug ?? false;
        // Process API key (handle URL encoding)
        this.apiKey = this.processApiKey(config.apiKey);
        this.virtualKey = config.virtualKey || 'gemini-f56a0f'; // Default to Gemini if not set
        this.projectName = this.processProjectName(config.projectName || 'APG test');
        // Validate configuration
        this.validateConfig();
        // Initialize Portkey client
        this.client = new portkey_ai_1.Portkey({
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
    processProjectName(projectName) {
        try {
            // Remove any trailing % characters or whitespace
            let processed = projectName.trim();
            // Remove trailing % if present
            while (processed.endsWith('%')) {
                processed = processed.slice(0, -1);
            }
            // Handle URL encoding if present
            if (processed.includes('%')) {
                if (this.debug)
                    console.log('Project name contains encoded characters, attempting to decode');
                try {
                    processed = decodeURIComponent(processed);
                }
                catch (e) {
                    console.warn('Failed to decode project name, using as is');
                }
            }
            if (this.debug) {
                console.log(`Processed project name: "${processed}" (original: "${projectName}")`);
            }
            return processed;
        }
        catch (e) {
            console.error('Error processing project name:', e);
            return 'APG test'; // Default fallback
        }
    }
    /**
     * Process the API key to handle URL encoding
     */
    processApiKey(apiKey) {
        try {
            // Check if the key contains URL encoded characters
            if (apiKey && apiKey.includes('%')) {
                if (this.debug)
                    console.log('Portkey API key appears to be URL encoded, attempting to decode');
                return decodeURIComponent(apiKey);
            }
            return apiKey;
        }
        catch (e) {
            console.error('Error processing Portkey API key:', e);
            throw new Error('Invalid Portkey API key format');
        }
    }
    /**
     * Validate the configuration options
     */
    validateConfig() {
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
    logMaskedConfig() {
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
    async testConnection() {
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
        }
        catch (error) {
            if (error instanceof Error) {
                console.error('Connection test failed:', error.message);
                // Check for authentication errors
                if (error.message.includes('401') || error.message.includes('auth')) {
                    console.error('Authentication error: Check your API key and virtual key');
                }
            }
            else {
                console.error('Connection test failed with unknown error type');
            }
            return false;
        }
    }
    /**
     * Refine a prompt using AI
     */
    async refinePrompt(prompt, target) {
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
        }
        catch (error) {
            console.error('Error refining prompt:', error);
            // Return the original prompt if refinement fails
            return prompt;
        }
    }
    /**
     * Generate a persona using AI with the new advanced templates
     */
    async generatePersona(prompt) {
        try {
            if (this.debug) {
                console.log('Generating persona with prompt:', prompt);
                console.log('Using project name:', this.projectName);
            }
            // Use the new advanced AI operational templates for persona generation
            const requirements = {
                quality: 'high',
                speed: 'standard',
                complexity: 'medium',
                adaptability: 'basic'
            };
            // Select optimal template for this task
            const templateSelection = (0, templates_1.selectOptimalTemplate)(`Create an AI assistant persona based on: ${prompt}`, requirements);
            // Generate optimized prompt using the selected template
            const optimizedPrompt = (0, templates_1.createOptimizedPrompt)(`Create a specialized AI assistant with these requirements: ${prompt}
        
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
        - Use professional, technical language throughout`, templateSelection.template, {
                context: {
                    domain: 'ai_assistant_design',
                    complexity: 6,
                    timeConstraint: 'medium',
                    accuracyRequirement: 'precise',
                    stakeholderLevel: 'individual'
                }
            });
            const response = await this.client.chat.completions.create({
                model: 'gpt-4',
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
                const persona = {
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
                }
                else {
                    throw new Error('Incomplete persona data received');
                }
            }
            catch (parseError) {
                console.error('Error parsing persona result:', parseError);
                console.log('Raw response for debugging:', result);
                // Enhanced fallback: Create a domain-specific persona based on the original prompt
                const fallbackPersona = {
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
        }
        catch (error) {
            console.error('Error generating persona:', error);
            throw error;
        }
    }
    /**
     * Reconfigure the Portkey service with new credentials
     */
    reconfigure(newConfig) {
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
        this.client = new portkey_ai_1.Portkey({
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
    getClient() {
        return this.client;
    }
    /**
     * Dump full configuration for debugging
     */
    dumpConfig() {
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
    generateFallbackName(prompt) {
        const prompt_lower = prompt.toLowerCase();
        // Look for specific domains and create appropriate names
        if (prompt_lower.includes('data') || prompt_lower.includes('analytics')) {
            return 'DataSpecialist';
        }
        else if (prompt_lower.includes('code') || prompt_lower.includes('programming') || prompt_lower.includes('python') || prompt_lower.includes('javascript')) {
            return 'CodeAnalyst';
        }
        else if (prompt_lower.includes('research') || prompt_lower.includes('analysis')) {
            return 'ResearchAssistant';
        }
        else if (prompt_lower.includes('design') || prompt_lower.includes('ui') || prompt_lower.includes('ux')) {
            return 'DesignOptimizer';
        }
        else if (prompt_lower.includes('security') || prompt_lower.includes('cyber')) {
            return 'SecurityExpert';
        }
        else if (prompt_lower.includes('financial') || prompt_lower.includes('finance')) {
            return 'FinanceAnalyst';
        }
        else if (prompt_lower.includes('geo') || prompt_lower.includes('spatial') || prompt_lower.includes('mapping')) {
            return 'GeoAnalyst';
        }
        else {
            return 'TechnicalSpecialist';
        }
    }
    /**
     * Extract domain information from the prompt
     */
    extractDomain(prompt) {
        const prompt_lower = prompt.toLowerCase();
        if (prompt_lower.includes('geospatial') || prompt_lower.includes('geo') || prompt_lower.includes('spatial')) {
            return 'geospatial analysis and computational geography';
        }
        else if (prompt_lower.includes('data') && prompt_lower.includes('science')) {
            return 'data science and statistical analysis';
        }
        else if (prompt_lower.includes('machine learning') || prompt_lower.includes('ml') || prompt_lower.includes('ai')) {
            return 'machine learning and artificial intelligence';
        }
        else if (prompt_lower.includes('web') && prompt_lower.includes('development')) {
            return 'web development and frontend technologies';
        }
        else if (prompt_lower.includes('python') || prompt_lower.includes('programming')) {
            return 'software development and programming';
        }
        else if (prompt_lower.includes('security') || prompt_lower.includes('cyber')) {
            return 'cybersecurity and system protection';
        }
        else if (prompt_lower.includes('research')) {
            return 'research methodology and academic analysis';
        }
        else {
            return 'technical analysis and systematic problem-solving';
        }
    }
    /**
     * Extract technical areas from the prompt
     */
    extractTechnicalAreas(prompt) {
        const prompt_lower = prompt.toLowerCase();
        const areas = [];
        if (prompt_lower.includes('python'))
            areas.push('Python programming');
        if (prompt_lower.includes('javascript') || prompt_lower.includes('js'))
            areas.push('JavaScript development');
        if (prompt_lower.includes('data') && (prompt_lower.includes('analysis') || prompt_lower.includes('science')))
            areas.push('data analysis');
        if (prompt_lower.includes('machine learning') || prompt_lower.includes('ml'))
            areas.push('machine learning');
        if (prompt_lower.includes('geospatial') || prompt_lower.includes('gis'))
            areas.push('geospatial computing');
        if (prompt_lower.includes('web') || prompt_lower.includes('frontend'))
            areas.push('web technologies');
        if (prompt_lower.includes('database') || prompt_lower.includes('sql'))
            areas.push('database systems');
        if (prompt_lower.includes('api') || prompt_lower.includes('rest'))
            areas.push('API development');
        if (prompt_lower.includes('cloud') || prompt_lower.includes('aws') || prompt_lower.includes('azure'))
            areas.push('cloud computing');
        if (prompt_lower.includes('security'))
            areas.push('security protocols');
        if (prompt_lower.includes('algorithm'))
            areas.push('algorithmic optimization');
        if (prompt_lower.includes('research'))
            areas.push('research methodologies');
        if (areas.length === 0) {
            return 'Technical analysis and systematic problem-solving';
        }
        return areas.join(', ');
    }
}
// Read environment variables
const portkeyApiKey = import.meta.env.VITE_PORTKEY_API_KEY || '';
const portkeyVirtualKey = import.meta.env.VITE_PORTKEY_VIRTUAL_KEY || 'gemini-f56a0f';
const portkeyProjectName = import.meta.env.VITE_PORTKEY_PROJECT_NAME || 'APG test';
// Create and export a singleton instance of the Portkey service
exports.portkeyService = new PortkeyService({
    apiKey: portkeyApiKey,
    virtualKey: portkeyVirtualKey,
    projectName: portkeyProjectName,
    debug: true // Set to false in production
});
// Export the client for direct access if needed
exports.portkeyClient = exports.portkeyService.getClient();
// Add debug utilities to the window object (development only)
if (typeof window !== 'undefined') {
    window.__portkeyDebug = {
        testConnection: () => exports.portkeyService.testConnection(),
        dumpConfig: () => exports.portkeyService.dumpConfig(),
        reconfigure: (config) => exports.portkeyService.reconfigure(config),
        service: exports.portkeyService
    };
}
// Export helper functions
const testConnection = () => exports.portkeyService.testConnection();
exports.testConnection = testConnection;
const refinePrompt = (prompt, target) => exports.portkeyService.refinePrompt(prompt, target);
exports.refinePrompt = refinePrompt;
const generatePersona = (prompt) => exports.portkeyService.generatePersona(prompt);
exports.generatePersona = generatePersona;
const dumpConfig = () => exports.portkeyService.dumpConfig();
exports.dumpConfig = dumpConfig;
