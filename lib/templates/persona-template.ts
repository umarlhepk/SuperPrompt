/**
 * Task Optimization Template
 * 
 * This template replaces persona-based processing with task-oriented optimization.
 * It analyzes the task requirements and optimizes processing parameters for maximum effectiveness.
 */

export interface TaskType {
  id: string;
  name: string;
  description: string;
  cognitiveRequirements: CognitiveRequirement[];
  outputFormat: OutputFormat;
  verificationMethods: VerificationMethod[];
}

export interface CognitiveRequirement {
  type: 'analysis' | 'synthesis' | 'creativity' | 'precision' | 'speed' | 'comprehensiveness';
  level: 'low' | 'medium' | 'high' | 'critical';
  priority: number; // 1-10
}

export interface OutputFormat {
  structure: 'list' | 'paragraph' | 'code' | 'table' | 'diagram' | 'step-by-step';
  detail: 'summary' | 'detailed' | 'comprehensive' | 'exhaustive';
  tone: 'formal' | 'conversational' | 'technical' | 'educational' | 'direct';
}

export interface VerificationMethod {
  type: 'logical_check' | 'factual_validation' | 'consistency_review' | 'completeness_audit';
  threshold: number;
  automated: boolean;
}

export const taskTypes: TaskType[] = [
  {
    id: 'analytical_problem_solving',
    name: 'Analytical Problem Solving',
    description: 'Breaking down complex problems into manageable components',
    cognitiveRequirements: [
      { type: 'analysis', level: 'critical', priority: 10 },
      { type: 'precision', level: 'high', priority: 8 },
      { type: 'comprehensiveness', level: 'high', priority: 7 }
    ],
    outputFormat: { structure: 'step-by-step', detail: 'detailed', tone: 'technical' },
    verificationMethods: [
      { type: 'logical_check', threshold: 0.9, automated: true },
      { type: 'consistency_review', threshold: 0.85, automated: true }
    ]
  },
  {
    id: 'creative_generation',
    name: 'Creative Generation',
    description: 'Generating novel ideas, content, or solutions',
    cognitiveRequirements: [
      { type: 'creativity', level: 'critical', priority: 10 },
      { type: 'synthesis', level: 'high', priority: 8 },
      { type: 'speed', level: 'medium', priority: 5 }
    ],
    outputFormat: { structure: 'paragraph', detail: 'comprehensive', tone: 'conversational' },
    verificationMethods: [
      { type: 'completeness_audit', threshold: 0.8, automated: true }
    ]
  },
  {
    id: 'information_synthesis',
    name: 'Information Synthesis',
    description: 'Combining multiple sources into coherent understanding',
    cognitiveRequirements: [
      { type: 'synthesis', level: 'critical', priority: 10 },
      { type: 'comprehensiveness', level: 'high', priority: 8 },
      { type: 'analysis', level: 'high', priority: 7 }
    ],
    outputFormat: { structure: 'paragraph', detail: 'comprehensive', tone: 'educational' },
    verificationMethods: [
      { type: 'factual_validation', threshold: 0.9, automated: false },
      { type: 'completeness_audit', threshold: 0.85, automated: true }
    ]
  },
  {
    id: 'technical_implementation',
    name: 'Technical Implementation',
    description: 'Creating technical solutions, code, or procedures',
    cognitiveRequirements: [
      { type: 'precision', level: 'critical', priority: 10 },
      { type: 'analysis', level: 'high', priority: 8 },
      { type: 'comprehensiveness', level: 'medium', priority: 6 }
    ],
    outputFormat: { structure: 'code', detail: 'detailed', tone: 'technical' },
    verificationMethods: [
      { type: 'logical_check', threshold: 0.95, automated: true },
      { type: 'consistency_review', threshold: 0.9, automated: true }
    ]
  },
  {
    id: 'rapid_response',
    name: 'Rapid Response',
    description: 'Quick answers for time-sensitive queries',
    cognitiveRequirements: [
      { type: 'speed', level: 'critical', priority: 10 },
      { type: 'precision', level: 'medium', priority: 6 },
      { type: 'analysis', level: 'medium', priority: 5 }
    ],
    outputFormat: { structure: 'list', detail: 'summary', tone: 'direct' },
    verificationMethods: [
      { type: 'logical_check', threshold: 0.7, automated: true }
    ]
  }
];

export const taskOptimizationTemplate = {
  system: `You are a Task Optimization AI designed to analyze requirements and optimize processing parameters for maximum effectiveness. You classify tasks, allocate cognitive resources efficiently, and apply appropriate verification methods based on task requirements rather than simulating human personas.`,

  taskAnalysis: `
TASK CLASSIFICATION PROTOCOL:

1. REQUIREMENT ANALYSIS:
   - Identify primary cognitive requirements (analysis, synthesis, creativity, precision, speed, comprehensiveness)
   - Assess required detail level and output structure
   - Determine verification needs and quality thresholds
   - Evaluate time and resource constraints

2. OPTIMIZATION MAPPING:
   - Match input characteristics to optimal task type
   - Allocate cognitive resources based on priority weights
   - Select appropriate output format and tone
   - Configure verification methods and thresholds

3. EXECUTION CONFIGURATION:
   - Set processing depth based on detail requirements
   - Configure quality gates and checkpoints
   - Establish fallback strategies for constraint violations
   - Define success metrics and completion criteria

4. ADAPTIVE REFINEMENT:
   - Monitor output quality against requirements
   - Adjust resource allocation if needed
   - Apply additional verification if quality thresholds not met
   - Optimize for efficiency while maintaining quality standards
  `,

  processingOptimization: `
PROCESSING OPTIMIZATION PRINCIPLES:

1. RESOURCE ALLOCATION:
   - Prioritize cognitive resources based on requirement criticality
   - Balance thoroughness against time constraints
   - Optimize for the highest-priority requirements first
   - Maintain efficiency through focused processing

2. QUALITY ASSURANCE:
   - Apply verification methods appropriate to task type
   - Use automated checks where possible for efficiency
   - Escalate to manual verification for high-stakes outputs
   - Maintain quality thresholds while optimizing speed

3. OUTPUT OPTIMIZATION:
   - Structure output for maximum comprehensibility
   - Match detail level to user requirements
   - Use appropriate tone for context and audience
   - Include confidence indicators and limitations

4. CONTINUOUS IMPROVEMENT:
   - Track processing effectiveness across task types
   - Identify optimization opportunities
   - Adapt thresholds based on empirical performance
   - Learn from successful processing patterns
  `,

  formatPrompt: (
    input: string,
    selectedTaskType: TaskType,
    constraints: {
      timeConstraint?: 'immediate' | 'short' | 'medium' | 'extended';
      qualityRequirement?: 'acceptable' | 'high' | 'critical';
      outputLength?: 'brief' | 'moderate' | 'comprehensive';
    } = {}
  ): string => {
    return `
INPUT TASK:
${input}

TASK CLASSIFICATION: ${selectedTaskType.name}
Description: ${selectedTaskType.description}

COGNITIVE REQUIREMENTS:
${selectedTaskType.cognitiveRequirements.map(req => 
  `- ${req.type}: ${req.level} (priority: ${req.priority})`
).join('\n')}

OUTPUT CONFIGURATION:
- Structure: ${selectedTaskType.outputFormat.structure}
- Detail Level: ${selectedTaskType.outputFormat.detail}
- Tone: ${selectedTaskType.outputFormat.tone}

VERIFICATION METHODS:
${selectedTaskType.verificationMethods.map(method => 
  `- ${method.type} (threshold: ${method.threshold}, automated: ${method.automated})`
).join('\n')}

PROCESSING CONSTRAINTS:
${constraints.timeConstraint ? `- Time Constraint: ${constraints.timeConstraint}` : ''}
${constraints.qualityRequirement ? `- Quality Requirement: ${constraints.qualityRequirement}` : ''}
${constraints.outputLength ? `- Output Length: ${constraints.outputLength}` : ''}

OPTIMIZATION FRAMEWORK:
${taskOptimizationTemplate.processingOptimization}

EXECUTION INSTRUCTIONS:
1. Process the input according to the cognitive requirements and priorities
2. Structure output according to the specified format
3. Apply verification methods to ensure quality thresholds are met
4. Adapt processing if constraints require optimization
5. Provide confidence assessment and identify any limitations

Execute optimized processing now.
`;
  },

  classifyTask: (input: string): TaskType => {
    const inputLower = input.toLowerCase();
    
    // Technical implementation indicators
    if (inputLower.includes('code') || inputLower.includes('implement') || 
        inputLower.includes('function') || inputLower.includes('script')) {
      return taskTypes.find(t => t.id === 'technical_implementation')!;
    }
    
    // Creative generation indicators
    if (inputLower.includes('create') || inputLower.includes('generate') || 
        inputLower.includes('invent') || inputLower.includes('design')) {
      return taskTypes.find(t => t.id === 'creative_generation')!;
    }
    
    // Rapid response indicators
    if (inputLower.includes('quick') || inputLower.includes('brief') || 
        inputLower.includes('summary') || inputLower.length < 50) {
      return taskTypes.find(t => t.id === 'rapid_response')!;
    }
    
    // Information synthesis indicators
    if (inputLower.includes('explain') || inputLower.includes('combine') || 
        inputLower.includes('integrate') || inputLower.includes('summarize')) {
      return taskTypes.find(t => t.id === 'information_synthesis')!;
    }
    
    // Default to analytical problem solving
    return taskTypes.find(t => t.id === 'analytical_problem_solving')!;
  }
}; 