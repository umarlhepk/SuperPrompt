import { useState, useEffect } from "react";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Trash2, 
  Plus, 
  Edit, 
  Save, 
  Loader2, 
  Settings2, 
  Star, 
  Copy, 
  Download, 
  Sparkles as SparklesIcon, 
  TrendingUp, 
  ArrowUpRight,
  FileText,
  Zap,
  Crown,
  CheckCircle2,
  MoreHorizontal
} from "lucide-react";
import { ShineBorder } from "./shine-border";
import { HelpPopover } from "./help-popover";
import { Badge } from "./badge";
import { cn } from "@/lib/utils";
import { 
  Wand2, 
  Sparkles, 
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

// Gamma.app inspired gradient definitions
const gradientTemplates = [
  {
    id: "blue-purple",
    gradient: "bg-gradient-to-br from-blue-400/80 via-purple-400/70 to-indigo-500/80",
    shadowColor: "shadow-blue-500/20",
    textColor: "text-white",
    overlayGradient: "from-blue-500/10 to-purple-500/10"
  },
  {
    id: "green-lime", 
    gradient: "bg-gradient-to-br from-emerald-400/80 via-green-400/70 to-lime-500/80",
    shadowColor: "shadow-emerald-500/20",
    textColor: "text-white",
    overlayGradient: "from-emerald-500/10 to-lime-500/10"
  },
  {
    id: "purple-pink",
    gradient: "bg-gradient-to-br from-purple-400/80 via-pink-400/70 to-rose-500/80", 
    shadowColor: "shadow-purple-500/20",
    textColor: "text-white",
    overlayGradient: "from-purple-500/10 to-pink-500/10"
  },
  {
    id: "yellow-orange",
    gradient: "bg-gradient-to-br from-yellow-400/80 via-orange-400/70 to-red-500/80",
    shadowColor: "shadow-yellow-500/20", 
    textColor: "text-white",
    overlayGradient: "from-yellow-500/10 to-orange-500/10"
  },
  {
    id: "cyan-blue",
    gradient: "bg-gradient-to-br from-cyan-400/80 via-blue-400/70 to-indigo-500/80",
    shadowColor: "shadow-cyan-500/20",
    textColor: "text-white", 
    overlayGradient: "from-cyan-500/10 to-blue-500/10"
  },
  {
    id: "violet-purple",
    gradient: "bg-gradient-to-br from-violet-400/80 via-purple-400/70 to-fuchsia-500/80",
    shadowColor: "shadow-violet-500/20",
    textColor: "text-white",
    overlayGradient: "from-violet-500/10 to-purple-500/10"
  }
];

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
    activeQuestionnaire,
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
  };

  // Show full-window questionnaire wizard if open
  if (isQuestionnaireOpen) {
    return (
      <QuestionnaireWizard 
        isOpen={true} 
        onClose={closeQuestionnaire} 
      />
    );
  }

  // Gamma.app inspired template card component
  const TemplateCard = ({ template, gradientStyle, index }: { template: any, gradientStyle: any, index: number }) => {
    const IconComponent = iconMap[template.icon as IconType] || Bot;
    const isSelected = selectedPersonaId === template.id || activeTemplateId === template.id;
    const isDefault = template.id === "auto-detect";
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, duration: 0.5 }}
        className="group relative h-48 cursor-pointer"
        onClick={() => handleTemplateSelect(template)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Main Card */}
        <div className={cn(
          "relative h-full w-full rounded-2xl p-5 transition-all duration-300",
          gradientStyle.gradient,
          gradientStyle.shadowColor,
          "shadow-lg hover:shadow-xl",
          "border border-white/20 dark:border-white/10",
          "backdrop-blur-sm",
          isSelected && "ring-2 ring-white/40 shadow-2xl scale-[1.02]"
        )}>
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-4 right-4 h-16 w-16 rounded-full bg-white/20 blur-xl"></div>
            <div className="absolute bottom-4 left-4 h-12 w-12 rounded-full bg-white/15 blur-lg"></div>
          </div>

          {/* Action Menu */}
          {!isDefault && (
            <div className="absolute right-3 top-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 bg-white/20 hover:bg-white/30 text-white border-0 rounded-lg backdrop-blur-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (template.category === 'custom') {
                      duplicateTemplate(template.id);
                    }
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 bg-red-500/20 hover:bg-red-500/30 text-white border-0 rounded-lg backdrop-blur-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTemplateDelete(template);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}

          {/* Content Container */}
          <div className="relative z-10 flex h-full flex-col justify-between">
            {/* Header */}
            <div className="space-y-3">
              {/* Icon */}
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                  <IconComponent className="h-6 w-6 text-white" />
                </div>
                
                {isDefault && (
                  <Badge className="bg-white/20 text-white border-white/30 text-xs font-medium backdrop-blur-sm">
                    Default
                  </Badge>
                )}
                
                {isSelected && (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/30 backdrop-blur-sm">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>

              {/* Title & Category */}
              <div className="space-y-1">
                <h3 className={cn(
                  "text-lg font-bold tracking-tight leading-tight",
                  gradientStyle.textColor
                )}>
                  {template.name}
                </h3>
                <p className={cn(
                  "text-sm opacity-90 leading-relaxed",
                  gradientStyle.textColor
                )}>
                  {template.category === 'custom' ? 'Custom Template' : 
                   template.id === 'auto-detect' ? 'Auto Context' : 'System Template'}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
              {/* Usage Stats */}
              <div className="space-y-0.5">
                {template.customTemplate?.usageCount && (
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3 text-white/80" />
                    <span className="text-xs text-white/80 font-medium">
                      {template.customTemplate.usageCount} uses
                    </span>
                  </div>
                )}
                {template.customTemplate?.rating && (
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={cn(
                          "h-3 w-3",
                          i < template.customTemplate.rating
                            ? "text-yellow-300 fill-yellow-300"
                            : "text-white/40"
                        )}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Quality Badge */}
              {template.customTemplate?.qualityLevel && (
                <Badge className="bg-white/20 text-white border-white/30 text-xs backdrop-blur-sm">
                  {template.customTemplate.qualityLevel}
                </Badge>
              )}
            </div>
          </div>

          {/* Subtle Overlay */}
          <div className={cn(
            "absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100",
            `bg-gradient-to-br ${gradientStyle.overlayGradient}`
          )} />
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6 px-5 py-4">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground tracking-tight">Templates</h2>
            <p className="text-sm text-muted-foreground">Professional prompt templates</p>
          </div>
        </div>
      </div>

      {/* Create New Template CTA */}
      <motion.div
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500/90 via-indigo-500/80 to-blue-600/90 p-6 shadow-xl"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-4 -right-4 h-24 w-24 rounded-full bg-white/30 blur-2xl"></div>
          <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-white/20 blur-xl"></div>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-white" />
              <h3 className="text-lg font-bold text-white">Create New Template</h3>
            </div>
            <p className="text-sm text-white/90">Build AI-powered templates with advanced prompt engineering</p>
          </div>
          
          <Button
            onClick={handleCreateCustomTemplate}
            className="bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm font-semibold px-6 py-2.5 rounded-xl transition-all duration-200 hover:shadow-lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create
          </Button>
        </div>
      </motion.div>

      {/* Templates Grid */}
      <div className="space-y-4">
        {/* Default Templates */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-foreground">Default Templates</h3>
          <div className="grid grid-cols-2 gap-4">
            {allTemplates
              .filter(template => template.category === 'default')
              .map((template, index) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  gradientStyle={gradientTemplates[index % gradientTemplates.length]}
                  index={index}
                />
              ))}
          </div>
        </div>

        {/* Custom Templates */}
        {allTemplates.filter(t => t.category === 'custom').length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Custom Templates</h3>
              <Badge variant="secondary" className="text-xs">
                {allTemplates.filter(t => t.category === 'custom').length} templates
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {allTemplates
                .filter(template => template.category === 'custom')
                .map((template, index) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    gradientStyle={gradientTemplates[(index + 2) % gradientTemplates.length]}
                    index={index}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

