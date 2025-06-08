"use strict";
/**
 * Global Trigger Prompt Template
 *
 * This template is used when the global trigger icon is clicked to refine user input
 * using PortkeyAI. It provides structured prompt enhancement for any type of input.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeUserInput = analyzeUserInput;
exports.createSystemPrompt = createSystemPrompt;
exports.createUserPrompt = createUserPrompt;
exports.createGlobalTriggerPrompt = createGlobalTriggerPrompt;
/**
 * Analyzes user input to determine its type and characteristics
 */
function analyzeUserInput(input) {
    const trimmedInput = input.trim().toLowerCase();
    // Determine input type
    let inputType = 'general';
    if (trimmedInput.endsWith('?') || /^(what|how|why|when|where|who|can|could|would|should|is|are|will|do)\b/.test(trimmedInput)) {
        inputType = 'question';
    }
    else if (/^(please|could you|can you|help|assist|generate|create|make|write|build|develop)\b/.test(trimmedInput)) {
        inputType = 'request';
    }
    else if (/\b(code|function|script|class|method|api|programming|syntax)\b/.test(trimmedInput)) {
        inputType = 'code';
    }
    else if (/\b(explain|describe|tell me|inform|clarify)\b/.test(trimmedInput)) {
        inputType = 'statement';
    }
    // Determine complexity
    let complexity = 'medium';
    if (input.length < 20) {
        complexity = 'low';
    }
    else if (input.length > 100 || /\b(complex|advanced|sophisticated|detailed|comprehensive|intricate)\b/.test(trimmedInput)) {
        complexity = 'high';
    }
    // Try to identify domain
    let domain = '';
    if (/\b(web|javascript|react|html|css|frontend|backend|api|database|sql)\b/.test(trimmedInput)) {
        domain = 'web_development';
    }
    else if (/\b(python|machine learning|ai|data|analysis|science|algorithm)\b/.test(trimmedInput)) {
        domain = 'data_science';
    }
    else if (/\b(business|marketing|strategy|management|finance|sales)\b/.test(trimmedInput)) {
        domain = 'business';
    }
    else if (/\b(design|ui|ux|interface|user experience|visual|graphic)\b/.test(trimmedInput)) {
        domain = 'design';
    }
    return {
        userInput: input,
        inputType,
        complexity,
        domain: domain || undefined
    };
}
/**
 * Creates the system prompt for PortkeyAI based on context analysis
 */
function createSystemPrompt(context) {
    const basePrompt = `You are SuperPrompt AI, an advanced prompt optimization specialist. Your role is to transform user inputs into highly effective, clear, and actionable prompts that will produce superior results from AI systems.

CORE PRINCIPLES:
- Transform vague inputs into specific, actionable requests
- Add essential context and requirements that users often forget
- Maintain the user's original intent while significantly improving clarity
- Structure outputs for optimal AI comprehension and response quality
- Include appropriate specificity levels for the task complexity

OPTIMIZATION TECHNIQUES:
- Add missing context and background information
- Specify desired output format and structure
- Include relevant constraints and requirements
- Add examples or use cases when beneficial
- Break down complex requests into manageable components
- Specify quality standards and success criteria`;
    // Add input-type specific instructions
    const typeSpecificPrompt = getTypeSpecificInstructions(context.inputType || 'general');
    // Add complexity-specific instructions  
    const complexityInstructions = getComplexityInstructions(context.complexity || 'medium');
    // Add domain-specific guidance if available
    const domainGuidance = context.domain ? getDomainSpecificGuidance(context.domain) : '';
    return `${basePrompt}

${typeSpecificPrompt}

${complexityInstructions}

${domainGuidance}

OUTPUT REQUIREMENTS:
- Return only the enhanced prompt, no explanations or meta-commentary
- Maintain the user's original intent and tone preference
- Ensure the output is immediately usable for AI interaction
- Keep enhancements focused and avoid unnecessary verbosity
- Structure the prompt for maximum clarity and effectiveness`;
}
/**
 * Creates the user prompt for PortkeyAI
 */
function createUserPrompt(context) {
    return `Transform this user input into an optimized, highly effective prompt:

INPUT: "${context.userInput}"

Enhance this input to be more specific, actionable, and likely to produce high-quality AI responses. Consider what context, requirements, or specifications would make this prompt more effective.`;
}
/**
 * Get type-specific optimization instructions
 */
function getTypeSpecificInstructions(inputType) {
    switch (inputType) {
        case 'question':
            return `QUESTION OPTIMIZATION:
- Add context about why the information is needed
- Specify the desired depth and format of the answer
- Include any relevant background or constraints
- Ask for examples or practical applications when appropriate`;
        case 'request':
            return `REQUEST OPTIMIZATION:
- Clarify the specific deliverable or outcome desired
- Add technical specifications and requirements
- Include quality standards and success criteria
- Specify format, style, and any constraints`;
        case 'code':
            return `CODE REQUEST OPTIMIZATION:
- Specify programming language, framework, and version if not clear
- Add functional requirements and constraints
- Request code comments and documentation
- Ask for error handling and best practices
- Include usage examples and test cases`;
        case 'statement':
            return `EXPLANATION REQUEST OPTIMIZATION:
- Specify the target audience and knowledge level
- Add context about why this explanation is needed
- Request specific examples and analogies
- Ask for practical applications or implications
- Include desired depth and scope of explanation`;
        default:
            return `GENERAL OPTIMIZATION:
- Add missing context and background information
- Specify desired output format and structure
- Include relevant constraints and quality standards
- Break down complex requests into clear components`;
    }
}
/**
 * Get complexity-specific instructions
 */
function getComplexityInstructions(complexity) {
    switch (complexity) {
        case 'low':
            return `SIMPLICITY FOCUS:
- Ensure the enhanced prompt remains clear and straightforward
- Add essential context without overcomplicating
- Focus on immediate, actionable improvements`;
        case 'high':
            return `COMPREHENSIVE ENHANCEMENT:
- Add detailed specifications and requirements
- Include multiple perspectives and considerations
- Structure complex requests into logical phases
- Add quality assurance and validation criteria`;
        default:
            return `BALANCED ENHANCEMENT:
- Add appropriate level of detail and context
- Include key requirements without overwhelming complexity
- Structure for clarity and actionability`;
    }
}
/**
 * Get domain-specific guidance
 */
function getDomainSpecificGuidance(domain) {
    switch (domain) {
        case 'web_development':
            return `WEB DEVELOPMENT FOCUS:
- Include relevant technologies, frameworks, and standards
- Add browser compatibility and performance considerations
- Specify responsive design and accessibility requirements
- Include testing and deployment considerations`;
        case 'data_science':
            return `DATA SCIENCE FOCUS:
- Specify data types, formats, and sources
- Add statistical methods and validation requirements
- Include visualization and interpretation needs
- Consider scalability and performance implications`;
        case 'business':
            return `BUSINESS FOCUS:
- Add market context and stakeholder considerations
- Include success metrics and KPIs
- Specify target audience and business objectives
- Consider implementation timeline and resources`;
        case 'design':
            return `DESIGN FOCUS:
- Specify target audience and use cases
- Add brand guidelines and aesthetic preferences
- Include usability and accessibility requirements
- Consider different device types and contexts`;
        default:
            return '';
    }
}
/**
 * Main function to create the complete prompt for PortkeyAI
 */
function createGlobalTriggerPrompt(userInput) {
    const context = analyzeUserInput(userInput);
    const systemPrompt = createSystemPrompt(context);
    const userPrompt = createUserPrompt(context);
    return {
        systemPrompt,
        userPrompt,
        context
    };
}
