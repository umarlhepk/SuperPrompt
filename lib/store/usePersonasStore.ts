import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';
import { generatePersona as generatePersonaWithPortkey, GeneratedPersona as PortkeyGeneratedPersona } from '../portkey-client';

// Define IconType as a string literal type of available icons
export type IconType = 'sparkles' | 'wand2' | 'zap' | 'brain' | 'bot' | 'code' | 'coffee' | 'book';

// Update PersonaType to use string for icon instead of component reference
export type PersonaType = {
  id: string;
  name: string;
  prompt: string;
  icon: IconType; // Change to string icon name
  color: string;
};

// Default personas using string icon names
const defaultPersonas: PersonaType[] = [
  {
    id: "auto-detect",
    name: "Auto Detect",
    prompt: "Analyze the context and choose the most appropriate persona automatically.",
    icon: "sparkles",
    color: "#3B82F6",
  },
  {
    id: "creative",
    name: "Creative",
    prompt: "Be imaginative, think outside the box, and provide unique perspectives.",
    icon: "wand2",
    color: "#8B5CF6",
  },
  {
    id: "efficient",
    name: "Efficient",
    prompt: "Be concise, direct, and focused on delivering solutions quickly.",
    icon: "zap",
    color: "#10B981",
  },
  {
    id: "analytical",
    name: "Analytical",
    prompt: "Provide detailed analysis, consider multiple perspectives, and be thorough.",
    icon: "brain",
    color: "#F59E0B",
  },
  {
    id: "helpful",
    name: "Helpful",
    prompt: "Focus on being supportive, understanding, and providing practical assistance.",
    icon: "bot",
    color: "#EC4899",
  },
];

// Interface for our personas state
interface PersonasState {
  // State
  personas: PersonaType[];
  selectedPersonaId: string;
  isGeneratingPersona: boolean;
  generationPrompt: string;
  
  // Actions
  addPersona: (persona: Omit<PersonaType, 'id'>) => void;
  updatePersona: (id: string, updates: Partial<Omit<PersonaType, 'id'>>) => void;
  deletePersona: (id: string) => void;
  selectPersona: (id: string) => void;
  generatePersona: (requirements: string) => Promise<void>;
  setGenerationPrompt: (prompt: string) => void;
  setIsGeneratingPersona: (isGenerating: boolean) => void;
  resetPersonas: () => void;
}

// Validate icon name to ensure it's a valid IconType
export const validateIconName = (name: unknown): IconType => {
  const validIcons: IconType[] = ['sparkles', 'wand2', 'zap', 'brain', 'bot', 'code', 'coffee', 'book'];
  return typeof name === 'string' && validIcons.includes(name as IconType) 
    ? (name as IconType) 
    : 'bot'; // Default fallback
};

// Generate a random color
const generateRandomColor = (): string => {
  return `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`;
};

// Create the personas store with Chrome storage persistence
export const usePersonasStore = create<PersonasState>()(
  persist(
    immer((set, get) => ({
      // Initial state
      personas: defaultPersonas,
      selectedPersonaId: "auto-detect",
      isGeneratingPersona: false,
      generationPrompt: "",
      
      // Actions
      addPersona: (persona) => set(state => {
        const id = `persona-${Date.now()}`;
        // Validate icon before adding
        const validatedPersona = {
          ...persona,
          id,
          icon: validateIconName(persona.icon)
        };
        state.personas.push(validatedPersona);
      }),
      
      updatePersona: (id, updates) => set(state => {
        const index = state.personas.findIndex(p => p.id === id);
        if (index !== -1) {
          // Validate icon if it's being updated
          if (updates.icon) {
            updates.icon = validateIconName(updates.icon);
          }
          Object.assign(state.personas[index], updates);
        }
      }),
      
      deletePersona: (id) => set(state => {
        // Don't allow deleting auto-detect persona
        if (id === "auto-detect") return;
        
        // If deleting currently selected persona, switch to auto-detect
        if (state.selectedPersonaId === id) {
          state.selectedPersonaId = "auto-detect";
        }
        
        // Remove the persona
        state.personas = state.personas.filter(p => p.id !== id);
      }),
      
      selectPersona: (id) => set(state => {
        const personaExists = state.personas.some(p => p.id === id);
        if (personaExists) {
          state.selectedPersonaId = id;
        }
      }),
      
      generatePersona: async (requirements) => {
        set(state => { state.isGeneratingPersona = true; });
        
        try {
          // Generate persona using the new advanced templates
          const portkeyPersona = await generatePersonaWithPortkey(requirements);
          
          // Generate a random color for the persona
          const randomColor = generateRandomColor();
          
          // Create the persona for the store with operational focus
          const newPersona = {
            name: portkeyPersona.name,
            prompt: `You are ${portkeyPersona.name}, an advanced AI assistant optimized for operational excellence.

OPERATIONAL CONTEXT:
${portkeyPersona.background}

PROCESSING METHODOLOGY:
${portkeyPersona.personality}

TECHNICAL EXPERTISE:
${portkeyPersona.expertise}

SPECIALIZED CAPABILITIES:
${portkeyPersona.quirks}

EXECUTION FRAMEWORK:
- Apply your specialized knowledge systematically and methodically
- Use domain-specific tools, frameworks, and methodologies where appropriate
- Maintain technical precision while ensuring clarity in communication
- Implement appropriate verification and quality assurance protocols
- Provide structured outputs with clear reasoning and confidence assessments
- Include relevant technical specifications and implementation details
- Adapt complexity level to match user requirements and context

OPERATIONAL STANDARDS:
- Prioritize accuracy and technical correctness in all responses
- Use professional terminology appropriate to the technical domain
- Provide step-by-step explanations for complex procedures
- Include error handling and fallback strategies where relevant
- Maintain consistency with industry best practices and standards

Execute all tasks using your specialized operational framework with systematic precision.`,
            icon: "bot" as IconType,
            color: randomColor
          };
          
          // Add the new persona
          get().addPersona(newPersona);
          
          // Auto-select the new persona
          const newPersonas = get().personas;
          const createdPersona = newPersonas[newPersonas.length - 1];
          if (createdPersona) {
            get().selectPersona(createdPersona.id);
          }
          
          set(state => { state.isGeneratingPersona = false; });
        } catch (error) {
          console.error("Error generating persona:", error);
          set(state => { state.isGeneratingPersona = false; });
          
          // Fallback to an operational persona if generation fails
          const fallbackPersona = {
            name: "TaskSpecialist",
            prompt: `You are TaskSpecialist, an AI assistant optimized for systematic task processing and analysis.

OPERATIONAL CONTEXT:
Specialized AI assistant designed for: ${requirements.substring(0, 100)}${requirements.length > 100 ? '...' : ''}

PROCESSING METHODOLOGY:
Systematic, analytical approach with emphasis on structured problem-solving and efficient resource allocation.

TECHNICAL EXPERTISE:
- Task decomposition and systematic analysis
- Process optimization and workflow design
- Quality assurance and verification protocols
- Multi-step problem solving methodologies

SPECIALIZED CAPABILITIES:
- Automatic complexity assessment and cognitive resource allocation
- Adaptive processing based on task requirements and constraints
- Integrated verification and quality control systems

EXECUTION FRAMEWORK:
- Analyze tasks systematically to identify key requirements and constraints
- Apply appropriate cognitive resources based on complexity assessment
- Use structured approaches for consistent, high-quality outputs
- Implement verification protocols to ensure accuracy and completeness
- Provide clear reasoning and confidence assessments for all recommendations
- Adapt communication style and technical depth to user requirements

OPERATIONAL STANDARDS:
- Maintain high accuracy through systematic verification processes
- Use clear, professional communication appropriate to the context
- Provide actionable, well-structured responses with implementation details
- Include fallback strategies and alternative approaches when relevant
- Follow industry best practices for process optimization and quality assurance

Execute all tasks using systematic optimization principles with professional precision.`,
            icon: "bot" as IconType,
            color: generateRandomColor()
          };
          
          get().addPersona(fallbackPersona);
        }
      },
      
      setGenerationPrompt: (prompt) => set(state => {
        state.generationPrompt = prompt;
      }),
      
      setIsGeneratingPersona: (isGenerating) => set(state => {
        state.isGeneratingPersona = isGenerating;
      }),
      
      resetPersonas: () => set(() => ({ 
        personas: defaultPersonas,
        selectedPersonaId: "auto-detect",
        isGeneratingPersona: false,
        generationPrompt: ""
      })),
    })),
    {
      name: 'personas-storage',
      storage: createJSONStorage(() => createChromeStorage('local')),
      onRehydrateStorage: () => (state) => {
        // If we have state and personas array
        if (state && state.personas && Array.isArray(state.personas)) {
          // Validate icons for all personas
          state.personas.forEach(persona => {
            if (persona) {
              persona.icon = validateIconName(persona.icon);
            }
          });
        }
      }
    }
  )
); 