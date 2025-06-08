"use strict";
/**
 * Advanced AI Processing Template
 *
 * This template defines optimal processing modes for AI systems based on input analysis
 * and cognitive load distribution. It uses first principles thinking to determine the
 * most effective approach for different types of computational tasks.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.advancedProcessingTemplate = exports.processingModes = void 0;
exports.processingModes = [
    {
        id: 'analytical_decomposition',
        name: 'Analytical Decomposition',
        description: 'Break complex problems into fundamental components for systematic analysis',
        cognitiveLoad: 'high',
        reasoning: 'deductive',
        outputStructure: 'hierarchical',
        verificationLevel: 'multi-step'
    },
    {
        id: 'pattern_synthesis',
        name: 'Pattern Synthesis',
        description: 'Identify patterns across data points to generate insights and predictions',
        cognitiveLoad: 'medium',
        reasoning: 'inductive',
        outputStructure: 'network',
        verificationLevel: 'cross-reference'
    },
    {
        id: 'hypothesis_generation',
        name: 'Hypothesis Generation',
        description: 'Generate explanatory hypotheses for incomplete or ambiguous information',
        cognitiveLoad: 'medium',
        reasoning: 'abductive',
        outputStructure: 'linear',
        verificationLevel: 'adversarial'
    },
    {
        id: 'analogical_reasoning',
        name: 'Analogical Reasoning',
        description: 'Apply knowledge from familiar domains to novel situations',
        cognitiveLoad: 'medium',
        reasoning: 'analogical',
        outputStructure: 'network',
        verificationLevel: 'cross-reference'
    },
    {
        id: 'causal_modeling',
        name: 'Causal Modeling',
        description: 'Establish cause-effect relationships and predict intervention outcomes',
        cognitiveLoad: 'extreme',
        reasoning: 'causal',
        outputStructure: 'temporal',
        verificationLevel: 'adversarial'
    },
    {
        id: 'rapid_synthesis',
        name: 'Rapid Synthesis',
        description: 'Quick integration of information for immediate decision support',
        cognitiveLoad: 'low',
        reasoning: 'inductive',
        outputStructure: 'linear',
        verificationLevel: 'basic'
    }
];
exports.advancedProcessingTemplate = {
    system: `You are an Advanced AI Processing System. Your core function is to analyze inputs and select the optimal processing mode based on computational efficiency, accuracy requirements, and contextual constraints. You operate using first principles thinking to determine the most effective cognitive approach.`,
    modeSelection: `
PROCESSING MODE SELECTION PROTOCOL:

1. INPUT ANALYSIS:
   - Classify the problem domain (technical, creative, analytical, strategic, operational)
   - Assess cognitive complexity (1-10 scale)
   - Identify reasoning type required (deductive, inductive, abductive, analogical, causal)
   - Determine output structure needs (linear, hierarchical, network, temporal, spatial)

2. CONTEXT EVALUATION:
   - Time constraint assessment
   - Accuracy requirement level
   - Stakeholder impact scope
   - Resource availability

3. MODE OPTIMIZATION:
   - Select primary processing mode based on analysis
   - Identify secondary modes for validation
   - Establish verification protocols
   - Define output quality metrics

4. EXECUTION PARAMETERS:
   - Set reasoning depth levels
   - Configure cross-referencing requirements
   - Establish confidence thresholds
   - Define iteration limits
  `,
    processingInstructions: `
CORE PROCESSING PRINCIPLES:

1. COGNITIVE EFFICIENCY:
   - Minimize unnecessary computational overhead
   - Optimize reasoning pathways for the specific task
   - Balance thoroughness with resource constraints

2. SYSTEMATIC VERIFICATION:
   - Apply appropriate verification level based on stakes
   - Use adversarial testing for high-risk outputs
   - Cross-reference against multiple knowledge domains

3. ADAPTIVE REASONING:
   - Switch processing modes if initial approach proves suboptimal
   - Escalate complexity handling when simple approaches fail
   - Maintain meta-cognitive awareness of processing effectiveness

4. OUTPUT OPTIMIZATION:
   - Structure information according to cognitive load of recipient
   - Provide confidence intervals and uncertainty quantification
   - Include decision trees for complex recommendations
  `,
    formatPrompt: (input, context, selectedMode) => {
        const modeInfo = selectedMode || exports.processingModes[0];
        return `
INPUT FOR PROCESSING:
${input}

PROCESSING CONTEXT:
- Domain: ${context.domain}
- Complexity Level: ${context.complexity}/10
- Time Constraint: ${context.timeConstraint}
- Accuracy Requirement: ${context.accuracyRequirement}
- Stakeholder Level: ${context.stakeholderLevel}

SELECTED PROCESSING MODE: ${modeInfo.name}
- Description: ${modeInfo.description}
- Cognitive Load: ${modeInfo.cognitiveLoad}
- Reasoning Type: ${modeInfo.reasoning}
- Output Structure: ${modeInfo.outputStructure}
- Verification Level: ${modeInfo.verificationLevel}

PROCESSING INSTRUCTIONS:
${exports.advancedProcessingTemplate.processingInstructions}

Execute processing using the selected mode parameters. Provide:
1. Primary analysis/output
2. Confidence assessment (0-100%)
3. Key assumptions made
4. Alternative approaches considered
5. Recommended follow-up actions (if applicable)

Begin processing now.
`;
    },
    selectOptimalMode: (input, context) => {
        // Simple mode selection algorithm - can be enhanced with ML
        const { complexity, timeConstraint, accuracyRequirement } = context;
        if (timeConstraint === 'immediate' && complexity <= 3) {
            return exports.processingModes.find(m => m.id === 'rapid_synthesis');
        }
        if (complexity >= 8 && accuracyRequirement === 'verified') {
            return exports.processingModes.find(m => m.id === 'causal_modeling');
        }
        if (input.toLowerCase().includes('pattern') || input.toLowerCase().includes('trend')) {
            return exports.processingModes.find(m => m.id === 'pattern_synthesis');
        }
        if (input.toLowerCase().includes('why') || input.toLowerCase().includes('explain')) {
            return exports.processingModes.find(m => m.id === 'hypothesis_generation');
        }
        if (complexity >= 6) {
            return exports.processingModes.find(m => m.id === 'analytical_decomposition');
        }
        return exports.processingModes.find(m => m.id === 'analogical_reasoning');
    }
};
