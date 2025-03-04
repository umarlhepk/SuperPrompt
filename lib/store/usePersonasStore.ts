import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createChromeStorage } from './chromeStorage';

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
          // In a real implementation, this would call an API with the LLM
          // For now, we'll simulate with a timeout and a hardcoded response
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          // Generate a random color
          const randomColor = `#${Math.floor(Math.random()*16777215).toString(16)}`;
          
          // Create a persona based on the requirements
          const icons: IconType[] = ["wand2", "zap", "brain", "bot", "code", "coffee", "book"];
          const randomIconName = icons[Math.floor(Math.random() * icons.length)];
          // Validate the icon name to ensure it's valid
          const validIcon = validateIconName(randomIconName);
          
          // Extract a name from the requirements or use a default
          let name = "Custom";
          if (requirements.includes("expert")) name = "Expert";
          else if (requirements.includes("creative")) name = "Creative";
          else if (requirements.includes("analytical")) name = "Analytical";
          
          // Create a prompt based on the requirements
          const prompt = `You are a ${name.toLowerCase()} assistant. ${requirements}`;
          
          // Add the new persona
          get().addPersona({
            name,
            prompt,
            icon: validIcon,
            color: randomColor
          });
          
          set(state => { state.isGeneratingPersona = false; });
        } catch (error) {
          console.error("Error generating persona:", error);
          set(state => { state.isGeneratingPersona = false; });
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