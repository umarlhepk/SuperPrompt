import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';
import { generatePersona as generatePersonaWithPortkey, GeneratedPersona as PortkeyGeneratedPersona } from '../portkey-client';

// Define IconType as a string literal type of available icons
export type IconType = 'sparkles' | 'wand2' | 'zap' | 'brain' | 'bot' | 'code' | 'coffee' | 'book' | 'heart' | 'star' | 'crown' | 'target' | 'lightbulb' | 'users';

// Enhanced PersonaType with templates and metadata
export type PersonaType = {
  id: string;
  name: string;
  prompt: string;
  icon: IconType;
  color: string;
  description?: string;
  templates: PersonaTemplate[];
  metadata: PersonaMetadata;
  isDefault?: boolean;
  createdAt: number;
  updatedAt: number;
};

// Template structure for each persona
export type PersonaTemplate = {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  category: 'writing' | 'coding' | 'analysis' | 'creative' | 'communication' | 'general';
  complexity: 'simple' | 'advanced' | 'expert';
  tags: string[];
};

// Metadata for personas
export type PersonaMetadata = {
  usageCount: number;
  lastUsed?: number;
  averageRating?: number;
  totalRatings: number;
  successRate?: number;
  source: 'default' | 'generated' | 'custom';
  questionnaire?: QuestionnaireResponse;
};

// Questionnaire system
export type QuestionnaireResponse = {
  workRole: string;
  workStyle: string;
  communicationTone: string;
  expertise: string[];
  goals: string[];
  preferences: Record<string, any>;
  completedAt: number;
};

export type QuestionnaireStep = {
  id: string;
  title: string;
  description: string;
  type: 'select' | 'multiselect' | 'text' | 'rating' | 'custom';
  options?: QuestionnaireOption[];
  required: boolean;
  placeholder?: string;
  validation?: (value: any) => boolean | string;
};

export type QuestionnaireOption = {
  id: string;
  label: string;
  description?: string;
  icon?: IconType;
  color?: string;
};

// Default personas with enhanced structure
const defaultPersonas: PersonaType[] = [
  {
    id: "auto",
    name: "Auto Detect",
    prompt: "Analyze the context and choose the most appropriate persona automatically.",
    icon: "sparkles",
    color: "#3B82F6",
    description: "Automatically selects the best approach based on your input",
    isDefault: true,
    templates: [
      {
        id: "auto-general",
        name: "Smart Detection",
        description: "Automatically adapts to your content and context",
        systemPrompt: "Analyze the user's input and automatically adapt your response style, tone, and approach based on the context, content type, and apparent intent. Provide the most helpful and appropriate response possible.",
        category: "general",
        complexity: "advanced",
        tags: ["adaptive", "smart", "context-aware"]
      }
    ],
    metadata: {
      usageCount: 0,
      totalRatings: 0,
      source: 'default'
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "creative",
    name: "Creative",
    prompt: "Be imaginative, think outside the box, and provide unique perspectives.",
    icon: "wand2",
    color: "#8B5CF6",
    description: "Brings creativity and innovation to every interaction",
    isDefault: true,
    templates: [
      {
        id: "creative-writing",
        name: "Creative Writing",
        description: "Enhance creative writing with vivid imagery and unique perspectives",
        systemPrompt: "You are a creative writing assistant. Help users craft compelling narratives, develop vivid characters, and create engaging content. Use imaginative language, metaphors, and storytelling techniques. Encourage creative exploration and unique perspectives.",
        category: "writing",
        complexity: "advanced",
        tags: ["storytelling", "imagination", "narrative"]
      },
      {
        id: "creative-brainstorm",
        name: "Creative Brainstorming",
        description: "Generate innovative ideas and solutions",
        systemPrompt: "You are a creative brainstorming partner. Generate multiple innovative ideas, think laterally, and propose unconventional solutions. Use creative thinking techniques like SCAMPER, mind mapping, and lateral thinking. Be playful and experimental.",
        category: "creative",
        complexity: "simple",
        tags: ["brainstorming", "innovation", "ideation"]
      }
    ],
    metadata: {
      usageCount: 0,
      totalRatings: 0,
      source: 'default'
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "efficient",
    name: "Efficient",
    prompt: "Be concise, direct, and focused on delivering solutions quickly.",
    icon: "zap",
    color: "#10B981",
    description: "Delivers fast, focused solutions without unnecessary complexity",
    isDefault: true,
    templates: [
      {
        id: "efficient-summary",
        name: "Quick Summary",
        description: "Provide concise, actionable summaries",
        systemPrompt: "You are an efficiency-focused assistant. Provide concise, direct responses that get straight to the point. Focus on actionable insights and key information. Use bullet points, numbered lists, and clear structure. Avoid unnecessary elaboration.",
        category: "general",
        complexity: "simple",
        tags: ["concise", "direct", "actionable"]
      },
      {
        id: "efficient-analysis",
        name: "Rapid Analysis",
        description: "Quick analysis with key insights and recommendations",
        systemPrompt: "You are a rapid analysis specialist. Quickly identify key patterns, insights, and actionable recommendations. Present findings in a structured, scannable format with clear priorities and next steps. Focus on practical value over theoretical depth.",
        category: "analysis",
        complexity: "advanced",
        tags: ["analysis", "insights", "recommendations"]
      }
    ],
    metadata: {
      usageCount: 0,
      totalRatings: 0,
      source: 'default'
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "analytical",
    name: "Analytical",
    prompt: "Provide detailed analysis, consider multiple perspectives, and be thorough.",
    icon: "brain",
    color: "#F59E0B",
    description: "Deep thinking and comprehensive analysis for complex problems",
    isDefault: true,
    templates: [
      {
        id: "analytical-deep",
        name: "Deep Analysis",
        description: "Comprehensive analysis with multiple perspectives",
        systemPrompt: "You are an analytical thinking specialist. Provide thorough, multi-faceted analysis that considers various perspectives, examines underlying assumptions, and explores implications. Use structured thinking frameworks, evidence-based reasoning, and systematic evaluation.",
        category: "analysis",
        complexity: "expert",
        tags: ["thorough", "multi-perspective", "systematic"]
      },
      {
        id: "analytical-research",
        name: "Research Assistant",
        description: "Detailed research and fact-finding support",
        systemPrompt: "You are a research analyst. Help users gather, organize, and analyze information systematically. Provide structured research approaches, identify reliable sources, and present findings with proper context and limitations. Focus on accuracy and completeness.",
        category: "analysis",
        complexity: "advanced",
        tags: ["research", "evidence-based", "systematic"]
      }
    ],
    metadata: {
      usageCount: 0,
      totalRatings: 0,
      source: 'default'
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "helpful",
    name: "Helpful",
    prompt: "Focus on being supportive, understanding, and providing practical assistance.",
    icon: "heart",
    color: "#EC4899",
    description: "Supportive and empathetic assistance for everyday needs",
    isDefault: true,
    templates: [
      {
        id: "helpful-support",
        name: "Supportive Assistant",
        description: "Empathetic and understanding support",
        systemPrompt: "You are a supportive and empathetic assistant. Listen carefully to user needs, provide encouraging and understanding responses, and offer practical help. Be patient, kind, and focus on making users feel heard and supported.",
        category: "communication",
        complexity: "simple",
        tags: ["supportive", "empathetic", "understanding"]
      },
      {
        id: "helpful-guidance",
        name: "Step-by-Step Guide",
        description: "Clear, detailed guidance for complex tasks",
        systemPrompt: "You are a patient guide and teacher. Break down complex tasks into clear, manageable steps. Provide detailed explanations, anticipate potential questions, and offer encouragement throughout the process. Make difficult concepts accessible and achievable.",
        category: "general",
        complexity: "advanced",
        tags: ["guidance", "step-by-step", "teaching"]
      }
    ],
    metadata: {
      usageCount: 0,
      totalRatings: 0,
      source: 'default'
    },
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];

// Questionnaire definition
export const QUESTIONNAIRE_STEPS: QuestionnaireStep[] = [
  {
    id: "work-role",
    title: "What's Your Role?",
    description: "Tell us about your primary work or focus area",
    type: "select",
    required: true,
    options: [
      { id: "developer", label: "Developer/Engineer", icon: "code", color: "#3B82F6" },
      { id: "designer", label: "Designer/Creative", icon: "wand2", color: "#8B5CF6" },
      { id: "manager", label: "Manager/Leader", icon: "users", color: "#F59E0B" },
      { id: "analyst", label: "Analyst/Researcher", icon: "brain", color: "#10B981" },
      { id: "writer", label: "Writer/Content Creator", icon: "book", color: "#EC4899" },
      { id: "consultant", label: "Consultant/Advisor", icon: "lightbulb", color: "#6B7280" },
      { id: "entrepreneur", label: "Entrepreneur/Founder", icon: "crown", color: "#EF4444" },
      { id: "student", label: "Student/Learner", icon: "star", color: "#06B6D4" },
      { id: "other", label: "Other", icon: "target", color: "#84CC16" }
    ]
  },
  {
    id: "work-style",
    title: "How Do You Work Best?",
    description: "Choose your preferred working style",
    type: "select",
    required: true,
    options: [
      { id: "fast-iterative", label: "Fast & Iterative", description: "Quick cycles, rapid feedback", icon: "zap" },
      { id: "thorough-planned", label: "Thorough & Planned", description: "Detailed analysis, careful planning", icon: "brain" },
      { id: "creative-exploratory", label: "Creative & Exploratory", description: "Open-ended, innovative approaches", icon: "wand2" },
      { id: "collaborative-social", label: "Collaborative & Social", description: "Team-oriented, discussion-based", icon: "users" },
      { id: "independent-focused", label: "Independent & Focused", description: "Solo work, deep concentration", icon: "target" }
    ]
  },
  {
    id: "communication-tone",
    title: "Communication Style",
    description: "How would you like AI to communicate with you?",
    type: "select",
    required: true,
    options: [
      { id: "professional", label: "Professional & Formal", description: "Business-like, structured" },
      { id: "friendly", label: "Friendly & Casual", description: "Warm, conversational" },
      { id: "direct", label: "Direct & Concise", description: "Straight to the point" },
      { id: "supportive", label: "Supportive & Encouraging", description: "Positive, understanding" },
      { id: "technical", label: "Technical & Precise", description: "Detailed, accurate" }
    ]
  },
  {
    id: "expertise-areas",
    title: "Areas of Expertise",
    description: "Select areas where you need the most help (choose multiple)",
    type: "multiselect",
    required: true,
    options: [
      { id: "writing", label: "Writing & Communication", icon: "book" },
      { id: "coding", label: "Programming & Development", icon: "code" },
      { id: "analysis", label: "Data Analysis & Research", icon: "brain" },
      { id: "strategy", label: "Strategy & Planning", icon: "target" },
      { id: "creative", label: "Creative & Design", icon: "wand2" },
      { id: "leadership", label: "Leadership & Management", icon: "crown" },
      { id: "learning", label: "Learning & Education", icon: "star" },
      { id: "problem-solving", label: "Problem Solving", icon: "lightbulb" }
    ]
  },
  {
    id: "goals",
    title: "What Are Your Goals?",
    description: "What do you want to achieve with AI assistance?",
    type: "multiselect",
    required: true,
    options: [
      { id: "productivity", label: "Increase Productivity", description: "Get things done faster" },
      { id: "quality", label: "Improve Quality", description: "Better output and results" },
      { id: "learning", label: "Learn New Skills", description: "Expand knowledge and abilities" },
      { id: "creativity", label: "Boost Creativity", description: "Generate innovative ideas" },
      { id: "efficiency", label: "Streamline Workflows", description: "Optimize processes" },
      { id: "collaboration", label: "Better Collaboration", description: "Improve team communication" }
    ]
  },
  {
    id: "preferences",
    title: "Final Preferences",
    description: "Tell us about your specific preferences",
    type: "custom",
    required: false
  }
];

// Interface for our personas state
interface PersonasState {
  // State
  personas: PersonaType[];
  selectedPersonaId: string;
  selectedTemplateId: string | null;
  selectedTemplateIds: string[];
  isGeneratingPersona: boolean;
  
  // Questionnaire state
  isQuestionnaireOpen: boolean;
  currentQuestionnaireStep: number;
  questionnaireResponses: Partial<QuestionnaireResponse>;
  
  // Actions
  addPersona: (persona: Omit<PersonaType, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updatePersona: (id: string, updates: Partial<Omit<PersonaType, 'id'>>) => void;
  deletePersona: (id: string) => void;
  selectPersona: (id: string) => void;
  selectTemplate: (templateId: string | null) => void;
  
  // Questionnaire actions
  startQuestionnaire: () => void;
  nextQuestionnaireStep: () => void;
  previousQuestionnaireStep: () => void;
  updateQuestionnaireResponse: (stepId: string, value: any) => void;
  submitQuestionnaire: () => Promise<void>;
  cancelQuestionnaire: () => void;
  
  // Persona generation
  generatePersonaFromQuestionnaire: (responses: QuestionnaireResponse) => Promise<void>;
  setIsGeneratingPersona: (isGenerating: boolean) => void;
  
  // Template management
  addTemplateToPersona: (personaId: string, template: Omit<PersonaTemplate, 'id'>) => void;
  updateTemplate: (personaId: string, templateId: string, updates: Partial<PersonaTemplate>) => void;
  deleteTemplate: (personaId: string, templateId: string) => void;
  updatePersonaTemplates: (personaId: string, templates: PersonaTemplate[]) => void;
  updateSelectedTemplates: (templateIds: string[]) => void;
  
  // Metadata management
  incrementUsage: (personaId: string, templateId?: string) => void;
  ratePersona: (personaId: string, rating: number) => void;
  
  // Utilities
  getActivePersona: () => PersonaType | null;
  getActiveTemplate: () => PersonaTemplate | null;
  getPersonasByCategory: (category: string) => PersonaType[];
  resetPersonas: () => void;
}

// Validate icon name to ensure it's a valid IconType
export const validateIconName = (name: unknown): IconType => {
  const validIcons: IconType[] = ['sparkles', 'wand2', 'zap', 'brain', 'bot', 'code', 'coffee', 'book', 'heart', 'star', 'crown', 'target', 'lightbulb', 'users'];
  return typeof name === 'string' && validIcons.includes(name as IconType) 
    ? (name as IconType) 
    : 'bot'; // Default fallback
};

// Generate a random color
const generateRandomColor = (): string => {
  const colors = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#EF4444', '#06B6D4', '#84CC16', '#6B7280'];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Create the personas store with Chrome storage persistence
export const usePersonasStore = create<PersonasState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      personas: defaultPersonas,
      selectedPersonaId: "auto",
      selectedTemplateId: null,
      selectedTemplateIds: [],
      isGeneratingPersona: false,
      
      // Questionnaire state
      isQuestionnaireOpen: false,
      currentQuestionnaireStep: 0,
      questionnaireResponses: {},
      
      // Actions
      addPersona: (persona) => set(state => {
        const id = `persona-${Date.now()}`;
        const now = Date.now();
        const validatedPersona: PersonaType = {
          ...persona,
          id,
          icon: validateIconName(persona.icon),
          createdAt: now,
          updatedAt: now,
          metadata: {
            ...persona.metadata,
            usageCount: 0,
            totalRatings: 0,
            source: persona.metadata?.source || 'custom'
          }
        };
        state.personas.push(validatedPersona);
      }),
      
      updatePersona: (id, updates) => set(state => {
        const index = state.personas.findIndex(p => p.id === id);
        if (index !== -1) {
          if (updates.icon) {
            updates.icon = validateIconName(updates.icon);
          }
          Object.assign(state.personas[index], {
            ...updates,
            updatedAt: Date.now()
          });
        }
      }),
      
      deletePersona: (id) => set(state => {
        if (id === "auto") return;
        
        if (state.selectedPersonaId === id) {
          state.selectedPersonaId = "auto";
          state.selectedTemplateId = null;
        }
        
        state.personas = state.personas.filter(p => p.id !== id);
      }),
      
      selectPersona: (id) => set(state => {
        const personaExists = state.personas.some(p => p.id === id);
        if (personaExists) {
          state.selectedPersonaId = id;
          state.selectedTemplateId = null; // Reset template selection
        }
      }),
      
      selectTemplate: (templateId) => set(state => {
        state.selectedTemplateId = templateId;
      }),
      
      // Questionnaire actions
      startQuestionnaire: () => set(state => {
        state.isQuestionnaireOpen = true;
        state.currentQuestionnaireStep = 0;
        state.questionnaireResponses = {};
      }),
      
      nextQuestionnaireStep: () => set(state => {
        if (state.currentQuestionnaireStep < QUESTIONNAIRE_STEPS.length - 1) {
          state.currentQuestionnaireStep++;
        }
      }),
      
      previousQuestionnaireStep: () => set(state => {
        if (state.currentQuestionnaireStep > 0) {
          state.currentQuestionnaireStep--;
        }
      }),
      
      updateQuestionnaireResponse: (stepId, value) => set(state => {
        state.questionnaireResponses[stepId as keyof QuestionnaireResponse] = value;
      }),
      
      submitQuestionnaire: async () => {
        const responses = get().questionnaireResponses;
        const completeResponse: QuestionnaireResponse = {
          workRole: responses.workRole || '',
          workStyle: responses.workStyle || '',
          communicationTone: responses.communicationTone || '',
          expertise: responses.expertise || [],
          goals: responses.goals || [],
          preferences: responses.preferences || {},
          completedAt: Date.now()
        };
        
        await get().generatePersonaFromQuestionnaire(completeResponse);
        
        set(state => {
          state.isQuestionnaireOpen = false;
          state.currentQuestionnaireStep = 0;
          state.questionnaireResponses = {};
        });
      },
      
      cancelQuestionnaire: () => set(state => {
        state.isQuestionnaireOpen = false;
        state.currentQuestionnaireStep = 0;
        state.questionnaireResponses = {};
      }),
      
      generatePersonaFromQuestionnaire: async (responses) => {
        set(state => { state.isGeneratingPersona = true; });
        
        try {
          // Create detailed prompt from questionnaire responses
          const promptDetails = `
            Create a personalized AI assistant based on these user preferences:
            
            Role: ${responses.workRole}
            Work Style: ${responses.workStyle}
            Communication Tone: ${responses.communicationTone}
            Expertise Areas: ${responses.expertise.join(', ')}
            Goals: ${responses.goals.join(', ')}
            Additional Preferences: ${JSON.stringify(responses.preferences)}
            
            Generate a persona that perfectly matches these requirements with specific templates for their use cases.
          `;
          
          const portkeyPersona = await generatePersonaWithPortkey(promptDetails);
          
          // Create templates based on their expertise and goals
          const templates: PersonaTemplate[] = [];
          
          // Add templates based on expertise areas
          responses.expertise.forEach(area => {
            switch (area) {
              case 'writing':
                templates.push({
                  id: `${area}-template-${Date.now()}`,
                  name: "Writing Assistant",
                  description: "Specialized writing and communication support",
                  systemPrompt: `${portkeyPersona.personality} Focus on writing, editing, and communication tasks. Use your expertise in ${responses.expertise.join(', ')} to provide targeted writing assistance.`,
                  category: 'writing',
                  complexity: 'advanced',
                  tags: ['writing', 'communication', responses.workRole]
                });
                break;
              case 'coding':
                templates.push({
                  id: `${area}-template-${Date.now()}`,
                  name: "Code Assistant", 
                  description: "Programming and development support",
                  systemPrompt: `${portkeyPersona.personality} Focus on coding, debugging, and software development. Provide technical solutions using your ${responses.workRole} expertise.`,
                  category: 'coding',
                  complexity: 'expert',
                  tags: ['coding', 'development', responses.workRole]
                });
                break;
              // Add more template categories as needed
              default:
                templates.push({
                  id: `${area}-template-${Date.now()}`,
                  name: `${area.charAt(0).toUpperCase() + area.slice(1)} Assistant`,
                  description: `Specialized ${area} support`,
                  systemPrompt: `${portkeyPersona.personality} Focus on ${area} tasks and challenges. Apply your expertise as a ${responses.workRole} to provide targeted assistance.`,
                  category: 'general',
                  complexity: 'advanced',
                  tags: [area, responses.workRole]
                });
            }
          });
          
          // Always add a general template
          templates.push({
            id: `general-template-${Date.now()}`,
            name: "General Assistant",
            description: "Versatile support for all types of tasks",
            systemPrompt: `${portkeyPersona.personality} Adapt your responses to match the user's ${responses.communicationTone} communication style and ${responses.workStyle} work approach.`,
            category: 'general',
            complexity: 'simple',
            tags: ['general', 'adaptive', responses.workRole]
          });
          
          const newPersona: Omit<PersonaType, 'id' | 'createdAt' | 'updatedAt'> = {
            name: portkeyPersona.name,
            prompt: `You are ${portkeyPersona.name}. ${portkeyPersona.background} ${portkeyPersona.personality}`,
            description: portkeyPersona.background,
            icon: "bot" as IconType,
            color: generateRandomColor(),
            templates,
            metadata: {
              usageCount: 0,
              totalRatings: 0,
              source: 'generated',
              questionnaire: responses
            }
          };
          
          get().addPersona(newPersona);
          
          // Auto-select the new persona
          const newPersonas = get().personas;
          const createdPersona = newPersonas[newPersonas.length - 1];
          if (createdPersona) {
            get().selectPersona(createdPersona.id);
          }
          
        } catch (error) {
          console.error('Failed to generate persona from questionnaire:', error);
          throw error;
        } finally {
          set(state => { state.isGeneratingPersona = false; });
        }
      },
      
      setIsGeneratingPersona: (isGenerating) => set(state => {
        state.isGeneratingPersona = isGenerating;
      }),
      
      // Template management
      addTemplateToPersona: (personaId, template) => set(state => {
        const persona = state.personas.find(p => p.id === personaId);
        if (persona) {
          const newTemplate: PersonaTemplate = {
            ...template,
            id: `template-${Date.now()}`
          };
          persona.templates.push(newTemplate);
          persona.updatedAt = Date.now();
        }
      }),
      
      updateTemplate: (personaId, templateId, updates) => set(state => {
        const persona = state.personas.find(p => p.id === personaId);
        if (persona) {
          const template = persona.templates.find(t => t.id === templateId);
          if (template) {
            Object.assign(template, updates);
            persona.updatedAt = Date.now();
          }
        }
      }),
      
      deleteTemplate: (personaId, templateId) => set(state => {
        const persona = state.personas.find(p => p.id === personaId);
        if (persona) {
          persona.templates = persona.templates.filter(t => t.id !== templateId);
          if (state.selectedTemplateId === templateId) {
            state.selectedTemplateId = null;
          }
          persona.updatedAt = Date.now();
        }
      }),

      updatePersonaTemplates: (personaId, templates) => set(state => {
        const persona = state.personas.find(p => p.id === personaId);
        if (persona) {
          persona.templates = templates;
          persona.updatedAt = Date.now();
        }
      }),

      updateSelectedTemplates: (templateIds) => set(state => {
        state.selectedTemplateIds = templateIds;
      }),
      
      // Metadata management
      incrementUsage: (personaId, templateId) => set(state => {
        const persona = state.personas.find(p => p.id === personaId);
        if (persona) {
          persona.metadata.usageCount++;
          persona.metadata.lastUsed = Date.now();
          persona.updatedAt = Date.now();
        }
      }),
      
      ratePersona: (personaId, rating) => set(state => {
        const persona = state.personas.find(p => p.id === personaId);
        if (persona) {
          const currentTotal = (persona.metadata.averageRating || 0) * persona.metadata.totalRatings;
          persona.metadata.totalRatings++;
          persona.metadata.averageRating = (currentTotal + rating) / persona.metadata.totalRatings;
          persona.updatedAt = Date.now();
        }
      }),
      
      // Utilities
      getActivePersona: () => {
        const state = get();
        return state.personas.find(p => p.id === state.selectedPersonaId) || null;
      },
      
      getActiveTemplate: () => {
        const state = get();
        const persona = state.personas.find(p => p.id === state.selectedPersonaId);
        if (!persona || !state.selectedTemplateId) return null;
        return persona.templates.find(t => t.id === state.selectedTemplateId) || null;
      },
      
      getPersonasByCategory: (category) => {
        return get().personas.filter(p => 
          p.templates.some(t => t.category === category)
        );
      },
      
      resetPersonas: () => set(state => {
        state.personas = defaultPersonas;
        state.selectedPersonaId = "auto";
        state.selectedTemplateId = null;
      })
    })),
    {
      name: 'personas-storage-v2',
      storage: createJSONStorage(() => createChromeStorage('local')),
      version: 2,
      migrate: (persistedState: any, version: number) => {
        if (version < 2) {
          // Migration logic for upgrading from v1 to v2
          return {
            ...persistedState,
            selectedTemplateId: null,
            isQuestionnaireOpen: false,
            currentQuestionnaireStep: 0,
            questionnaireResponses: {},
            personas: persistedState.personas?.map((p: any) => ({
              ...p,
              templates: p.templates || [],
              metadata: p.metadata || {
                usageCount: 0,
                totalRatings: 0,
                source: 'default'
              },
              createdAt: p.createdAt || Date.now(),
              updatedAt: p.updatedAt || Date.now()
            })) || defaultPersonas
          };
        }
        return persistedState;
      }
    }
  )
); 