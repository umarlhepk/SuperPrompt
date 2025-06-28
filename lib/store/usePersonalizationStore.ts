import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';
import { 
  PersonalizationQuestionnaire, 
  CustomTemplate, 
  QuestionnaireProgress,
  TemplateGenerationRequest,
  TemplateGenerationResponse,
  TechnicalDomain,
  OutputFormat
} from '../types';
import { generateCustomTemplate } from '../services/personalization-service';

interface PersonalizationState {
  // Questionnaire Management
  activeQuestionnaire: QuestionnaireProgress | null;
  completedQuestionnaires: PersonalizationQuestionnaire[];
  
  // Custom Templates
  customTemplates: CustomTemplate[];
  activeTemplateId: string | null;
  
  // Generation State
  isGeneratingTemplate: boolean;
  generationProgress: number;
  generationError: string | null;
  
  // UI State
  isQuestionnaireOpen: boolean;
  isTemplatePreviewOpen: boolean;
  previewTemplateId: string | null;
  
  // Actions - Questionnaire
  startQuestionnaire: () => void;
  updateQuestionnaireResponse: (section: keyof PersonalizationQuestionnaire, data: any) => void;
  nextQuestionnaireStep: () => void;
  previousQuestionnaireStep: () => void;
  completeQuestionnaire: () => Promise<void>;
  cancelQuestionnaire: () => void;
  
  // Actions - Templates
  generateCustomTemplate: (questionnaire: PersonalizationQuestionnaire, options?: any) => Promise<void>;
  addCustomTemplate: (template: CustomTemplate) => void;
  updateCustomTemplate: (id: string, updates: Partial<CustomTemplate>) => void;
  deleteCustomTemplate: (id: string) => void;
  setActiveTemplate: (id: string) => void;
  duplicateTemplate: (id: string) => void;
  
  // Actions - UI
  openQuestionnaire: () => void;
  closeQuestionnaire: () => void;
  openTemplatePreview: (templateId: string) => void;
  closeTemplatePreview: () => void;
  
  // Actions - Analytics
  trackTemplateUsage: (templateId: string) => void;
  updateTemplateRating: (templateId: string, rating: number) => void;
  
  // Actions - Utilities
  exportPersonalizationData: () => string;
  importPersonalizationData: (data: string) => void;
  resetPersonalizationData: () => void;
}

const defaultQuestionnaireSteps = [
  'welcome',
  'work_context',
  'communication_style', 
  'technical_expertise',
  'output_preferences',
  'specific_needs',
  'review',
  'generation'
];

const createEmptyQuestionnaire = (): PersonalizationQuestionnaire => ({
  id: `questionnaire-${Date.now()}`,
  timestamp: Date.now(),
  workContext: {
    role: '',
    industry: '',
    primaryUseCases: [],
    experienceLevel: 'intermediate'
  },
  communicationStyle: {
    formality: 'professional',
    detailLevel: 'balanced',
    tone: 'neutral',
    pace: 'moderate'
  },
  technicalExpertise: {
    domains: [],
    programmingLanguages: [],
    frameworks: [],
    tools: [],
    certifications: []
  },
  outputPreferences: {
    preferredFormats: ['bullet_points'],
    exampleRequirements: 'basic',
    codeStyle: 'commented',
    explanationStyle: 'step_by_step'
  },
  specificNeeds: {
    constraints: [],
    focusAreas: [],
    avoidanceTopics: [],
    customRequirements: '',
    timeConstraints: 'standard',
    qualityRequirements: 'standard'
  }
});

export const usePersonalizationStore = create<PersonalizationState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      activeQuestionnaire: null,
      completedQuestionnaires: [],
      customTemplates: [],
      activeTemplateId: null,
      isGeneratingTemplate: false,
      generationProgress: 0,
      generationError: null,
      isQuestionnaireOpen: false,
      isTemplatePreviewOpen: false,
      previewTemplateId: null,
      
      // Questionnaire Actions
      startQuestionnaire: () => set(state => {
        const questionnaire = createEmptyQuestionnaire();
        state.activeQuestionnaire = {
          currentStep: 0,
          totalSteps: defaultQuestionnaireSteps.length,
          completedSections: [],
          responses: questionnaire,
          startedAt: Date.now(),
          estimatedTimeRemaining: 300000 // 5 minutes
        };
        state.isQuestionnaireOpen = true;
      }),
      
      updateQuestionnaireResponse: (section, data) => set(state => {
        if (state.activeQuestionnaire) {
          (state.activeQuestionnaire.responses as any)[section] = {
            ...((state.activeQuestionnaire.responses as any)[section] || {}),
            ...data
          };
          
          // Update completed sections
          if (!state.activeQuestionnaire.completedSections.includes(section)) {
            state.activeQuestionnaire.completedSections.push(section);
          }
          
          // Update time estimation
          const elapsedTime = Date.now() - state.activeQuestionnaire.startedAt;
          const completionRatio = state.activeQuestionnaire.completedSections.length / state.activeQuestionnaire.totalSteps;
          state.activeQuestionnaire.estimatedTimeRemaining = 
            completionRatio > 0 ? (elapsedTime / completionRatio) - elapsedTime : 300000;
        }
      }),
      
      nextQuestionnaireStep: () => set(state => {
        if (state.activeQuestionnaire && state.activeQuestionnaire.currentStep < state.activeQuestionnaire.totalSteps - 1) {
          state.activeQuestionnaire.currentStep++;
        }
      }),
      
      previousQuestionnaireStep: () => set(state => {
        if (state.activeQuestionnaire && state.activeQuestionnaire.currentStep > 0) {
          state.activeQuestionnaire.currentStep--;
        }
      }),
      
      completeQuestionnaire: async () => {
        const state = get();
        if (!state.activeQuestionnaire?.responses) return;
        
        try {
          // Generate custom template from completed questionnaire
          const questionnaire = state.activeQuestionnaire.responses as PersonalizationQuestionnaire;
          await get().generateCustomTemplate(questionnaire);
          
          set(draft => {
            // Save completed questionnaire
            draft.completedQuestionnaires.push(questionnaire);
            
            // Reset active questionnaire
            draft.activeQuestionnaire = null;
            draft.isQuestionnaireOpen = false;
          });
        } catch (error) {
          console.error('Error completing questionnaire:', error);
          set(draft => {
            draft.generationError = error instanceof Error ? error.message : 'Unknown error';
          });
        }
      },
      
      cancelQuestionnaire: () => set(state => {
        state.activeQuestionnaire = null;
        state.isQuestionnaireOpen = false;
      }),
      
      // Template Actions
      generateCustomTemplate: async (questionnaire, options = {}) => {
        set(state => {
          state.isGeneratingTemplate = true;
          state.generationProgress = 0;
          state.generationError = null;
        });
        
        try {
          // Progress simulation
          const progressInterval = setInterval(() => {
            set(state => {
              state.generationProgress = Math.min(state.generationProgress + 10, 90);
            });
          }, 200);
          
          const result = await generateCustomTemplate(questionnaire, {
            complexity: 'intermediate',
            optimization: 'balance',
            adaptability: 'dynamic',
            ...options
          });
          
          clearInterval(progressInterval);
          
          if (result.success && result.template) {
            set(state => {
              state.customTemplates.push(result.template!);
              state.activeTemplateId = result.template!.id;
              state.generationProgress = 100;
              state.isGeneratingTemplate = false;
            });
          } else {
            throw new Error(result.error || 'Template generation failed');
          }
        } catch (error) {
          set(state => {
            state.isGeneratingTemplate = false;
            state.generationProgress = 0;
            state.generationError = error instanceof Error ? error.message : 'Unknown error';
          });
        }
      },
      
      addCustomTemplate: (template) => set(state => {
        state.customTemplates.push(template);
      }),
      
      updateCustomTemplate: (id, updates) => set(state => {
        const index = state.customTemplates.findIndex(t => t.id === id);
        if (index !== -1) {
          Object.assign(state.customTemplates[index], updates);
        }
      }),
      
      deleteCustomTemplate: (id) => set(state => {
        state.customTemplates = state.customTemplates.filter(t => t.id !== id);
        if (state.activeTemplateId === id) {
          state.activeTemplateId = null;
        }
      }),
      
      setActiveTemplate: (id) => set(state => {
        state.activeTemplateId = id;
        
        // Track usage
        const template = state.customTemplates.find(t => t.id === id);
        if (template) {
          template.lastUsed = Date.now();
          template.usageCount++;
        }
      }),
      
      duplicateTemplate: (id) => set(state => {
        const template = state.customTemplates.find(t => t.id === id);
        if (template) {
          const duplicate: CustomTemplate = {
            ...template,
            id: `template-${Date.now()}`,
            name: `${template.name} (Copy)`,
            createdAt: Date.now(),
            usageCount: 0,
            lastUsed: undefined,
            metrics: {
              refinementCount: 0,
              satisfactionRating: undefined,
              successRate: undefined
            }
          };
          state.customTemplates.push(duplicate);
        }
      }),
      
      // UI Actions
      openQuestionnaire: () => set(state => {
        state.isQuestionnaireOpen = true;
      }),
      
      closeQuestionnaire: () => set(state => {
        state.isQuestionnaireOpen = false;
      }),
      
      openTemplatePreview: (templateId) => set(state => {
        state.isTemplatePreviewOpen = true;
        state.previewTemplateId = templateId;
      }),
      
      closeTemplatePreview: () => set(state => {
        state.isTemplatePreviewOpen = false;
        state.previewTemplateId = null;
      }),
      
      // Analytics Actions
      trackTemplateUsage: (templateId) => set(state => {
        const template = state.customTemplates.find(t => t.id === templateId);
        if (template) {
          template.usageCount++;
          template.lastUsed = Date.now();
          if (template.metrics) {
            template.metrics.refinementCount++;
          }
        }
      }),
      
      updateTemplateRating: (templateId, rating) => set(state => {
        const template = state.customTemplates.find(t => t.id === templateId);
        if (template && template.metrics) {
          template.metrics.satisfactionRating = rating;
        }
      }),
      
      // Utility Actions
      exportPersonalizationData: () => {
        const state = get();
        return JSON.stringify({
          questionnaires: state.completedQuestionnaires,
          templates: state.customTemplates,
          activeTemplate: state.activeTemplateId
        });
      },
      
      importPersonalizationData: (data) => {
        try {
          const parsed = JSON.parse(data);
          set(state => {
            state.completedQuestionnaires = parsed.questionnaires || [];
            state.customTemplates = parsed.templates || [];
            state.activeTemplateId = parsed.activeTemplate || null;
          });
        } catch (error) {
          console.error('Error importing personalization data:', error);
        }
      },
      
      resetPersonalizationData: () => set(state => {
        state.completedQuestionnaires = [];
        state.customTemplates = [];
        state.activeTemplateId = null;
        state.activeQuestionnaire = null;
        state.isQuestionnaireOpen = false;
        state.isTemplatePreviewOpen = false;
        state.previewTemplateId = null;
      })
    })),
    {
      name: 'personalization-storage',
      storage: createJSONStorage(() => createChromeStorage()),
      // Only persist essential data
      partialize: (state) => ({
        completedQuestionnaires: state.completedQuestionnaires,
        customTemplates: state.customTemplates,
        activeTemplateId: state.activeTemplateId
      })
    }
  )
); 