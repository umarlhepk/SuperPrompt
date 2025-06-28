// Import types from personas store
import type { IconType } from './store/usePersonasStore';

// Core authentication types
export interface GoogleUserInfo {
  id: string;
  email: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  verified_email: boolean;
}

export interface DatabaseUser {
  id: string;
  customer_id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  google_id: string;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: DatabaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthSession {
  user: DatabaseUser;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

export type AuthEventType = 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED' | 'ERROR';

export interface AuthEvent {
  type: AuthEventType;
  session?: AuthSession;
  error?: string;
}

// ===== PERSONALIZATION PIPELINE TYPES =====

export interface PersonalizationQuestionnaire {
  id: string;
  timestamp: number;
  
  // Work Context
  workContext: {
    role: string;
    industry: string;
    primaryUseCases: string[];
    experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    teamSize?: 'individual' | 'small' | 'medium' | 'large';
  };
  
  // Communication Style
  communicationStyle: {
    formality: 'very_casual' | 'casual' | 'professional' | 'formal' | 'very_formal';
    detailLevel: 'minimal' | 'concise' | 'balanced' | 'detailed' | 'comprehensive';
    tone: 'friendly' | 'neutral' | 'authoritative' | 'encouraging' | 'analytical';
    pace: 'quick' | 'moderate' | 'thorough' | 'methodical';
  };
  
  // Technical Expertise
  technicalExpertise: {
    domains: TechnicalDomain[];
    programmingLanguages: string[];
    frameworks: string[];
    tools: string[];
    certifications: string[];
  };
  
  // Output Preferences
  outputPreferences: {
    preferredFormats: OutputFormat[];
    exampleRequirements: 'none' | 'basic' | 'detailed' | 'comprehensive';
    codeStyle: 'minimal' | 'commented' | 'verbose' | 'production_ready';
    explanationStyle: 'step_by_step' | 'conceptual' | 'practical' | 'theoretical';
  };
  
  // Specific Needs
  specificNeeds: {
    constraints: string[];
    focusAreas: string[];
    avoidanceTopics: string[];
    customRequirements: string;
    timeConstraints: 'immediate' | 'quick' | 'standard' | 'thorough';
    qualityRequirements: 'basic' | 'standard' | 'high' | 'critical';
  };
}

export type TechnicalDomain = 
  | 'web_development'
  | 'mobile_development'
  | 'data_science'
  | 'machine_learning'
  | 'devops'
  | 'cybersecurity'
  | 'cloud_computing'
  | 'database_design'
  | 'system_architecture'
  | 'ui_ux_design'
  | 'product_management'
  | 'business_analysis'
  | 'marketing'
  | 'finance'
  | 'operations'
  | 'consulting'
  | 'education'
  | 'research'
  | 'other';

export type OutputFormat = 
  | 'bullet_points'
  | 'numbered_lists'
  | 'paragraphs'
  | 'code_blocks'
  | 'tables'
  | 'diagrams'
  | 'flowcharts'
  | 'step_by_step'
  | 'comparison_charts'
  | 'executive_summary';

export interface CustomTemplate {
  id: string;
  name: string;
  description: string;
  category: 'custom' | 'auto_detect' | 'default';
  createdAt: number;
  lastUsed?: number;
  usageCount: number;
  
  // Generated from questionnaire
  basePrompt: string;
  contextModifiers: ContextModifier[];
  outputFormatters: OutputFormatter[];
  specializedKnowledge: SpecializedKnowledge[];
  
  // Visual identity
  icon: IconType;
  color: string;
  
  // Questionnaire source (if generated from questionnaire)
  sourceQuestionnaire?: string; // questionnaire ID
  
  // Performance metrics
  metrics?: {
    satisfactionRating?: number;
    refinementCount: number;
    successRate?: number;
  };
}

export interface ContextModifier {
  trigger: 'domain' | 'complexity' | 'urgency' | 'audience' | 'format';
  condition: string;
  modification: string;
  priority: number;
}

export interface OutputFormatter {
  format: OutputFormat;
  template: string;
  applicableConditions: string[];
}

export interface SpecializedKnowledge {
  domain: TechnicalDomain;
  expertise: string;
  methodologies: string[];
  tools: string[];
  bestPractices: string[];
}

// Enhanced PersonaType with custom template support
export interface EnhancedPersonaType {
  id: string;
  name: string;
  prompt: string;
  icon: IconType;
  color: string;
  category: 'default' | 'custom' | 'auto_detect';
  
  // Custom template data (if applicable)
  customTemplate?: CustomTemplate;
  
  // Performance tracking
  metrics?: {
    usageCount: number;
    lastUsed?: number;
    satisfactionRating?: number;
    refinementSuccessRate?: number;
  };
}

// Questionnaire progress tracking
export interface QuestionnaireProgress {
  currentStep: number;
  totalSteps: number;
  completedSections: string[];
  responses: Partial<PersonalizationQuestionnaire>;
  startedAt: number;
  estimatedTimeRemaining?: number;
}

// Template generation request
export interface TemplateGenerationRequest {
  questionnaire: PersonalizationQuestionnaire;
  additionalContext?: string;
  generationOptions: {
    complexity: 'basic' | 'intermediate' | 'advanced';
    optimization: 'speed' | 'quality' | 'balance';
    adaptability: 'static' | 'dynamic' | 'self_learning';
  };
}

export interface TemplateGenerationResponse {
  success: boolean;
  template?: CustomTemplate;
  error?: string;
  processingTime: number;
  confidence: number;
  suggestions?: string[];
} 