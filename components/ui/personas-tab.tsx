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
  { id: "purple", class: "bg-purple-500" },
  { id: "neutral", class: "bg-neutral-500" },
];

export function PersonasTab() {
  const [personas, setPersonas] = useState<PersonaType[]>(savedPersonas);
  const [selectedPersona, setSelectedPersona] = useState("auto");
  const [prompt, setPrompt] = useState("");
  const [isCreationMode, setIsCreationMode] = useState(false);
  const [newPersonaName, setNewPersonaName] = useState("");
  const [newPersonaPrompt, setNewPersonaPrompt] = useState("");
  const [selectedColor, setSelectedColor] = useState("blue");
  const [editingPersona, setEditingPersona] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editColor, setEditColor] = useState("");

  const handlePersonaSelect = (id: string) => {
    if (editingPersona) return; // Don't allow selection while editing
    
    setSelectedPersona(id);
    const persona = personas.find((p) => p.id === id);
    if (persona) {
      setPrompt(persona.prompt);
    }
  };

  const handleCreatePersona = () => {
    if (!newPersonaName.trim()) return;
    
    const newPersona: PersonaType = {
      id: Date.now().toString(),
      name: newPersonaName,
      prompt: newPersonaPrompt || "Custom persona prompt",
      icon: newPersonaName.charAt(0).toUpperCase(),
      color: `bg-${selectedColor}-500`,
    };
    
    setPersonas([...personas, newPersona]);
    setIsCreationMode(false);
    setNewPersonaName("");
    setNewPersonaPrompt("");
  };
  
  const handleDeletePersona = (id: string) => {
    if (id === "auto") return; // Prevent deleting auto-detect
    setPersonas(personas.filter(p => p.id !== id));
    if (selectedPersona === id) {
      setSelectedPersona("auto");
      const autoPersona = personas.find(p => p.id === "auto");
      if (autoPersona) setPrompt(autoPersona.prompt);
    }
  };
  
  const startEditing = (persona: PersonaType) => {
    if (persona.id === "auto") return; // Prevent editing auto-detect
    
    setEditingPersona(persona.id);
    setEditName(persona.name);
    setEditPrompt(persona.prompt);
    setEditColor(persona.color.replace('bg-', '').replace('-500', ''));
  };
  
  const saveEditing = () => {
    if (!editingPersona || !editName.trim()) return;
    
    setPersonas(personas.map(p => 
      p.id === editingPersona 
        ? {
            ...p, 
            name: editName,
            prompt: editPrompt,
            icon: editName.charAt(0).toUpperCase(),
            color: `bg-${editColor}-500`
          } 
        : p
    ));
    
    setEditingPersona(null);
  };
  
  const cancelEditing = () => {
    setEditingPersona(null);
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
                        A persona is a predefined set of characteristics and instructions that shape how AI responds to your queries. Each persona represents a unique role or expertise that enhances your conversations with specialized knowledge and tone.
                      </p>
                      <div className="bg-muted p-2 rounded-md text-xs italic text-muted-foreground mt-2">
                        "For example, a 'Developer' persona will respond with code examples and technical explanations, while a 'Writer' persona will focus on language quality and creative expression."
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Persona Grid */}
            <div className="grid grid-cols-2 gap-3">
              {personas.map((persona) => (
                <div
                  key={persona.id}
                  className={`relative p-3 border rounded-md cursor-pointer transition-all duration-150 hover:border-primary/50 hover:bg-primary/5 ${
                    selectedPersona === persona.id && !editingPersona
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background"
                  } ${editingPersona === persona.id ? "border-primary/50 bg-primary/5" : ""}`}
                  onClick={() => handlePersonaSelect(persona.id)}
                >
                  {selectedPersona === persona.id && !editingPersona && (
                    <div className="absolute top-2 right-2 h-4 w-4 bg-primary rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                  
                  {editingPersona === persona.id ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full p-1 text-sm border rounded"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                      
                      <div className="flex gap-1 mt-2">
                        {colorOptions.map((color) => (
                          <button
                            key={color.id}
                            className={`h-4 w-4 rounded-full ${color.class} ${
                              editColor === color.id ? "ring-1 ring-offset-1 ring-primary" : ""
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditColor(color.id);
                            }}
                          />
                        ))}
                      </div>
                      
                      <textarea
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        className="w-full p-1 text-xs border rounded mt-2 min-h-[60px]"
                        onClick={(e) => e.stopPropagation()}
                      />
                      
                      <div className="flex justify-end gap-1 mt-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-7 px-2 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            cancelEditing();
                          }}
                        >
                          Cancel
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm" 
                          className="h-7 px-2 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            saveEditing();
                          }}
                        >
                          <Save className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1">
                        <div className={`h-6 w-6 rounded-md ${persona.color} text-white flex items-center justify-center text-xs font-medium`}>
                          {persona.icon}
                        </div>
                        <div className="text-sm font-medium mt-1">{persona.name}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1">
                          {persona.id === "auto" ? "Adapt to context" : persona.prompt.substring(0, 30) + "..."}
                        </div>
                      </div>
                      
                      {persona.id !== "auto" && (
                        <div className="absolute top-2 right-2 flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 hover:opacity-100 focus:opacity-100"
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditing(persona);
                            }}
                          >
                            <Edit className="h-3 w-3 text-muted-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 hover:opacity-100 focus:opacity-100 hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePersona(persona.id);
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </>
                  )}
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
                    The "Prompt refinement" section allows you to customize how the selected persona responds to your specific needs. You can add details, specify expertise areas, or adjust the tone while maintaining the core characteristics of the persona.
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
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 w-7 p-0"
                onClick={() => setIsCreationMode(false)}
              >
                <X className="h-4 w-4" />
              </Button>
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
                <label className="text-sm font-medium">Prompt</label>
                <Textarea
                  value={newPersonaPrompt}
                  onChange={(e) => setNewPersonaPrompt(e.target.value)}
                  className="min-h-[120px]"
                  placeholder="Describe how this persona should respond. For example: Act as a product manager with expertise in agile methodologies and user-centered design..."
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 mt-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setIsCreationMode(false)}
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
