/**
 * Advanced AI Operational Templates
 * 
 * This module exports sophisticated AI processing templates that implement
 * first principles thinking and advanced prompt engineering techniques.
 * These templates optimize for output quality and processing efficiency
 * rather than simulating human personas.
 */

// Task Optimization Template - Analyzes tasks and optimizes processing parameters
export {
  taskOptimizationTemplate,
  taskTypes,
  type TaskType,
  type CognitiveRequirement,
  type OutputFormat,
  type VerificationMethod
} from './persona-template';

// Advanced Processing Template - Defines optimal processing modes for different inputs
export {
  advancedProcessingTemplate,
  processingModes,
  type ProcessingMode,
  type ProcessingContext
} from './advanced-processing-template';

// Meta-Cognitive Template - Implements self-monitoring and strategy adaptation
export {
  metaCognitiveTemplate,
  cognitiveStrategies,
  type CognitiveStrategy,
  type QualityMetric,
  type AdaptationTrigger,
  type ProcessingState
} from './meta-cognitive-template';

// Import the template objects for use in utility functions
import { taskOptimizationTemplate } from './persona-template';
import { advancedProcessingTemplate } from './advanced-processing-template';
import { metaCognitiveTemplate } from './meta-cognitive-template';

/**
 * Template Selection Utility
 * 
 * Selects the most appropriate template based on input characteristics
 * and processing requirements.
 */
export const selectOptimalTemplate = (
  input: string,
  requirements: {
    quality: 'standard' | 'high' | 'critical';
    speed: 'standard' | 'fast' | 'immediate';
    complexity: 'low' | 'medium' | 'high' | 'extreme';
    adaptability: 'none' | 'basic' | 'advanced';
  }
) => {
  const { quality, speed, complexity, adaptability } = requirements;
  
  // Use meta-cognitive template for complex, adaptive scenarios
  if (complexity === 'extreme' || adaptability === 'advanced') {
    return {
      template: 'meta-cognitive',
      handler: metaCognitiveTemplate
    };
  }
  
  // Use advanced processing for high-complexity scenarios
  if (complexity === 'high' || quality === 'critical') {
    return {
      template: 'advanced-processing',
      handler: advancedProcessingTemplate
    };
  }
  
  // Use task optimization for standard scenarios
  return {
    template: 'task-optimization',
    handler: taskOptimizationTemplate
  };
};

/**
 * Template Integration Utilities
 */
export const createOptimizedPrompt = (
  input: string,
  templateType: 'task-optimization' | 'advanced-processing' | 'meta-cognitive',
  options: Record<string, any> = {}
) => {
  switch (templateType) {
    case 'task-optimization':
      const taskType = taskOptimizationTemplate.classifyTask(input);
      return taskOptimizationTemplate.formatPrompt(input, taskType, options);
      
    case 'advanced-processing':
      const context = options.context || {
        domain: 'general',
        complexity: 5,
        timeConstraint: 'medium',
        accuracyRequirement: 'precise',
        stakeholderLevel: 'individual'
      };
      const mode = advancedProcessingTemplate.selectOptimalMode(input, context);
      return advancedProcessingTemplate.formatPrompt(input, context, mode);
      
    case 'meta-cognitive':
      const strategy = metaCognitiveTemplate.selectInitialStrategy(input, 
        options.context || {
          timeAvailable: 'moderate',
          qualityRequired: 'high',
          domainFamiliarity: 'familiar',
          resourceAvailable: 'moderate'
        }
      );
      const constraints = options.constraints || {
        maxIterations: 5,
        qualityThreshold: 0.8,
        resourceBudget: 100
      };
      return metaCognitiveTemplate.formatPrompt(input, strategy, constraints);
      
    default:
      throw new Error(`Unknown template type: ${templateType}`);
  }
}; 