/**
 * Template Demonstration
 * 
 * This file demonstrates how to use the advanced AI operational templates
 * with practical examples and use cases.
 */

import {
  selectOptimalTemplate,
  createOptimizedPrompt,
  taskOptimizationTemplate,
  advancedProcessingTemplate,
  metaCognitiveTemplate
} from './index';

/**
 * Example 1: Task Optimization Template
 * Best for: Standard task processing with optimized resource allocation
 */
export const demoTaskOptimization = () => {
  const input = "Create a TypeScript function that validates email addresses";
  
  // Automatic task classification
  const taskType = taskOptimizationTemplate.classifyTask(input);
  console.log('Classified as:', taskType.name);
  
  // Generate optimized prompt
  const optimizedPrompt = taskOptimizationTemplate.formatPrompt(input, taskType, {
    timeConstraint: 'medium',
    qualityRequirement: 'high',
    outputLength: 'comprehensive'
  });
  
  return {
    originalInput: input,
    taskType: taskType.name,
    optimizedPrompt
  };
};

/**
 * Example 2: Advanced Processing Template
 * Best for: Complex analysis requiring specific cognitive approaches
 */
export const demoAdvancedProcessing = () => {
  const input = "Analyze the causal relationships between remote work adoption and urban housing market changes";
  
  const context = {
    domain: 'economics',
    complexity: 8,
    timeConstraint: 'extended' as const,
    accuracyRequirement: 'verified' as const,
    stakeholderLevel: 'organization' as const
  };
  
  // Automatic mode selection
  const mode = advancedProcessingTemplate.selectOptimalMode(input, context);
  console.log('Selected processing mode:', mode.name);
  
  // Generate optimized prompt
  const optimizedPrompt = advancedProcessingTemplate.formatPrompt(input, context, mode);
  
  return {
    originalInput: input,
    processingMode: mode.name,
    cognitiveLoad: mode.cognitiveLoad,
    reasoningType: mode.reasoning,
    optimizedPrompt
  };
};

/**
 * Example 3: Meta-Cognitive Template
 * Best for: Complex scenarios requiring adaptive strategy adjustment
 */
export const demoMetaCognitive = () => {
  const input = "Design a comprehensive machine learning pipeline for predicting customer churn in a SaaS business";
  
  const context = {
    timeAvailable: 'abundant' as const,
    qualityRequired: 'critical' as const,
    domainFamiliarity: 'expert' as const,
    resourceAvailable: 'abundant' as const
  };
  
  const constraints = {
    maxIterations: 7,
    qualityThreshold: 0.9,
    resourceBudget: 150,
    timeLimit: '2 hours'
  };
  
  // Automatic strategy selection
  const strategy = metaCognitiveTemplate.selectInitialStrategy(input, context);
  console.log('Selected initial strategy:', strategy.name);
  
  // Generate optimized prompt
  const optimizedPrompt = metaCognitiveTemplate.formatPrompt(input, strategy, constraints);
  
  return {
    originalInput: input,
    initialStrategy: strategy.name,
    resourceCost: strategy.resourceCost,
    qualityMetrics: strategy.qualityMetrics.map(m => m.name),
    optimizedPrompt
  };
};

/**
 * Example 4: Automatic Template Selection
 * Best for: When you want the system to choose the optimal template
 */
export const demoAutomaticSelection = () => {
  const examples = [
    {
      input: "Write a quick summary of quantum computing",
      requirements: {
        quality: 'standard' as const,
        speed: 'fast' as const,
        complexity: 'medium' as const,
        adaptability: 'none' as const
      }
    },
    {
      input: "Develop a comprehensive strategy for digital transformation in healthcare",
      requirements: {
        quality: 'critical' as const,
        speed: 'standard' as const,
        complexity: 'extreme' as const,
        adaptability: 'advanced' as const
      }
    },
    {
      input: "Explain neural networks to a beginner",
      requirements: {
        quality: 'high' as const,
        speed: 'standard' as const,
        complexity: 'high' as const,
        adaptability: 'basic' as const
      }
    }
  ];
  
  return examples.map(example => {
    const selection = selectOptimalTemplate(example.input, example.requirements);
    const optimizedPrompt = createOptimizedPrompt(
      example.input, 
      selection.template as 'task-optimization' | 'advanced-processing' | 'meta-cognitive'
    );
    
    return {
      originalInput: example.input,
      selectedTemplate: selection.template,
      requirements: example.requirements,
      optimizedPrompt: optimizedPrompt.substring(0, 200) + '...' // Truncated for demo
    };
  });
};

/**
 * Usage Examples for Different Scenarios
 */
export const usageExamples = {
  // Quick task processing
  simpleTask: () => createOptimizedPrompt(
    "Convert this data to JSON format",
    'task-optimization'
  ),
  
  // Complex analysis
  complexAnalysis: () => createOptimizedPrompt(
    "Analyze the long-term implications of AI on employment markets",
    'advanced-processing',
    {
      context: {
        domain: 'economics',
        complexity: 7,
        timeConstraint: 'extended',
        accuracyRequirement: 'verified',
        stakeholderLevel: 'public'
      }
    }
  ),
  
  // Adaptive processing
  adaptiveTask: () => createOptimizedPrompt(
    "Create an innovative solution for reducing food waste in restaurants",
    'meta-cognitive',
    {
      context: {
        timeAvailable: 'moderate',
        qualityRequired: 'high',
        domainFamiliarity: 'familiar',
        resourceAvailable: 'moderate'
      },
      constraints: {
        maxIterations: 5,
        qualityThreshold: 0.85,
        resourceBudget: 100
      }
    }
  )
};

/**
 * Performance Comparison Demo
 * Shows how different templates handle the same input
 */
export const performanceComparison = (input: string) => {
  const results = {
    taskOptimization: {
      template: 'task-optimization',
      prompt: createOptimizedPrompt(input, 'task-optimization'),
      focus: 'Resource efficiency and task classification'
    },
    advancedProcessing: {
      template: 'advanced-processing',
      prompt: createOptimizedPrompt(input, 'advanced-processing'),
      focus: 'Cognitive load optimization and reasoning selection'
    },
    metaCognitive: {
      template: 'meta-cognitive',
      prompt: createOptimizedPrompt(input, 'meta-cognitive'),
      focus: 'Adaptive strategy and self-monitoring'
    }
  };
  
  return results;
};

/**
 * Run all demonstrations
 */
export const runAllDemos = () => {
  console.log('=== AI Operational Templates Demo ===\n');
  
  console.log('1. Task Optimization Demo:');
  console.log(demoTaskOptimization());
  
  console.log('\n2. Advanced Processing Demo:');
  console.log(demoAdvancedProcessing());
  
  console.log('\n3. Meta-Cognitive Demo:');
  console.log(demoMetaCognitive());
  
  console.log('\n4. Automatic Selection Demo:');
  console.log(demoAutomaticSelection());
  
  console.log('\n5. Performance Comparison:');
  console.log(performanceComparison("Optimize database queries for a high-traffic e-commerce platform"));
}; 