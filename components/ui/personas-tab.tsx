import { useState } from "react";
import { Switch } from "./switch";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, Trash2, Plus, Check, X, ChevronRight } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";

type PersonaType = {
  id: string;
  name: string;
  prompt: string;
  icon: string;
  color: string;
};

const savedPersonas: PersonaType[] = [
  {
    id: "auto",
    name: "Auto-detect",
    prompt: "Adapt to the context of the conversation.",
    icon: "A",
    color: "bg-neutral-500",
  },
  {
    id: "writer",
    name: "Writer",
    prompt: "Act as a professional writer with expertise in creative content, storytelling, and engaging narratives.",
    icon: "W",
    color: "bg-green-500",
  },
  {
    id: "developer",
    name: "Developer",
    prompt: "Act as a professional developer with 10 years of experience in software engineering, architecture, and best practices.",
    icon: "D",
    color: "bg-yellow-500",
  },
  {
    id: "analyst",
    name: "Analyst",
    prompt: "Act as a data analyst with expertise in interpreting complex datasets, creating visualizations, and extracting meaningful insights.",
    icon: "A",
    color: "bg-blue-500",
  },
];

const colorOptions = [
  { id: "blue", class: "bg-blue-500" },
  { id: "green", class: "bg-green-500" },
  { id: "yellow", class: "bg-yellow-500" },
  { id: "red", class: "bg-red-500" },
  { id: "neutral", class: "bg-neutral-500" },
];

export function PersonasTab() {
  const [autoDetect, setAutoDetect] = useState(true);
  const [selectedPersona, setSelectedPersona] = useState("auto");
  const [prompt, setPrompt] = useState("");
  const [isCreationMode, setIsCreationMode] = useState(false);
  const [newPersonaName, setNewPersonaName] = useState("");
  const [newPersonaPrompt, setNewPersonaPrompt] = useState("");
  const [newPersonaDesc, setNewPersonaDesc] = useState("");
  const [selectedColor, setSelectedColor] = useState("blue");

  const handlePersonaSelect = (id: string) => {
    setSelectedPersona(id);
    const persona = savedPersonas.find((p) => p.id === id);
    if (persona) {
      setPrompt(persona.prompt);
    }
  };

  const handleCreatePersona = () => {
    // In a real app, this would add the new persona to the savedPersonas array
    setIsCreationMode(false);
    setNewPersonaName("");
    setNewPersonaPrompt("");
    setNewPersonaDesc("");
  };

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {!isCreationMode ? (
          <motion.div
            key="selection-mode"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium">Select a Persona</h3>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <HelpCircle className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-4" align="start">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">What's a Persona?</h4>
                      <p className="text-sm text-muted-foreground">
                        A persona is a detailed description of characteristics and goals that can be applied to AI interactions. Each persona represents a unique set of attributes that can enrich your conversations.
                      </p>
                      <div className="bg-muted p-2 rounded-md text-xs italic text-muted-foreground mt-2">
                        "A network engineer with a focus on routing protocols and preparing for Cisco certification exams, particularly CCNA."
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Auto-Detect</span>
                <Switch
                  checked={autoDetect}
                  onCheckedChange={setAutoDetect}
                />
              </div>
            </div>

            {/* Persona Grid */}
            <div className="grid grid-cols-2 gap-3">
              {savedPersonas.map((persona) => (
                <div
                  key={persona.id}
                  className={`relative p-3 border rounded-md cursor-pointer transition-all duration-150 hover:border-primary/50 hover:bg-primary/5 hover:-translate-y-0.5 ${
                    selectedPersona === persona.id
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background"
                  }`}
                  onClick={() => handlePersonaSelect(persona.id)}
                >
                  {selectedPersona === persona.id && (
                    <div className="absolute top-2 right-2 h-4 w-4 bg-primary rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                  <div className="flex flex-col gap-1">
                    <div className={`h-6 w-6 rounded-md ${persona.color} text-white flex items-center justify-center text-xs font-medium`}>
                      {persona.icon}
                    </div>
                    <div className="text-sm font-medium mt-1">{persona.name}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1">
                      {persona.id === "auto" ? "Adapt to context" : persona.prompt.substring(0, 30) + "..."}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Create New Button */}
            <Button
              variant="outline"
              className="w-full border-dashed flex items-center justify-center gap-2 h-10"
              onClick={() => setIsCreationMode(true)}
            >
              <Plus className="h-4 w-4" />
              Create new persona
            </Button>

            <div className="h-px bg-border my-4" />

            {/* Prompt Refinement */}
            <div className="space-y-2">
              <div className="relative">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder='Example: "I want you to act as a professional developer with 10 years of experience..."'
                  className="min-h-[100px] pt-6"
                />
                <div className="absolute top-2 left-3 text-xs text-muted-foreground">
                  Prompt refinement
                </div>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-muted-foreground">
                    What's this?
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4" align="start">
                  <p className="text-sm text-muted-foreground">
                    The "Prompt refinement" section allows you to customize or refine how an existing persona is applied in a specific conversation. It's for making quick adjustments to the selected persona without creating a brand new one.
                  </p>
                </PopoverContent>
              </Popover>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" size="sm">
                Save
              </Button>
              <Button size="sm">
                Apply
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="creation-mode"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Create New Persona</h3>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <input
                  type="text"
                  value={newPersonaName}
                  onChange={(e) => setNewPersonaName(e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                  placeholder="e.g., Product Manager"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Icon Color</label>
                <div className="flex gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.id}
                      className={`h-6 w-6 rounded-full ${color.class} ${
                        selectedColor === color.id
                          ? "ring-2 ring-offset-2 ring-primary"
                          : ""
                      }`}
                      onClick={() => setSelectedColor(color.id)}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description (optional)</label>
                <input
                  type="text"
                  value={newPersonaDesc}
                  onChange={(e) => setNewPersonaDesc(e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                  placeholder="e.g., Product strategy and roadmap"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Persona Prompt</label>
                <Textarea
                  value={newPersonaPrompt}
                  onChange={(e) => setNewPersonaPrompt(e.target.value)}
                  placeholder="Enter the prompt that defines this persona..."
                  className="min-h-[100px]"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => setIsCreationMode(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleCreatePersona}>
                Create
                <Check className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
