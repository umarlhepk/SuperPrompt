"use strict";
/**
 * Advanced AI Operational Templates
 *
 * This module exports sophisticated AI processing templates that implement
 * first principles thinking and advanced prompt engineering techniques.
 * These templates optimize for output quality and processing efficiency
 * rather than simulating human personas.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOptimizedPrompt = exports.selectOptimalTemplate = exports.cognitiveStrategies = exports.metaCognitiveTemplate = exports.processingModes = exports.advancedProcessingTemplate = exports.taskTypes = exports.taskOptimizationTemplate = void 0;
// Task Optimization Template - Analyzes tasks and optimizes processing parameters
var persona_template_1 = require("./persona-template");
Object.defineProperty(exports, "taskOptimizationTemplate", { enumerable: true, get: function () { return persona_template_1.taskOptimizationTemplate; } });
Object.defineProperty(exports, "taskTypes", { enumerable: true, get: function () { return persona_template_1.taskTypes; } });
// Advanced Processing Template - Defines optimal processing modes for different inputs
var advanced_processing_template_1 = require("./advanced-processing-template");
Object.defineProperty(exports, "advancedProcessingTemplate", { enumerable: true, get: function () { return advanced_processing_template_1.advancedProcessingTemplate; } });
Object.defineProperty(exports, "processingModes", { enumerable: true, get: function () { return advanced_processing_template_1.processingModes; } });
// Meta-Cognitive Template - Implements self-monitoring and strategy adaptation
var meta_cognitive_template_1 = require("./meta-cognitive-template");
Object.defineProperty(exports, "metaCognitiveTemplate", { enumerable: true, get: function () { return meta_cognitive_template_1.metaCognitiveTemplate; } });
Object.defineProperty(exports, "cognitiveStrategies", { enumerable: true, get: function () { return meta_cognitive_template_1.cognitiveStrategies; } });
// Import the template objects for use in utility functions
const persona_template_2 = require("./persona-template");
const advanced_processing_template_2 = require("./advanced-processing-template");
const meta_cognitive_template_2 = require("./meta-cognitive-template");
/**
 * Template Selection Utility
 *
 * Selects the most appropriate template based on input characteristics
 * and processing requirements.
 */
const selectOptimalTemplate = (input, requirements) => {
    const { quality, speed, complexity, adaptability } = requirements;
    // Use meta-cognitive template for complex, adaptive scenarios
    if (complexity === 'extreme' || adaptability === 'advanced') {
        return {
            template: 'meta-cognitive',
            handler: meta_cognitive_template_2.metaCognitiveTemplate
        };
    }
    // Use advanced processing for high-complexity scenarios
    if (complexity === 'high' || quality === 'critical') {
        return {
            template: 'advanced-processing',
            handler: advanced_processing_template_2.advancedProcessingTemplate
        };
    }
    // Use task optimization for standard scenarios
    return {
        template: 'task-optimization',
        handler: persona_template_2.taskOptimizationTemplate
    };
};
exports.selectOptimalTemplate = selectOptimalTemplate;
/**
 * Template Integration Utilities
 */
const createOptimizedPrompt = (input, templateType, options = {}) => {
    switch (templateType) {
        case 'task-optimization':
            const taskType = persona_template_2.taskOptimizationTemplate.classifyTask(input);
            return persona_template_2.taskOptimizationTemplate.formatPrompt(input, taskType, options);
        case 'advanced-processing':
            const context = options.context || {
                domain: 'general',
                complexity: 5,
                timeConstraint: 'medium',
                accuracyRequirement: 'precise',
                stakeholderLevel: 'individual'
            };
            const mode = advanced_processing_template_2.advancedProcessingTemplate.selectOptimalMode(input, context);
            return advanced_processing_template_2.advancedProcessingTemplate.formatPrompt(input, context, mode);
        case 'meta-cognitive':
            const strategy = meta_cognitive_template_2.metaCognitiveTemplate.selectInitialStrategy(input, options.context || {
                timeAvailable: 'moderate',
                qualityRequired: 'high',
                domainFamiliarity: 'familiar',
                resourceAvailable: 'moderate'
            });
            const constraints = options.constraints || {
                maxIterations: 5,
                qualityThreshold: 0.8,
                resourceBudget: 100
            };
            return meta_cognitive_template_2.metaCognitiveTemplate.formatPrompt(input, strategy, constraints);
        default:
            throw new Error(`Unknown template type: ${templateType}`);
    }
};
exports.createOptimizedPrompt = createOptimizedPrompt;
