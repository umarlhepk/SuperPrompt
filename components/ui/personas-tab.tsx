import { useState } from "react";
import { Switch } from "./switch";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, Trash2, Plus, Check, X, ChevronRight, Edit, Save } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { ShineBorder } from "./shine-border";
import { HelpPopover } from "./help-popover";
import { cn } from "@/lib/utils";
import { Wand2, Sparkles, Zap, Brain, Bot } from "lucide-react";

type PersonaType = {
  id: string;
  name: string;
  prompt: string;
  icon: any;
  color: string;
};

const savedPersonas: PersonaType[] = [
  {
    id: "auto-detect",
    name: "Auto Detect",
    prompt: "Analyze the context and choose the most appropriate persona automatically.",
    icon: Sparkles,
    color: "#3B82F6",
  },
  {
    id: "creative",
    name: "Creative",
    prompt: "Be imaginative, think outside the box, and provide unique perspectives.",
    icon: Wand2,
    color: "#8B5CF6",
  },
  {
    id: "efficient",
    name: "Efficient",
    prompt: "Be concise, direct, and focused on delivering solutions quickly.",
    icon: Zap,
    color: "#10B981",
  },
  {
    id: "analytical",
    name: "Analytical",
    prompt: "Provide detailed analysis, consider multiple perspectives, and be thorough.",
    icon: Brain,
    color: "#F59E0B",
  },
  {
    id: "helpful",
    name: "Helpful",
    prompt: "Focus on being supportive, understanding, and providing practical assistance.",
    icon: Bot,
    color: "#EC4899",
  },
];

const colorOptions = [
  { id: "blue", class: "bg-blue-500" },
  { id: "green", class: "bg-green-500" },
  { id: "yellow", class: "bg-yellow-500" },
  { id: "red", class: "bg-red-500" },
  { id: "purple", class: "bg-purple-500" },
  { id: "neutral", class: "bg-neutral-500" },
];

export function PersonasTab() {
  const [autoDetect, setAutoDetect] = useState(true);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(
    savedPersonas.find((p) => p.id === "auto-detect") || null
  );
  const [prompt, setPrompt] = useState(selectedPersona?.prompt || "");
  const [creatingPersona, setCreatingPersona] = useState(false);
  const [newPersonaName, setNewPersonaName] = useState("");
  const [newPersonaPrompt, setNewPersonaPrompt] = useState("");
  const [selectedColor, setSelectedColor] = useState("blue");
  const [editingPersona, setEditingPersona] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editColor, setEditColor] = useState("");

  const handlePersonaSelect = (persona: PersonaType) => {
    setSelectedPersona(persona);
    setPrompt(persona.prompt);
  };

  const handlePersonaDelete = (id: string) => {
    if (id === "auto-detect") return; // Prevent deleting auto-detect
    
    // If the deleted persona is selected, select auto-detect
    if (selectedPersona?.id === id) {
      const autoDetectPersona = savedPersonas.find(p => p.id === "auto-detect");
      if (autoDetectPersona) {
        setSelectedPersona(autoDetectPersona);
        setPrompt(autoDetectPersona.prompt);
      }
    }
    
    // Remove from savedPersonas (in a real app, this would update state or call an API)
    console.log(`Deleting persona: ${id}`);
  };

  const handleCreatePersona = () => {
    if (!newPersonaName.trim()) return;
    
    // In a real app, this would add to state or call an API
    console.log(`Creating new persona: ${newPersonaName}`);
    
    // Reset form
    setNewPersonaName("");
    setCreatingPersona(false);
  };

  const startEditingPersona = (persona: PersonaType) => {
    if (persona.id === "auto-detect") return; // Prevent editing auto-detect
    
    setEditingPersona(persona.id);
    setEditName(persona.name);
    setEditPrompt(persona.prompt);
    setEditColor(persona.color);
  };

  const savePersonaEdit = (id: string) => {
    if (!editName.trim()) return;
    
    // In a real app, this would update state or call an API
    console.log(`Updating persona ${id}: ${editName}`);
    
    // Reset editing state
    setEditingPersona(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Personas</h3>
        <HelpPopover
          content={
            <div className="space-y-2 p-1">
              <p className="text-sm">
                Personas shape how AI responds to your prompts. Each persona has a unique style and tone.
              </p>
              <p className="text-sm">
                Select a persona before sending a prompt to get responses tailored to that persona's style.
              </p>
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {savedPersonas.map((persona) => (
          persona.id === "auto-detect" ? (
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
                  selectedPersona?.id === persona.id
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
                  <persona.icon className="h-4 w-4 text-white" />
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
                selectedPersona?.id === persona.id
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
                    <persona.icon className="h-4 w-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium">{persona.name}</h4>
                  </div>
                </>
              )}
            </div>
          )
        ))}
        <Button
          variant="outline"
          className="flex h-[88px] flex-col items-center justify-center rounded-lg border border-dashed bg-primary text-primary-foreground p-3 text-center hover:bg-primary/90"
          onClick={() => setCreatingPersona(true)}
        >
          <Plus className="mb-2 h-4 w-4" />
          <span className="text-xs">Create new persona</span>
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
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">
                Color
              </label>
              <input type="color" className="h-8 rounded" defaultValue="#6366F1" />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCreatingPersona(false)}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={handleCreatePersona}>
                Create
              </Button>
            </div>
          </div>
        </Card>
      )}

      {selectedPersona && !creatingPersona && (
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
            <Button size="sm" className="w-full sm:w-auto">
              Save Changes
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
