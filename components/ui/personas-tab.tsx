import { useState, useEffect } from "react";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Edit, Save, Loader2, Settings2, Star, Copy, Download, Sparkles as SparklesIcon, TrendingUp, ArrowUpRight, FileText, Layout } from "lucide-react";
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

// Premium gradient configurations
const gradientStyles = [
  {
    id: 'blue-purple',
    background: 'bg-gradient-to-br from-blue-400/80 via-indigo-500/70 to-purple-600/80',
    hover: 'hover:from-blue-500/90 hover:via-indigo-600/80 hover:to-purple-700/90',
    shadow: 'shadow-blue-500/20',
    hoverShadow: 'hover:shadow-blue-500/30'
  },
  {
    id: 'green-lime',
    background: 'bg-gradient-to-br from-green-400/80 via-emerald-500/70 to-lime-500/80',
    hover: 'hover:from-green-500/90 hover:via-emerald-600/80 hover:to-lime-600/90',
    shadow: 'shadow-green-500/20',
    hoverShadow: 'hover:shadow-green-500/30'
  },
  {
    id: 'purple-pink',
    background: 'bg-gradient-to-br from-purple-500/80 via-fuchsia-500/70 to-pink-500/80',
    hover: 'hover:from-purple-600/90 hover:via-fuchsia-600/80 hover:to-pink-600/90',
    shadow: 'shadow-purple-500/20',
    hoverShadow: 'hover:shadow-purple-500/30'
  },
  {
    id: 'yellow-orange',
    background: 'bg-gradient-to-br from-yellow-400/80 via-amber-500/70 to-orange-500/80',
    hover: 'hover:from-yellow-500/90 hover:via-amber-600/80 hover:to-orange-600/90',
    shadow: 'shadow-yellow-500/20',
    hoverShadow: 'hover:shadow-yellow-500/30'
  },
  {
    id: 'cyan-blue',
    background: 'bg-gradient-to-br from-cyan-400/80 via-sky-500/70 to-blue-500/80',
    hover: 'hover:from-cyan-500/90 hover:via-sky-600/80 hover:to-blue-600/90',
    shadow: 'shadow-cyan-500/20',
    hoverShadow: 'hover:shadow-cyan-500/30'
  },
  {
    id: 'rose-red',
    background: 'bg-gradient-to-br from-rose-400/80 via-pink-500/70 to-red-500/80',
    hover: 'hover:from-rose-500/90 hover:via-pink-600/80 hover:to-red-600/90',
    shadow: 'shadow-rose-500/20',
    hoverShadow: 'hover:shadow-rose-500/30'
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

  // Get gradient for template by index
  const getGradientForTemplate = (index: number) => {
    return gradientStyles[index % gradientStyles.length];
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

  return (
    <div className="space-y-6 px-5 py-4">
      {/* Header with Template Icon */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
          <Layout className="w-4 h-4 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 tracking-tight">Templates</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Personalized AI assistant templates</p>
        </div>
      </div>

      {/* 2-Column Responsive Grid */}
      <div className="grid grid-cols-2 gap-4 auto-rows-fr">
        {/* Default Auto-Detect Template */}
        <motion.div
          className={cn(
            "group relative cursor-pointer rounded-2xl p-6 transition-all duration-300 min-h-[200px] flex flex-col",
            "bg-gradient-to-br from-blue-400/85 via-indigo-500/75 to-purple-600/85",
            "hover:from-blue-500/95 hover:via-indigo-600/85 hover:to-purple-700/95",
            "shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35",
            "border border-white/20 backdrop-blur-sm",
            "hover:scale-[1.02] active:scale-[0.98]",
            (selectedPersonaId === "auto-detect" || activeTemplateId === "auto-detect")
              ? "ring-2 ring-white/50 shadow-2xl"
              : ""
          )}
          onClick={() => handleTemplateSelect(allTemplates.find(t => t.id === "auto-detect"))}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          role="button"
          tabIndex={0}
          aria-label="Default Auto-Detect Template"
        >
          {/* Background Graphics */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-white/10 blur-xl"></div>
            <div className="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-white/15 blur-lg"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-white/5 blur-2xl"></div>
          </div>

          {/* Content Header */}
          <div className="relative z-10 flex items-start justify-between mb-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30">
              <Brain className="w-6 h-6 text-white" />
            </div>
            {(selectedPersonaId === "auto-detect" || activeTemplateId === "auto-detect") && (
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white/30 backdrop-blur-sm">
                <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
              </div>
            )}
          </div>

          {/* Content Body */}
          <div className="relative z-10 flex-1 flex flex-col justify-center">
            <h3 className="text-xl font-bold text-white mb-2 leading-tight">Default</h3>
            <p className="text-sm text-white/90 font-medium mb-1">Auto Detect</p>
            <p className="text-xs text-white/75 leading-relaxed">Adapts to conversation context automatically</p>
          </div>

          {/* Content Footer */}
          <div className="relative z-10 pt-4 border-t border-white/20">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/80 font-medium">Built-in</span>
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-white/60"></div>
                <div className="w-1 h-1 rounded-full bg-white/40"></div>
                <div className="w-1 h-1 rounded-full bg-white/20"></div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Create New Template Card */}
        <motion.div
          className={cn(
            "group relative cursor-pointer rounded-2xl p-6 transition-all duration-300 min-h-[200px] flex flex-col",
            "bg-gradient-to-br from-purple-500/85 via-fuchsia-500/75 to-pink-500/85",
            "hover:from-purple-600/95 hover:via-fuchsia-600/85 hover:to-pink-600/95",
            "shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/35",
            "border border-white/20 backdrop-blur-sm",
            "hover:scale-[1.02] active:scale-[0.98]"
          )}
          onClick={handleCreateCustomTemplate}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          role="button"
          tabIndex={0}
          aria-label="Create New Template"
        >
          {/* Background Graphics */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-white/10 blur-xl"></div>
            <div className="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-white/15 blur-lg"></div>
            <div className="absolute top-1/3 right-1/3 w-8 h-8 rounded-full bg-white/10 blur-md"></div>
          </div>

          {/* Content Header */}
          <div className="relative z-10 flex items-start justify-between mb-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <ArrowUpRight className="w-5 h-5 text-white/80" />
            </div>
          </div>

          {/* Content Body */}
          <div className="relative z-10 flex-1 flex flex-col justify-center">
            <h3 className="text-xl font-bold text-white mb-2 leading-tight">Create New</h3>
            <p className="text-sm text-white/90 font-medium mb-1">Custom Template</p>
            <p className="text-xs text-white/75 leading-relaxed">Build personalized AI assistants with advanced prompting</p>
          </div>

          {/* Content Footer */}
          <div className="relative z-10 pt-4 border-t border-white/20">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/80 font-medium">Personalized</span>
              <div className="flex items-center gap-1">
                <SparklesIcon className="w-3 h-3 text-white/60" />
                <span className="text-xs text-white/60 font-medium">AI Powered</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Custom Templates */}
        {allTemplates
          .filter(template => template.category === 'custom')
          .map((template, index) => {
            const IconComponent = iconMap[template.icon] || Bot;
            const gradient = getGradientForTemplate(index + 2); // +2 to skip default cards
            
            return (
              <motion.div
                key={template.id}
                className={cn(
                  "group relative cursor-pointer rounded-2xl p-6 transition-all duration-300 min-h-[200px] flex flex-col",
                  gradient.background,
                  gradient.hover,
                  `shadow-lg ${gradient.shadow} hover:shadow-xl ${gradient.hoverShadow}`,
                  "border border-white/20 backdrop-blur-sm",
                  "hover:scale-[1.02] active:scale-[0.98]",
                  (selectedPersonaId === template.id || activeTemplateId === template.id)
                    ? "ring-2 ring-white/50 shadow-2xl"
                    : ""
                )}
                onClick={() => handleTemplateSelect(template)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                layout
                role="button"
                tabIndex={0}
                aria-label={`Template: ${template.name}`}
              >
                {/* Background Graphics */}
                <div className="absolute inset-0 overflow-hidden rounded-2xl">
                  <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-white/10 blur-xl"></div>
                  <div className="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-white/15 blur-lg"></div>
                  <div className="absolute top-1/2 left-1/3 w-6 h-6 rounded-full bg-white/10 blur-sm"></div>
                </div>

                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 transition-all duration-200 group-hover:opacity-100 z-20">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-lg text-white hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      duplicateTemplate(template.id);
                    }}
                    aria-label="Duplicate template"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 bg-red-500/20 hover:bg-red-500/30 backdrop-blur-sm border border-red-300/30 rounded-lg text-white hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTemplateDelete(template);
                    }}
                    aria-label="Delete template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>

                {/* Content Header */}
                <div className="relative z-10 flex items-start justify-between mb-4">
                  <div 
                    className="flex items-center justify-center w-12 h-12 rounded-xl backdrop-blur-sm border border-white/30"
                    style={{ backgroundColor: `${template.color}40` }}
                  >
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  {(selectedPersonaId === template.id || activeTemplateId === template.id) && (
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white/30 backdrop-blur-sm">
                      <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                    </div>
                  )}
                </div>

                {/* Content Body */}
                <div className="relative z-10 flex-1 flex flex-col justify-center">
                  <h3 className="text-xl font-bold text-white mb-2 leading-tight line-clamp-2">{template.name}</h3>
                  <p className="text-sm text-white/90 font-medium mb-1">Custom Template</p>
                  <p className="text-xs text-white/75 leading-relaxed line-clamp-3">
                    {template.customTemplate?.description || "Personalized AI assistant template"}
                  </p>
                </div>

                                 {/* Content Footer */}
                 <div className="relative z-10 pt-4 border-t border-white/20">
                   <div className="flex items-center justify-between">
                     <span className="text-xs text-white/80 font-medium">Custom</span>
                     <div className="flex items-center gap-1">
                       <SparklesIcon className="w-3 h-3 text-white/60" />
                       <span className="text-xs text-white/60 font-medium">Personalized</span>
                     </div>
                   </div>
                 </div>
              </motion.div>
            );
          })}
      </div>

      {/* Empty State for Custom Templates */}
      {allTemplates.filter(t => t.category === 'custom').length === 0 && (
                 <div className="text-center py-8">
           <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 mb-4">
             <Layout className="w-8 h-8 text-gray-500 dark:text-gray-400" />
           </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No Custom Templates</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
            Create your first personalized template using our AI-powered template builder.
          </p>
          <Button 
            onClick={handleCreateCustomTemplate}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Template
          </Button>
        </div>
      )}
    </div>
  );
}

