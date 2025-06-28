import { useState, useEffect } from "react";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Edit, Save, Loader2, Settings2, Star, Copy, Download } from "lucide-react";
import { ShineBorder } from "./shine-border";
import { HelpPopover } from "./help-popover";
import { Badge } from "./badge";
import { cn } from "@/lib/utils";
import { 
  Wand2, 
  Sparkles, 
  Zap, 
  Brain, 
  Bot, 
  Code, 
  Coffee, 
  Book 
} from "lucide-react";
import { usePersonasStore, type PersonaType, type IconType } from "@/lib/store/usePersonasStore";
import { usePersonalizationStore } from "@/lib/store/usePersonalizationStore";
import { QuestionnaireWizard } from "./questionnaire-wizard";

// Icon mapping for rendering
const iconMap = {
  sparkles: Sparkles,
  wand2: Wand2,
  zap: Zap,
  brain: Brain,
  bot: Bot,
  code: Code,
  coffee: Coffee,
  book: Book,
};

const colorOptions = [
  { id: "#3B82F6", label: "Blue", class: "bg-blue-500" },
  { id: "#10B981", label: "Green", class: "bg-green-500" },
  { id: "#F59E0B", label: "Yellow", class: "bg-yellow-500" },
  { id: "#EF4444", label: "Red", class: "bg-red-500" },
  { id: "#8B5CF6", label: "Purple", class: "bg-purple-500" },
  { id: "#6B7280", label: "Gray", class: "bg-gray-500" },
];

const iconOptions: { id: IconType; label: string }[] = [
  { id: "sparkles", label: "Sparkles" },
  { id: "wand2", label: "Magic Wand" },
  { id: "zap", label: "Lightning" },
  { id: "brain", label: "Brain" },
  { id: "bot", label: "Bot" },
  { id: "code", label: "Code" },
  { id: "coffee", label: "Coffee" },
  { id: "book", label: "Book" },
];

export function PersonasTab() {
  const {
    personas,
    selectedPersonaId,
    isGeneratingPersona,
    generationPrompt,
    addPersona,
    updatePersona,
    deletePersona,
    selectPersona,
    generatePersona,
    setGenerationPrompt,
  } = usePersonasStore();

  const {
    customTemplates,
    activeTemplateId,
    isQuestionnaireOpen,
    startQuestionnaire,
    openQuestionnaire,
    closeQuestionnaire,
    setActiveTemplate,
    deleteCustomTemplate,
    duplicateTemplate,
    updateTemplateRating,
    trackTemplateUsage
  } = usePersonalizationStore();

  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(
    personas.find((p) => p.id === selectedPersonaId) || null
  );
  const [prompt, setPrompt] = useState(selectedPersona?.prompt || "");
  const [creatingPersona, setCreatingPersona] = useState(false);
  const [newPersonaName, setNewPersonaName] = useState("");
  const [newPersonaPrompt, setNewPersonaPrompt] = useState("");
  const [selectedColor, setSelectedColor] = useState("#3B82F6");
  const [selectedIcon, setSelectedIcon] = useState<IconType>("bot");
  const [editingPersona, setEditingPersona] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editColor, setEditColor] = useState("");
  const [editIcon, setEditIcon] = useState<IconType>("bot");

  // Update local state when store changes
  useEffect(() => {
    const currentPersona = personas.find((p) => p.id === selectedPersonaId);
    if (currentPersona) {
      setSelectedPersona(currentPersona);
      setPrompt(currentPersona.prompt);
    }
  }, [personas, selectedPersonaId]);

  const handlePersonaSelect = (persona: PersonaType) => {
    selectPersona(persona.id);
    setSelectedPersona(persona);
    setPrompt(persona.prompt);
  };

  const handlePersonaDelete = (id: string) => {
    if (id === "auto-detect") return; // Prevent deleting auto-detect
    deletePersona(id);
    
    // Update local state if this was the selected persona
    if (selectedPersona?.id === id) {
      const autoDetectPersona = personas.find((p) => p.id === "auto-detect");
      if (autoDetectPersona) {
        setSelectedPersona(autoDetectPersona);
        setPrompt(autoDetectPersona.prompt);
      }
    }
  };

  const handleCreatePersona = () => {
    if (!newPersonaName.trim() || !newPersonaPrompt.trim()) return;
    
    addPersona({
      name: newPersonaName,
      prompt: newPersonaPrompt,
      icon: selectedIcon,
      color: selectedColor,
    });

    // Reset form
    setNewPersonaName("");
    setNewPersonaPrompt("");
    setSelectedColor("#3B82F6");
    setSelectedIcon("bot");
    setCreatingPersona(false);
  };

  const startEditingPersona = (persona: PersonaType) => {
    if (persona.id === "auto-detect") return;
    setEditingPersona(persona.id);
    setEditName(persona.name);
    setEditPrompt(persona.prompt);
    setEditColor(persona.color);
    setEditIcon(persona.icon);
  };

  const savePersonaEdit = (id: string) => {
    if (!editName.trim()) return;
    
    updatePersona(id, {
      name: editName,
      prompt: editPrompt,
      color: editColor,
      icon: editIcon,
    });
    
    setEditingPersona(null);
  };

  const handleGeneratePersona = async () => {
    if (!generationPrompt.trim()) return;
    await generatePersona(generationPrompt);
    setGenerationPrompt("");
  };

  const savePromptChanges = () => {
    if (selectedPersona && selectedPersona.id !== "auto-detect") {
      updatePersona(selectedPersona.id, { prompt });
    }
  };

  // Combine personas and custom templates for display
  const allTemplates = [
    ...personas.map(p => ({ ...p, category: 'default' as const })),
    ...customTemplates.map(t => ({
      id: t.id,
      name: t.name,
      prompt: t.basePrompt,
      icon: t.icon,
      color: t.color,
      category: 'custom' as const,
      customTemplate: t
    }))
  ];

  const handleTemplateSelect = (template: any) => {
    if (template.category === 'custom') {
      setActiveTemplate(template.id);
      trackTemplateUsage(template.id);
    } else {
      selectPersona(template.id);
    }
    setSelectedPersona(template);
    setPrompt(template.prompt);
  };

  const handleTemplateDelete = (template: any) => {
    if (template.category === 'custom') {
      deleteCustomTemplate(template.id);
    } else {
      handlePersonaDelete(template.id);
    }
  };

  const handleCreateCustomTemplate = () => {
    startQuestionnaire();
    openQuestionnaire();
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">AI Personas & Templates</h3>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleCreateCustomTemplate}
              className="gap-2"
            >
              <Settings2 size={14} />
              Create Custom
            </Button>
            <HelpPopover
              content={
                <div className="space-y-2 p-1">
                  <p className="text-sm">
                    <strong>Default Personas:</strong> Pre-built AI personalities with different communication styles.
                  </p>
                  <p className="text-sm">
                    <strong>Custom Templates:</strong> AI assistants tailored to your specific role, industry, and preferences.
                  </p>
                  <p className="text-sm">
                    Click "Create Custom" to build a personalized template using our questionnaire wizard.
                  </p>
                </div>
              }
            />
          </div>
        </div>

      {/* Template grid */}
      <div className="grid grid-cols-2 gap-3">
        {allTemplates.map((template) => {
          const IconComponent = iconMap[template.icon] || Bot;
          
          return template.id === "auto-detect" ? (
            <ShineBorder
              key={template.id}
              borderRadius="0.5rem"
              color="rgba(59, 130, 246, 0.5)"
              animate={true}
              onClick={() => handleTemplateSelect(template)}
            >
              <div
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg p-3 text-center transition-all",
                  (selectedPersonaId === template.id || activeTemplateId === template.id)
                    ? "bg-primary/10 text-primary"
                    : "bg-card hover:bg-accent/50"
                )}
              >
                <div
                  className="mb-2 flex h-8 w-8 items-center justify-center rounded-full"
                  style={{ backgroundColor: template.color }}
                >
                  <IconComponent className="h-4 w-4 text-white" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">{template.name}</h4>
                </div>
              </div>
            </ShineBorder>
          ) : (
            <div
              key={template.id}
              className={cn(
                "group relative flex cursor-pointer flex-col items-center justify-center rounded-lg p-3 text-center transition-all border",
                (selectedPersonaId === template.id || activeTemplateId === template.id)
                  ? "bg-primary/10 text-primary border-primary/20"
                  : "bg-card hover:bg-accent/50 border-border"
              )}
              onClick={() => handleTemplateSelect(template)}
            >
              {template.category === 'custom' ? (
                <div className="w-full space-y-2">
                  <div className="absolute right-1 top-1 flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateTemplate(template.id);
                      }}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTemplateDelete(template);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <div
                    className="mb-2 flex h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: template.color }}
                  >
                    <IconComponent className="h-4 w-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium">{template.name}</h4>
                    <Badge variant="secondary" className="text-xs">Custom</Badge>
                                         {template.customTemplate?.usageCount && (
                       <div className="text-xs text-muted-foreground">
                         Used {template.customTemplate.usageCount} times
                       </div>
                     )}
                  </div>
                </div>
              ) : editingPersona === template.id ? (
                <div className="w-full space-y-2" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="text"
                    className="w-full rounded border p-1 text-sm"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Persona name"
                  />
                  <select
                    className="w-full rounded border p-1 text-sm"
                    value={editIcon}
                    onChange={(e) => setEditIcon(e.target.value as IconType)}
                  >
                    {iconOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="color"
                    className="w-full h-8 cursor-pointer rounded border"
                    value={editColor}
                    onChange={(e) => setEditColor(e.target.value)}
                  />
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setEditingPersona(null)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1"
                      onClick={() => savePersonaEdit(template.id)}
                    >
                      <Save className="mr-1 h-3 w-3" />
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="absolute right-1 top-1 flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditingPersona(template);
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
                        handleTemplateDelete(template);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <div
                    className="mb-2 flex h-8 w-8 items-center justify-center rounded-full"
                    style={{ backgroundColor: template.color }}
                  >
                    <IconComponent className="h-4 w-4 text-white" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-medium">{template.name}</h4>
                  </div>
                </>
              )}
            </div>
          );
        })}
        
        <Button
          variant="outline"
          className="flex h-[88px] flex-col items-center justify-center rounded-lg border border-dashed p-3 text-center hover:bg-accent/50"
          onClick={() => setCreatingPersona(true)}
        >
          <Plus className="mb-2 h-4 w-4" />
          <span className="text-xs">Create new persona</span>
        </Button>
      </div>

      {/* AI Generation */}
      <Card className="p-4">
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Generate AI Persona</h4>
          <Textarea
            placeholder="Describe the type of AI assistant you need (e.g., 'A coding expert who explains complex algorithms simply')"
            className="min-h-[60px] resize-none"
            value={generationPrompt}
            onChange={(e) => setGenerationPrompt(e.target.value)}
          />
          <Button 
            onClick={handleGeneratePersona} 
            disabled={isGeneratingPersona || !generationPrompt.trim()}
            className="w-full"
          >
            {isGeneratingPersona ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Persona
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Manual Creation */}
      {creatingPersona && (
        <Card className="p-4">
          <h4 className="mb-3 text-sm font-medium">Create New Persona</h4>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Name</label>
              <input
                type="text"
                className="w-full rounded-md border p-2 text-sm"
                placeholder="e.g., Professional"
                value={newPersonaName}
                onChange={(e) => setNewPersonaName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Prompt</label>
              <Textarea
                placeholder="Describe how this persona should respond..."
                className="min-h-[100px] resize-none"
                value={newPersonaPrompt}
                onChange={(e) => setNewPersonaPrompt(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Icon</label>
                <select
                  className="w-full rounded-md border p-2 text-sm"
                  value={selectedIcon}
                  onChange={(e) => setSelectedIcon(e.target.value as IconType)}
                >
                  {iconOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-muted-foreground">Color</label>
                <div className="grid grid-cols-3 gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      className={cn(
                        "h-8 rounded border-2 transition-all",
                        color.class,
                        selectedColor === color.id
                          ? "border-foreground scale-110"
                          : "border-transparent hover:scale-105"
                      )}
                      onClick={() => setSelectedColor(color.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setCreatingPersona(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleCreatePersona}>
                Create
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Prompt refinement */}
      {selectedPersona && !creatingPersona && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">Refine Prompt</h4>
            <HelpPopover
              content={
                <div className="space-y-2 p-1">
                  <p className="text-sm">Customize how the AI responds by editing the persona prompt.</p>
                  <p className="text-sm">Be specific about the tone, style, and approach you want.</p>
                </div>
              }
            />
          </div>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe how you want the AI to respond..."
            className="min-h-[120px] resize-none"
            disabled={selectedPersona.id === "auto-detect"}
          />
          {selectedPersona.id !== "auto-detect" && (
            <div className="flex justify-end">
              <Button size="sm" onClick={savePromptChanges} className="w-full sm:w-auto">
                Save Changes
              </Button>
            </div>
          )}
        </div>
      )}
    </div>

    <QuestionnaireWizard 
      isOpen={isQuestionnaireOpen} 
      onClose={closeQuestionnaire} 
    />
  </>
  );
}
