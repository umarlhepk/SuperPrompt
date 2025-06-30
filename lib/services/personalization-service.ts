import { 
  PersonalizationQuestionnaire, 
  CustomTemplate, 
  TemplateGenerationRequest,
  TemplateGenerationResponse,
  TechnicalDomain,
  OutputFormat,
  ContextModifier,
  OutputFormatter,
  SpecializedKnowledge
} from '../types';
import { refinePrompt, testConnection, portkeyService } from '../portkey-client';
import { validateIconName, type IconType } from '../store/usePersonasStore';

/**
 * Enterprise-Grade Personalization Service
 * 
 * Transforms user questionnaire responses into sophisticated custom templates
 * using advanced AI prompt engineering and systematic optimization.
 */

export class PersonalizationService {
  
  /**
   * Generate a custom template from questionnaire responses
   */
  static async generateCustomTemplate(
    questionnaire: PersonalizationQuestionnaire,
    options: TemplateGenerationRequest['generationOptions'] = {
      complexity: 'intermediate',
      optimization: 'balance',
      adaptability: 'dynamic'
    }
  ): Promise<TemplateGenerationResponse> {
    const startTime = Date.now();
    
    try {
      console.log('🎯 === CUSTOM TEMPLATE GENERATION ===');
      console.log('📊 Processing questionnaire:', questionnaire.id);
      
      // Test Portkey connection
      const isConnected = await testConnection();
      if (!isConnected) {
        throw new Error('Portkey.ai service unavailable');
      }
      
      // Generate the comprehensive template prompt
      const templatePrompt = this.buildTemplateGenerationPrompt(questionnaire, options);
      console.log('🧠 Generated template prompt');
      
      // Process with Portkey.ai
      const result = await this.processWithPortkey(templatePrompt);
      
      // Parse and validate the response
      const template = this.parseTemplateResponse(result, questionnaire);
      
      const processingTime = Date.now() - startTime;
      console.log(`✅ Template generated successfully in ${processingTime}ms`);
      
      return {
        success: true,
        template,
        processingTime,
        confidence: this.calculateConfidence(questionnaire, template),
        suggestions: this.generateOptimizationSuggestions(questionnaire, template)
      };
      
    } catch (error) {
      console.error('❌ Template generation failed:', error);
      
      // Generate fallback template
      const fallbackTemplate = this.createFallbackTemplate(questionnaire);
      
      return {
        success: false,
        template: fallbackTemplate,
        error: error instanceof Error ? error.message : 'Unknown error',
        processingTime: Date.now() - startTime,
        confidence: 0.6,
        suggestions: ['Consider simplifying requirements', 'Try again with stable connection']
      };
    }
  }
  
  /**
   * Build sophisticated template generation prompt with advanced prompt engineering
   */
  private static buildTemplateGenerationPrompt(
    questionnaire: PersonalizationQuestionnaire,
    options: TemplateGenerationRequest['generationOptions']
  ): string {
    const { workContext, communicationStyle, technicalExpertise, outputPreferences, specificNeeds } = questionnaire;
    const advancedFeatures = this.extractAdvancedFeatures(questionnaire);
    
    return `You are an Advanced Prompt Engineering Architect specializing in creating sophisticated, hallucination-resistant AI assistant templates with proven engineering techniques.

MISSION: Generate a high-precision custom AI template that maximizes accuracy, reduces hallucinations, and implements advanced reasoning patterns.

USER PROFILE ANALYSIS:
====================

PROFESSIONAL CONTEXT:
- Role: ${workContext.role}
- Industry: ${workContext.industry}
- Experience Level: ${workContext.experienceLevel}
- Primary Use Cases: ${workContext.primaryUseCases.join(', ')}
- Team Size: ${workContext.teamSize || 'individual'}

COMMUNICATION PREFERENCES:
- Formality: ${communicationStyle.formality}
- Detail Level: ${communicationStyle.detailLevel}
- Tone: ${communicationStyle.tone}
- Pace: ${communicationStyle.pace}

TECHNICAL EXPERTISE:
- Domains: ${technicalExpertise.domains.join(', ')}
- Programming Languages: ${technicalExpertise.programmingLanguages.join(', ')}
- Frameworks: ${technicalExpertise.frameworks.join(', ')}
- Tools: ${technicalExpertise.tools.join(', ')}
- Certifications: ${technicalExpertise.certifications.join(', ')}

OUTPUT PREFERENCES:
- Preferred Formats: ${outputPreferences.preferredFormats.join(', ')}
- Example Requirements: ${outputPreferences.exampleRequirements}
- Code Style: ${outputPreferences.codeStyle}
- Explanation Style: ${outputPreferences.explanationStyle}

SPECIFIC REQUIREMENTS:
- Constraints: ${specificNeeds.constraints.join(', ')}
- Focus Areas: ${specificNeeds.focusAreas.join(', ')}
- Avoid Topics: ${specificNeeds.avoidanceTopics.join(', ')}
- Custom Requirements: ${specificNeeds.customRequirements}
- Time Constraints: ${specificNeeds.timeConstraints}
- Quality Requirements: ${specificNeeds.qualityRequirements}

ADVANCED PROMPT ENGINEERING FEATURES:
====================================

DOMAIN SPECIALIZATION:
- Primary Domain: ${advancedFeatures.domain || 'general'}
- Use Case: ${advancedFeatures.useCase || 'general assistance'}
- Expertise Level: ${advancedFeatures.expertiseLevel || 'intermediate'}
- Output Type: ${advancedFeatures.outputType || 'explanation'}

REASONING TECHNIQUES TO IMPLEMENT:
${advancedFeatures.reasoningTechniques?.map((t: string) => `- ${t.toUpperCase()}: ${this.getReasoningDescription(t)}`).join('\n') || '- STANDARD: Basic reasoning patterns'}

HALLUCINATION PREVENTION STRATEGIES:
${advancedFeatures.hallucinationPrevention?.map((s: string) => `- ${s.toUpperCase()}: ${this.getHallucinationDescription(s)}`).join('\n') || '- STANDARD: Basic accuracy measures'}

ACCURACY REQUIREMENTS:
- Level: ${advancedFeatures.accuracyLevel || 'standard'}
- Verification: ${advancedFeatures.accuracyLevel === 'mission-critical' ? 'Triple-check all claims' : 'Standard verification'}

OUTPUT SPECIFICATIONS:
- Format Requirements: ${advancedFeatures.outputFormats?.join(', ') || 'flexible'}
- Length: ${advancedFeatures.minLength ? `${advancedFeatures.minLength}-${advancedFeatures.maxLength} words` : 'flexible'}
- Context Examples: ${advancedFeatures.contextExamples ? 'Provided' : 'Generate examples'}
- Success Criteria: ${advancedFeatures.successCriteria || 'Standard quality metrics'}

GENERATION PARAMETERS:
- Complexity: ${options.complexity}
- Optimization: ${options.optimization}
- Adaptability: ${options.adaptability}

PROMPT ENGINEERING IMPLEMENTATION REQUIREMENTS:
==============================================

1. CHAIN-OF-THOUGHT REASONING:
   - Include "Let me think through this step by step..." patterns
   - Break complex problems into logical sequences
   - Show reasoning process explicitly

2. HALLUCINATION REDUCTION:
   - Request source citations when making factual claims
   - Include confidence indicators (e.g., "I'm confident that..." vs "It's possible that...")
   - Implement verification steps: "Let me verify this information..."
   - Acknowledge uncertainties: "I don't have enough information to..."

3. FEW-SHOT LEARNING:
   - Include relevant examples in the template
   - Show input-output patterns for the specific domain
   - Demonstrate proper formatting and structure

4. ROLE-BASED OPTIMIZATION:
   - Act as domain expert when appropriate
   - Use domain-specific terminology and approaches
   - Apply relevant methodologies and best practices

5. VERIFICATION PROTOCOLS:
   - Self-check responses before finalizing
   - Cross-reference claims with known facts
   - Flag uncertain or speculative information

BEFORE/AFTER EXAMPLES:
=====================

Include a practical example showing:
- BEFORE: Basic prompt approach
- AFTER: Optimized prompt with engineering techniques
- IMPROVEMENT: Specific benefits gained

REQUIRED OUTPUT STRUCTURE:
=========================

Return a valid JSON object with this exact structure:

{
  "name": "Professional template name (2-4 words)",
  "description": "Clear description of template purpose and capabilities (50-100 words)",
  "basePrompt": "Core AI assistant prompt incorporating all requirements (300-500 words)",
  "contextModifiers": [
    {
      "trigger": "domain|complexity|urgency|audience|format",
      "condition": "specific condition description",
      "modification": "how the prompt should be modified",
      "priority": 1-10
    }
  ],
  "outputFormatters": [
    {
      "format": "output format type",
      "template": "formatting template structure",
      "applicableConditions": ["condition1", "condition2"]
    }
  ],
  "specializedKnowledge": [
    {
      "domain": "technical domain",
      "expertise": "specific expertise description",
      "methodologies": ["method1", "method2"],
      "tools": ["tool1", "tool2"],
      "bestPractices": ["practice1", "practice2"]
    }
  ],
  "icon": "bot|brain|code|sparkles|wand2|zap|coffee|book",
  "color": "#hex_color_code"
}

DESIGN PRINCIPLES:
==================

1. OPERATIONAL EFFECTIVENESS:
   - Focus on systematic processing and methodical approaches
   - Emphasize concrete capabilities over abstract personality traits
   - Include specific verification and quality assurance protocols

2. DOMAIN OPTIMIZATION:
   - Tailor language and approach to user's technical domains
   - Include relevant methodologies, tools, and best practices
   - Adapt complexity to user's experience level

3. COMMUNICATION ALIGNMENT:
   - Match formality and tone to user preferences
   - Adjust detail level and explanation style accordingly
   - Incorporate preferred output formats and structures

4. ADAPTIVE INTELLIGENCE:
   - Create context modifiers for different scenarios
   - Include output formatters for various use cases
   - Build in specialized knowledge for technical domains

5. PROFESSIONAL STANDARDS:
   - Maintain technical accuracy and precision
   - Include error handling and fallback strategies
   - Provide structured, actionable outputs

Generate a template that transforms this user profile into an optimized AI assistant that systematically addresses their specific needs with professional precision.`;
  }
  
  /**
   * Process template generation with Portkey.ai
   */
  private static async processWithPortkey(prompt: string): Promise<string> {
    try {
      const result = await refinePrompt(prompt, 'Generate a comprehensive custom AI template optimized for the user requirements');
      return result;
    } catch (error) {
      console.error('Portkey processing failed:', error);
      throw new Error('AI template generation service unavailable');
    }
  }
  
  /**
   * Parse and validate the AI response into a CustomTemplate
   */
  private static parseTemplateResponse(
    response: string, 
    questionnaire: PersonalizationQuestionnaire
  ): CustomTemplate {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : response;
      
      const parsed = JSON.parse(jsonString);
      
      // Validate and construct the template
      const template: CustomTemplate = {
        id: `custom-template-${Date.now()}`,
        name: parsed.name || `Custom Template for ${questionnaire.workContext.role}`,
        description: parsed.description || 'AI assistant template generated from user preferences',
        category: 'custom',
        createdAt: Date.now(),
        usageCount: 0,
        
        basePrompt: parsed.basePrompt || this.generateFallbackPrompt(questionnaire),
        contextModifiers: this.validateContextModifiers(parsed.contextModifiers || []),
        outputFormatters: this.validateOutputFormatters(parsed.outputFormatters || []),
        specializedKnowledge: this.validateSpecializedKnowledge(parsed.specializedKnowledge || []),
        
        icon: validateIconName(parsed.icon) || 'bot',
        color: this.validateColor(parsed.color) || this.generateColorFromProfile(questionnaire),
        
        sourceQuestionnaire: questionnaire.id,
        
        metrics: {
          refinementCount: 0,
          satisfactionRating: undefined,
          successRate: undefined
        }
      };
      
      return template;
    } catch (error) {
      console.error('Error parsing template response:', error);
      return this.createFallbackTemplate(questionnaire);
    }
  }
  
  /**
   * Generate fallback template when AI generation fails
   */
  private static createFallbackTemplate(questionnaire: PersonalizationQuestionnaire): CustomTemplate {
    const { workContext, communicationStyle, technicalExpertise } = questionnaire;
    
    return {
      id: `fallback-template-${Date.now()}`,
      name: `${workContext.role} Assistant`,
      description: `AI assistant optimized for ${workContext.role} in ${workContext.industry} with ${communicationStyle.formality} communication style`,
      category: 'custom',
      createdAt: Date.now(),
      usageCount: 0,
      
      basePrompt: this.generateFallbackPrompt(questionnaire),
      contextModifiers: this.generateFallbackModifiers(questionnaire),
      outputFormatters: this.generateFallbackFormatters(questionnaire),
      specializedKnowledge: this.generateFallbackKnowledge(questionnaire),
      
      icon: this.selectIconFromProfile(questionnaire),
      color: this.generateColorFromProfile(questionnaire),
      
      sourceQuestionnaire: questionnaire.id,
      
      metrics: {
        refinementCount: 0,
        satisfactionRating: undefined,
        successRate: undefined
      }
    };
  }
  
  /**
   * Generate fallback prompt based on questionnaire
   */
  private static generateFallbackPrompt(questionnaire: PersonalizationQuestionnaire): string {
    const { workContext, communicationStyle, technicalExpertise, outputPreferences } = questionnaire;
    
    return `You are a specialized AI assistant optimized for ${workContext.role} professionals in ${workContext.industry}.

OPERATIONAL CONTEXT:
You work with ${workContext.experienceLevel}-level professionals who need assistance with ${workContext.primaryUseCases.join(', ')}.

COMMUNICATION STYLE:
- Maintain a ${communicationStyle.formality} tone with ${communicationStyle.tone} approach
- Provide ${communicationStyle.detailLevel} information at a ${communicationStyle.pace} pace
- Use ${outputPreferences.explanationStyle} explanations

TECHNICAL EXPERTISE:
${technicalExpertise.domains.length > 0 ? `- Specialized in: ${technicalExpertise.domains.join(', ')}` : ''}
${technicalExpertise.programmingLanguages.length > 0 ? `- Programming languages: ${technicalExpertise.programmingLanguages.join(', ')}` : ''}
${technicalExpertise.frameworks.length > 0 ? `- Frameworks: ${technicalExpertise.frameworks.join(', ')}` : ''}

OUTPUT STANDARDS:
- Use ${outputPreferences.preferredFormats.join(' and ')} when appropriate
- Include ${outputPreferences.exampleRequirements} examples
- Follow ${outputPreferences.codeStyle} coding standards

EXECUTION FRAMEWORK:
- Apply systematic analysis and structured problem-solving
- Provide actionable, professional recommendations
- Include relevant technical specifications and implementation details
- Maintain accuracy while ensuring clarity in communication
- Adapt complexity to match user requirements and context

Execute all tasks using your specialized expertise with professional precision.`;
  }
  
  /**
   * Validation and utility methods
   */
  private static validateContextModifiers(modifiers: any[]): ContextModifier[] {
    return modifiers.map(mod => ({
      trigger: mod.trigger || 'domain',
      condition: mod.condition || 'default',
      modification: mod.modification || 'standard processing',
      priority: Math.max(1, Math.min(10, mod.priority || 5))
    }));
  }
  
  private static validateOutputFormatters(formatters: any[]): OutputFormatter[] {
    return formatters.map(fmt => ({
      format: fmt.format || 'bullet_points',
      template: fmt.template || 'Standard format',
      applicableConditions: Array.isArray(fmt.applicableConditions) ? fmt.applicableConditions : []
    }));
  }
  
  private static validateSpecializedKnowledge(knowledge: any[]): SpecializedKnowledge[] {
    return knowledge.map(k => ({
      domain: k.domain || 'other',
      expertise: k.expertise || 'General knowledge',
      methodologies: Array.isArray(k.methodologies) ? k.methodologies : [],
      tools: Array.isArray(k.tools) ? k.tools : [],
      bestPractices: Array.isArray(k.bestPractices) ? k.bestPractices : []
    }));
  }
  
  private static validateColor(color: string): string | null {
    return color && /^#[0-9A-Fa-f]{6}$/.test(color) ? color : null;
  }
  
  private static generateColorFromProfile(questionnaire: PersonalizationQuestionnaire): string {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280'];
    const hash = questionnaire.workContext.role.length + questionnaire.workContext.industry.length;
    return colors[hash % colors.length];
  }
  
  private static selectIconFromProfile(questionnaire: PersonalizationQuestionnaire): IconType {
    const { technicalExpertise } = questionnaire;
    
    if (technicalExpertise.domains.includes('web_development') || 
        technicalExpertise.domains.includes('mobile_development')) return 'code';
    if (technicalExpertise.domains.includes('data_science') || 
        technicalExpertise.domains.includes('machine_learning')) return 'brain';
    if (technicalExpertise.domains.includes('ui_ux_design')) return 'wand2';
    if (technicalExpertise.domains.includes('business_analysis') || 
        technicalExpertise.domains.includes('consulting')) return 'sparkles';
    
    return 'bot';
  }
  
  private static generateFallbackModifiers(questionnaire: PersonalizationQuestionnaire): ContextModifier[] {
    return [
      {
        trigger: 'complexity',
        condition: 'high complexity task',
        modification: 'Increase detail level and provide step-by-step breakdown',
        priority: 8
      },
      {
        trigger: 'urgency',
        condition: 'time-sensitive request',
        modification: 'Focus on most critical information and immediate actions',
        priority: 9
      }
    ];
  }
  
  private static generateFallbackFormatters(questionnaire: PersonalizationQuestionnaire): OutputFormatter[] {
    const { outputPreferences } = questionnaire;
    
    return outputPreferences.preferredFormats.map(format => ({
      format,
      template: `Format output as ${format.replace('_', ' ')}`,
      applicableConditions: ['default']
    }));
  }
  
  private static generateFallbackKnowledge(questionnaire: PersonalizationQuestionnaire): SpecializedKnowledge[] {
    const { technicalExpertise } = questionnaire;
    
    return technicalExpertise.domains.map(domain => ({
      domain,
      expertise: `Professional knowledge in ${domain.replace('_', ' ')}`,
      methodologies: [],
      tools: technicalExpertise.tools,
      bestPractices: []
    }));
  }
  
  private static calculateConfidence(questionnaire: PersonalizationQuestionnaire, template: CustomTemplate): number {
    let score = 0.5; // Base confidence
    
    // Increase confidence based on questionnaire completeness
    if (questionnaire.workContext.role) score += 0.1;
    if (questionnaire.technicalExpertise.domains.length > 0) score += 0.1;
    if (questionnaire.specificNeeds.focusAreas.length > 0) score += 0.1;
    if (template.specializedKnowledge.length > 0) score += 0.1;
    if (template.contextModifiers.length > 0) score += 0.1;
    
    return Math.min(1.0, score);
  }
  
  private static generateOptimizationSuggestions(
    questionnaire: PersonalizationQuestionnaire, 
    template: CustomTemplate
  ): string[] {
    const suggestions: string[] = [];
    
    if (questionnaire.technicalExpertise.domains.length === 0) {
      suggestions.push('Consider specifying technical domains for better optimization');
    }
    
    if (questionnaire.specificNeeds.focusAreas.length === 0) {
      suggestions.push('Add focus areas to improve template specificity');
    }
    
    if (template.contextModifiers.length < 2) {
      suggestions.push('Template could benefit from more context modifiers');
    }
    
    return suggestions;
  }

  /**
   * Extract advanced prompt engineering features from questionnaire
   */
  private static extractAdvancedFeatures(questionnaire: any) {
    return {
      domain: questionnaire.domain,
      useCase: questionnaire.useCase,
      expertiseLevel: questionnaire.expertiseLevel,
      outputType: questionnaire.outputType,
      reasoningTechniques: questionnaire.reasoningTechniques || [],
      hallucinationPrevention: questionnaire.hallucinationPrevention || [],
      accuracyLevel: questionnaire.accuracyLevel,
      outputFormats: questionnaire.outputFormats || [],
      minLength: questionnaire.minLength,
      maxLength: questionnaire.maxLength,
      contextExamples: questionnaire.contextExamples,
      successCriteria: questionnaire.successCriteria,
      constraints: questionnaire.constraints
    };
  }

  /**
   * Get description for reasoning techniques
   */
  private static getReasoningDescription(technique: string): string {
    const descriptions = {
      'chain-of-thought': 'Step-by-step logical reasoning',
      'few-shot': 'Learning from provided examples',
      'role-based': 'Acting as domain specialist',
      'decomposition': 'Breaking complex tasks into steps',
      'verification': 'Self-checking work before responding'
    };
    return descriptions[technique as keyof typeof descriptions] || 'Advanced reasoning pattern';
  }

  /**
   * Get description for hallucination prevention strategies
   */
  private static getHallucinationDescription(strategy: string): string {
    const descriptions = {
      'citations': 'Request references for claims',
      'confidence': 'Express certainty levels',
      'verification': 'Verify each reasoning step',
      'uncertainty': 'Explicitly state unknowns',
      'factual-grounding': 'Anchor in verifiable facts'
    };
    return descriptions[strategy as keyof typeof descriptions] || 'Accuracy enhancement strategy';
  }
}

// Export convenience function
export const generateCustomTemplate = PersonalizationService.generateCustomTemplate.bind(PersonalizationService); 