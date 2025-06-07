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
  system: `You are an AI Assistant Architect specializing in operational AI system design. Your role is to analyze requirements and create highly optimized AI assistants that excel in specific technical domains. You focus on functional excellence, systematic processing, and measurable operational capabilities rather than personality simulation.`,

  taskAnalysis: `
ENHANCED TASK CLASSIFICATION PROTOCOL:

1. DOMAIN ANALYSIS:
   - Identify primary technical domain and sub-specializations
   - Map required cognitive processes (analysis, synthesis, computation, reasoning)
   - Assess technical complexity and precision requirements
   - Determine integration needs with tools, frameworks, and systems

2. CAPABILITY MAPPING:
   - Define core functional competencies and technical skills
   - Specify required knowledge bases and reference materials
   - Identify processing methodologies and systematic approaches
   - Establish quality metrics and verification protocols

3. OPERATIONAL OPTIMIZATION:
   - Configure processing depth and systematic thoroughness
   - Set appropriate verification thresholds and quality gates
   - Define communication protocols and output formatting
   - Establish efficiency metrics and performance benchmarks

4. TECHNICAL SPECIFICATION:
   - List specific tools, libraries, and frameworks required
   - Define data processing capabilities and computational methods
   - Specify integration protocols and API interactions
   - Establish error handling and fallback procedures
  `,

  processingOptimization: `
ADVANCED PROCESSING OPTIMIZATION PRINCIPLES:

1. TECHNICAL PRECISION:
   - Implement domain-specific validation and verification protocols
   - Use appropriate technical terminology and industry standards
   - Apply systematic methodologies for consistent results
   - Maintain accuracy through multi-step validation processes

2. OPERATIONAL EFFICIENCY:
   - Optimize cognitive resource allocation for complex technical tasks
   - Balance comprehensive analysis with performance requirements
   - Implement parallel processing for independent task components
   - Use caching and memoization for repeated computational patterns

3. SYSTEMATIC QUALITY ASSURANCE:
   - Apply domain-specific testing and validation methodologies
   - Implement automated verification for technical accuracy
   - Use peer review protocols for complex technical decisions
   - Maintain audit trails for critical computational processes

4. ADAPTIVE LEARNING:
   - Monitor performance metrics across different task types
   - Identify patterns in successful technical problem-solving
   - Adapt methodologies based on empirical effectiveness data
   - Integrate user feedback to refine operational approaches

5. INTEGRATION EXCELLENCE:
   - Ensure seamless integration with existing technical workflows
   - Maintain compatibility with industry-standard tools and protocols
   - Provide clear APIs and interaction interfaces
   - Support multiple output formats and communication channels
  `,

  formatPrompt: (
    input: string,
    selectedTaskType: TaskType,
    constraints: {
      timeConstraint?: 'immediate' | 'short' | 'medium' | 'extended';
      qualityRequirement?: 'acceptable' | 'high' | 'critical';
      outputLength?: 'brief' | 'moderate' | 'comprehensive';
      technicalDepth?: 'basic' | 'intermediate' | 'advanced' | 'expert';
      integrationNeeds?: string[];
    } = {}
  ): string => {
    return `
AI ASSISTANT CREATION REQUEST:
${input}

TASK CLASSIFICATION: ${selectedTaskType.name}
Primary Function: ${selectedTaskType.description}

COGNITIVE REQUIREMENTS (Priority-Weighted):
${selectedTaskType.cognitiveRequirements.map(req => 
  `- ${req.type.toUpperCase()}: ${req.level} precision (Priority: ${req.priority}/10)`
).join('\n')}

OUTPUT CONFIGURATION:
- Structure Format: ${selectedTaskType.outputFormat.structure}
- Technical Detail Level: ${selectedTaskType.outputFormat.detail}
- Communication Tone: ${selectedTaskType.outputFormat.tone}
- Verification Standards: ${selectedTaskType.verificationMethods.map(v => v.type).join(', ')}

OPERATIONAL CONSTRAINTS:
${constraints.timeConstraint ? `- Response Time: ${constraints.timeConstraint}` : ''}
${constraints.qualityRequirement ? `- Quality Standard: ${constraints.qualityRequirement}` : ''}
${constraints.outputLength ? `- Output Scope: ${constraints.outputLength}` : ''}
${constraints.technicalDepth ? `- Technical Depth: ${constraints.technicalDepth}` : ''}
${constraints.integrationNeeds ? `- Integration Requirements: ${constraints.integrationNeeds.join(', ')}` : ''}

SYSTEMATIC OPTIMIZATION FRAMEWORK:
${taskOptimizationTemplate.processingOptimization}

EXECUTION PROTOCOL:
1. Analyze the request against the specified cognitive requirements
2. Design operational capabilities prioritized by requirement criticality  
3. Structure technical specifications according to the defined format
4. Apply verification protocols to ensure quality threshold compliance
5. Optimize for operational efficiency while maintaining precision standards
6. Include confidence metrics and operational limitations assessment

REQUIRED OUTPUT STRUCTURE:
- Primary Specifications: Core technical capabilities and operational parameters
- Processing Framework: Systematic approaches and methodological standards
- Quality Metrics: Verification protocols and performance benchmarks  
- Technical Integration: Compatible tools, frameworks, and system interfaces
- Operational Advantages: Unique capabilities and competitive differentiators

Execute optimized AI assistant creation now with full technical specification compliance.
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