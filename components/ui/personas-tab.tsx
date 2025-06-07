import { useState, useEffect } from "react";
import { Switch } from "./switch";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { 
  HelpCircle, 
  Trash2, 
  Plus, 
  Check, 
  X, 
  ChevronRight, 
  Edit, 
  Save, 
  Sparkles,
  Wand2,
  Zap,
  Brain,
  Bot,
  Code,
  Coffee,
  Book,
  CircleUser,
  Code2,
  Crown,
  Dices,
  Flower,
  Gem,
  GraduationCap,
  Key,
  Languages,
  Layers,
  Library,
  Lightbulb,
  PencilLine,
  Bot as BotIcon
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { ShineBorder } from "./shine-border";
import { HelpPopover } from "./help-popover";
import { cn } from "@/lib/utils";
import { usePersonasStore, PersonaType, IconType } from "@/lib/store/usePersonasStore";
import { Progress } from "./progress";
import { testConnection, dumpConfig } from "@/lib/portkey-client";

// Function to map icon string to Lucide component
const getIconComponent = (iconName: IconType) => {
  const iconMap: Record<IconType, React.ElementType> = {
    sparkles: Sparkles,
    wand2: Wand2,
    zap: Zap,
    brain: Brain,
    bot: Bot,
    code: Code,
    coffee: Coffee,
    book: Book
  };
  // Return the mapped icon or Bot as fallback if icon name doesn't match
  return iconMap[iconName] || Bot;
};

// Color options for persona creation/editing
const colorOptions = [
  { id: "blue", class: "bg-blue-500" },
  { id: "green", class: "bg-green-500" },
  { id: "yellow", class: "bg-yellow-500" },
  { id: "red", class: "bg-red-500" },
  { id: "purple", class: "bg-purple-500" },
  { id: "neutral", class: "bg-neutral-500" },
];

// Validate icon name to ensure it's one of the allowed IconTypes
const validateIconName = (name: string): IconType => {
  const validIcons: IconType[] = ['sparkles', 'wand2', 'zap', 'brain', 'bot', 'code', 'coffee', 'book'];
  return validIcons.includes(name as IconType) ? (name as IconType) : 'bot';
};

// Add this helper function somewhere in the file, before the PersonasTab component
async function testPortkeyConnection() {
  try {
    console.log("Testing Portkey connection...");
    
    // Dump configuration first for diagnostics
    console.log("Portkey configuration:");
    dumpConfig();
    
    // Now test the connection
    const isConnected = await testConnection();
    
    if (isConnected) {
      console.log("✅ Portkey connection successful!");
      alert("✅ Portkey connection successful!");
    } else {
      console.error("❌ Failed to connect to Portkey API");
      alert("❌ Failed to connect to Portkey API. Check browser console for details.");
    }
  } catch (error) {
    console.error("Error testing Portkey connection:", error);
    alert(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function PersonasTab() {
  // Local UI state
  const [autoDetect, setAutoDetect] = useState(true);
  const [creatingPersona, setCreatingPersona] = useState(false);
  const [newPersonaName, setNewPersonaName] = useState("");
  const [newPersonaPrompt, setNewPersonaPrompt] = useState("");
  const [selectedColor, setSelectedColor] = useState("#6366F1");
  const [editingPersona, setEditingPersona] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editColor, setEditColor] = useState("");
  const [llmRequirements, setLlmRequirements] = useState("");
  const [usingLlmGeneration, setUsingLlmGeneration] = useState(false);
  const [showGenerateForm, setShowGenerateForm] = useState(false);

  // Get personas from the store
  const {
    personas,
    selectedPersonaId,
    isGeneratingPersona,
    addPersona,
    updatePersona,
    deletePersona,
    selectPersona,
    generatePersona,
  } = usePersonasStore();

  // Get the currently selected persona
  const selectedPersona = personas.find(p => p.id === selectedPersonaId) || personas[0];
  const [prompt, setPrompt] = useState("");
  
  // Update local prompt when selected persona changes
  useEffect(() => {
    if (selectedPersona) {
      setPrompt(selectedPersona.prompt);
    }
  }, [selectedPersona]);

  // Handle persona selection
  const handlePersonaSelect = (persona: PersonaType) => {
    selectPersona(persona.id);
    setPrompt(persona.prompt);
  };

  // Handle persona deletion
  const handlePersonaDelete = (id: string) => {
    deletePersona(id);
  };

  // Handle persona creation
  const handleCreatePersona = () => {
    if (!newPersonaName.trim()) return;
    
    // Add persona to the store
    addPersona({
      name: newPersonaName,
      prompt: newPersonaPrompt,
      color: selectedColor,
      icon: validateIconName("bot") // Ensure we add a valid icon
    });
    
    // Reset form
    setNewPersonaName("");
    setNewPersonaPrompt("");
    setCreatingPersona(false);
  };

  // Handle LLM-based persona generation
  const handleGeneratePersona = async () => {
    if (!llmRequirements.trim()) return;
    
    // Generate persona using the LLM
    await generatePersona(llmRequirements);
    
    // Reset form
    setLlmRequirements("");
    setShowGenerateForm(false);
  };

  // Start editing a persona
  const startEditingPersona = (persona: PersonaType) => {
    if (persona.id === "auto-detect") return; // Prevent editing auto-detect
    
    setEditingPersona(persona.id);
    setEditName(persona.name);
    setEditPrompt(persona.prompt);
    setEditColor(persona.color);
  };

  // Save persona edits
  const savePersonaEdit = (id: string) => {
    if (!editName.trim()) return;
    
    // Update persona in the store
    updatePersona(id, {
      name: editName,
      prompt: editPrompt,
      color: editColor
    });
    
    // Reset editing state
    setEditingPersona(null);
  };

  // Save changes to the selected persona's prompt
  const savePromptChanges = () => {
    if (selectedPersona) {
      updatePersona(selectedPersona.id, { prompt });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">AI Assistants</h3>
        <HelpPopover
          content={
            <div className="space-y-2 p-1">
              <p className="text-sm">
                AI Assistants are specialized processing modes that optimize how AI handles different types of tasks.
              </p>
              <p className="text-sm">
                Each assistant uses specific cognitive approaches, quality standards, and verification methods tailored to their domain.
              </p>
            </div>
          }
        />
      </div>

      {/* Generate Persona Button - Made more prominent */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-900 p-4 overflow-hidden relative">
        <div className="absolute right-0 top-0 w-16 h-16 opacity-10">
          <Sparkles className="w-full h-full" />
        </div>
        <h4 className="text-sm font-medium mb-2 flex items-center">
          <Sparkles className="w-4 h-4 mr-2 text-blue-500" />
          AI Assistant Generator
        </h4>
        <p className="text-xs text-muted-foreground mb-3">
          Create specialized AI assistants optimized for specific tasks and domains
        </p>
        {showGenerateForm ? (
          <div className="space-y-3">
            <Textarea
              placeholder="Describe the type of AI assistant you need, e.g., 'A data analysis specialist for financial reporting' or 'A code review assistant for Python development'"
              className="min-h-[80px] resize-none"
              value={llmRequirements}
              onChange={(e) => setLlmRequirements(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowGenerateForm(false)}
              >
                Cancel
              </Button>
              <Button 
                size="sm" 
                className="bg-blue-600 hover:bg-blue-700"
                onClick={handleGeneratePersona}
                disabled={isGeneratingPersona || !llmRequirements.trim()}
              >
                {isGeneratingPersona ? (
                  <>
                    <Sparkles className="mr-2 h-3 w-3 animate-pulse" />
                    Creating Assistant...
                  </>
                ) : (
                  "Create AI Assistant"
                )}
              </Button>
            </div>
            {isGeneratingPersona && (
              <Progress value={75} className="animate-pulse" />
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700 font-medium"
              onClick={() => setShowGenerateForm(true)}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Create AI Assistant
            </Button>
            
            <Button 
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 font-medium"
              onClick={testPortkeyConnection}
              size="sm"
            >
              <HelpCircle className="mr-2 h-3 w-3" />
              Test Portkey Connection
            </Button>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {personas.map((persona) => {
          // Ensure we have a valid icon name
          const validIconName = validateIconName(persona.icon);
          const IconComponent = getIconComponent(validIconName);
          return persona.id === "auto-detect" ? (
            <ShineBorder 
              key={persona.id}
              borderRadius="0.5rem"
              color="rgba(59, 130, 246, 0.5)"
              animate={true}
              onClick={() => handlePersonaSelect(persona)}
            >
              <div
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg p-3 text-center transition-all",
                  selectedPersonaId === persona.id
                    ? "bg-primary/10 text-primary"
                    : "bg-card hover:bg-accent/50"
                )}
              >
                <div
                  className="mb-2 flex h-8 w-8 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: persona.color,
                  }}
                >
                  <IconComponent className="h-4 w-4 text-white" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">{persona.name}</h4>
                </div>
              </div>
            </ShineBorder>
          ) : (
            <div
              key={persona.id}
              className={cn(
                "group relative flex cursor-pointer flex-col items-center justify-center rounded-lg p-3 text-center transition-all",
                selectedPersonaId === persona.id
                  ? "bg-primary/10 text-primary"
                  : "bg-card hover:bg-accent/50"
              )}
              onClick={() => handlePersonaSelect(persona)}
            >
              {editingPersona === persona.id ? (
                <>
                  <input
                    type="text"
                    className="mb-2 w-full rounded border p-1 text-sm"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <input
                    type="color"
                    className="mb-2 h-8 w-8 cursor-pointer rounded-full border-0"
                    value={editColor}
                    onChange={(e) => setEditColor(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      savePersonaEdit(persona.id);
                    }}
                  >
                    <Save className="mr-1 h-3 w-3" />
                    Save
                  </Button>
                </>
              ) : (
                <>
                  <div className="absolute right-1 top-1 flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditingPersona(persona);
                      }}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePersonaDelete(persona.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <div
                    className="mb-2 flex h-8 w-8 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: persona.color,
                    }}
                  >
                    <IconComponent className="h-4 w-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium">{persona.name}</h4>
                  </div>
                </>
              )}
            </div>
          );
        })}
        <Button
          variant="outline"
          className="flex h-[88px] flex-col items-center justify-center rounded-lg border border-dashed bg-muted text-foreground p-3 text-center hover:bg-muted/90"
          onClick={() => setCreatingPersona(true)}
        >
          <Plus className="mb-2 h-4 w-4" />
          <span className="text-xs">Create manually</span>
        </Button>
      </div>

      {creatingPersona && (
        <Card className="p-4">
          <h4 className="mb-3 text-sm font-medium">Create New Persona</h4>
          
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">
                Name
              </label>
              <input
                type="text"
                className="w-full rounded-md border p-2 text-sm"
                placeholder="e.g., Professional"
                value={newPersonaName}
                onChange={(e) => setNewPersonaName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">
                Prompt
              </label>
              <Textarea
                placeholder="Describe how this persona should respond..."
                className="min-h-[100px] resize-none"
                value={newPersonaPrompt}
                onChange={(e) => setNewPersonaPrompt(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">
                Color
              </label>
              <input 
                type="color" 
                className="h-8 rounded" 
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCreatingPersona(false)}
              >
                Cancel
              </Button>
              <Button 
                size="sm" 
                onClick={handleCreatePersona}
                disabled={!newPersonaName.trim()}
              >
                Create
              </Button>
            </div>
          </div>
        </Card>
      )}

      {selectedPersona && !creatingPersona && !showGenerateForm && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Refine Prompt</h4>
            <HelpPopover
              content={
                <div className="space-y-2 p-1">
                  <p className="text-sm">
                    Customize how the AI responds by editing the persona prompt.
                  </p>
                  <p className="text-sm">
                    Be specific about the tone, style, and approach you want.
                  </p>
                </div>
              }
            />
          </div>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe how you want the AI to respond..."
            className="min-h-[120px] resize-none"
          />
          <div className="flex justify-end">
            <Button 
              size="sm" 
              className="w-full sm:w-auto"
              onClick={savePromptChanges}
            >
              Save Changes
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
