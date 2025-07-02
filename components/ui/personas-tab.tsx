import { useState, useEffect } from "react";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, 
  Sparkles,
  Wand2,
  Zap,
  Brain,
  Bot,
  Code,
  Coffee,
  Book,
  Check,
  Crown,
  Trash2,
  X,
  HelpCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePersonasStore, type PersonaType, type IconType } from "@/lib/store/usePersonasStore";
import { usePersonalizationStore } from "@/lib/store/usePersonalizationStore";
import { QuestionnaireWizard } from "./questionnaire-wizard";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

// Icon mapping for premium visual consistency
const ICON_MAP = {
  sparkles: Sparkles,
  wand2: Wand2,
  zap: Zap,
  brain: Brain,
  bot: Bot,
  code: Code,
  coffee: Coffee,
  book: Book,
} as const;

// Premium color palette optimized for emotional anchoring
const TEMPLATE_COLORS = [
  { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", accent: "bg-blue-500" },
  { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", accent: "bg-purple-500" },
  { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", accent: "bg-emerald-500" },
  { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", accent: "bg-amber-500" },
  { bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-700", accent: "bg-rose-500" },
  { bg: "bg-cyan-50", border: "border-cyan-200", text: "text-cyan-700", accent: "bg-cyan-500" },
];

export function PersonasTab() {
  const {
    personas,
    selectedPersonaId,
    selectPersona,
    deletePersona,
  } = usePersonasStore();

  const {
    customTemplates,
    activeTemplateId,
    isQuestionnaireOpen,
    startQuestionnaire,
    closeQuestionnaire,
    setActiveTemplate,
    deleteCustomTemplate,
    trackTemplateUsage
  } = usePersonalizationStore();

  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [isDeleteMode, setIsDeleteMode] = useState(false);

  // Get active template (Hick's Law: single active choice)
  const activeTemplate = selectedPersonaId 
    ? personas.find(p => p.id === selectedPersonaId)
    : customTemplates.find(t => t.id === activeTemplateId);

  // All available templates (limited by Hick's Law)
  const allTemplates = [
    ...personas.slice(0, 3), // Limit default personas
    ...customTemplates
  ];

  const handleTemplateSelect = (template: any) => {
    if (isDeleteMode) {
      // Toggle selection in delete mode
      setSelectedTemplates(prev => 
        prev.includes(template.id) 
          ? prev.filter(id => id !== template.id)
          : [...prev, template.id]
      );
      return;
    }

    // Normal selection
    const isCustomTemplate = customTemplates.some(t => t.id === template.id);
    if (isCustomTemplate) {
      setActiveTemplate(template.id);
      trackTemplateUsage(template.id);
    } else {
      selectPersona(template.id);
    }
  };

  const handleTemplateDelete = (template: any, e: React.MouseEvent) => {
    e.stopPropagation();
    const isCustomTemplate = customTemplates.some(t => t.id === template.id);
    if (isCustomTemplate) {
      deleteCustomTemplate(template.id);
    } else {
      deletePersona(template.id);
    }
  };

  const handleBulkDelete = () => {
    selectedTemplates.forEach(templateId => {
      const isCustomTemplate = customTemplates.some(t => t.id === templateId);
      if (isCustomTemplate) {
        deleteCustomTemplate(templateId);
      } else {
        deletePersona(templateId);
      }
    });
    setSelectedTemplates([]);
    setIsDeleteMode(false);
  };

  const toggleDeleteMode = () => {
    setIsDeleteMode(!isDeleteMode);
    setSelectedTemplates([]);
  };

  const getTemplateColor = (index: number) => 
    TEMPLATE_COLORS[index % TEMPLATE_COLORS.length];

  // Check if template is deleteable (auto-detect is not deleteable)
  const isTemplateDeleteable = (template: any) => {
    return template.name !== 'Auto-detect' && template.id !== 'auto-detect';
  };

  // Show questionnaire wizard
  if (isQuestionnaireOpen) {
    return (
      <QuestionnaireWizard 
        isOpen={true} 
        onClose={closeQuestionnaire} 
      />
    );
  }

  return (
    <TooltipProvider>
      <div className="p-3 space-y-3">
        {/* Compact Header - Left aligned with help icon and delete mode */}
        <motion.div 
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Templates
          </h1>
          <div className="flex items-center gap-2">
            {/* Delete Mode Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.button
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center transition-colors",
                    isDeleteMode 
                      ? "bg-red-100 border border-red-200" 
                      : "bg-muted hover:bg-red-50"
                  )}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleDeleteMode}
                >
                  {isDeleteMode && selectedTemplates.length > 0 ? (
                    <Check className="w-3 h-3 text-red-600" />
                  ) : (
                    <Trash2 className={cn(
                      "w-3 h-3",
                      isDeleteMode ? "text-red-600" : "text-muted-foreground"
                    )} />
                  )}
                </motion.button>
              </TooltipTrigger>
              <TooltipContent>
                {isDeleteMode 
                  ? selectedTemplates.length > 0 
                    ? `Delete ${selectedTemplates.length} template(s)`
                    : "Exit delete mode"
                  : "Delete templates"
                }
              </TooltipContent>
            </Tooltip>

            {/* Help Icon */}
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.div
                  className="w-5 h-5 rounded-full bg-muted flex items-center justify-center cursor-help"
                  whileHover={{ scale: 1.1 }}
                >
                  <HelpCircle className="w-3 h-3 text-muted-foreground" />
                </motion.div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Prompt engineering templates that adapt to your style</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </motion.div>

        {/* Bulk Delete Actions */}
        <AnimatePresence>
          {isDeleteMode && selectedTemplates.length > 0 && (
            <motion.div
              className="flex items-center justify-between p-2 bg-red-50 border border-red-200 rounded-lg"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <span className="text-xs text-red-700 font-medium">
                {selectedTemplates.length} template(s) selected
              </span>
              <Button
                size="sm"
                variant="destructive"
                className="h-6 px-2 text-xs"
                onClick={handleBulkDelete}
              >
                Delete Selected
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Section - Fitts's Law: Prominent placement */}
        <motion.div 
          className="space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              Active
            </h2>
            {activeTemplate && (
              <motion.div
                className="flex items-center gap-1 px-2 py-1 bg-green-50 border border-green-200 rounded-full"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.3 }}
              >
                <Crown className="w-3 h-3 text-green-600" />
                <span className="text-xs text-green-700 font-medium">In Use</span>
              </motion.div>
            )}
          </div>

          {/* Active Template Card - Emotional Anchoring */}
          <Card className="min-h-[80px] border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
            <div className="p-4">
              <AnimatePresence mode="wait">
                {activeTemplate ? (
                  <motion.div
                    key={activeTemplate.id}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3, type: "spring" }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg">
                      {activeTemplate.icon && ICON_MAP[activeTemplate.icon as keyof typeof ICON_MAP] ? (
                        (() => {
                          const IconComponent = ICON_MAP[activeTemplate.icon as keyof typeof ICON_MAP];
                          return <IconComponent className="w-5 h-5 text-white" />;
                        })()
                      ) : (
                        <Bot className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {activeTemplate.name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate">
                         {('prompt' in activeTemplate ? activeTemplate.prompt : activeTemplate.basePrompt)?.slice(0, 60)}...
                      </p>
                    </div>
                    <motion.div
                      className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Check className="w-4 h-4 text-green-600" />
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.div
                    className="flex flex-col items-center justify-center py-4 text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="w-12 h-12 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center mb-2">
                      <Sparkles className="w-5 h-5 text-muted-foreground/50" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No active template
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      Select one below to get started
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        </motion.div>

        {/* Templates Section - Hick's Law: Limited, organized choices */}
        <motion.div 
          className="space-y-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Templates</h2>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
              {allTemplates.length} available
            </span>
          </div>

          {/* Template Grid - Fitts's Law: 2 columns layout */}
          <div className="grid grid-cols-2 gap-3">
            {/* Create New Template Card - Prime position for Fitts's Law */}
            <motion.div
              className="col-span-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Card 
                className="border-2 border-dashed border-primary/40 bg-gradient-to-br from-primary/5 to-primary/10 hover:from-primary/10 hover:to-primary/15 transition-all duration-300 cursor-pointer group"
                onClick={startQuestionnaire}
              >
                <div className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="px-2 py-1 bg-primary/10 rounded-md border border-primary/20"
                      whileHover={{ scale: 1.05 }}
                    >
                      <span className="text-xs font-medium text-primary">New</span>
                    </motion.div>
                    <div>
                      <h3 className="font-semibold text-foreground text-sm">Build Custom Template</h3>
                      <p className="text-xs text-muted-foreground">Create AI-powered prompts</p>
                    </div>
                  </div>
                  <motion.div 
                    className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow"
                    whileHover={{ rotate: 180 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Plus className="w-4 h-4 text-white" />
                  </motion.div>
                </div>
              </Card>
            </motion.div>

            {/* Existing Templates - 2 Column Grid */}
            <AnimatePresence>
              {allTemplates.map((template, index) => {
                const colorScheme = getTemplateColor(index);
                const isActive = (template.id === selectedPersonaId) || (template.id === activeTemplateId);
                const isDeletable = isTemplateDeleteable(template);
                const isSelected = selectedTemplates.includes(template.id);
                const fullPrompt = 'prompt' in template ? template.prompt : template.basePrompt;
                
                return (
                  <motion.div
                    key={template.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onHoverStart={() => setHoveredCard(template.id)}
                    onHoverEnd={() => setHoveredCard(null)}
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Card 
                          className={cn(
                            "border-2 transition-all duration-300 cursor-pointer group relative",
                            isActive 
                              ? "border-primary/50 bg-primary/5 shadow-lg shadow-primary/10" 
                              : `${colorScheme.border} ${colorScheme.bg} hover:shadow-lg hover:border-primary/30`,
                            hoveredCard === template.id && "shadow-xl transform-gpu",
                            isDeleteMode && isSelected && "ring-2 ring-red-400 bg-red-50",
                            isDeleteMode && "cursor-pointer"
                          )}
                          onClick={() => handleTemplateSelect(template)}
                        >
                          {/* Delete Mode Selection */}
                          <AnimatePresence>
                            {isDeleteMode && isDeletable && (
                              <motion.div
                                className="absolute top-2 left-2 w-5 h-5 rounded-full border-2 border-red-300 bg-white flex items-center justify-center z-10"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                              >
                                {isSelected && (
                                  <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                  >
                                    <Check className="w-3 h-3 text-red-600" />
                                  </motion.div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Delete Button - Bottom Right Corner */}
                          {!isDeleteMode && isDeletable && (
                            <motion.button
                              className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-red-100 border border-red-200 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-200 z-10"
                              onClick={(e) => handleTemplateDelete(template, e)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: hoveredCard === template.id ? 1 : 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <Trash2 className="w-3 h-3 text-red-600" />
                            </motion.button>
                          )}

                          <div className="p-3 space-y-2">
                            <div className="flex items-center gap-2">
                              <motion.div 
                                className={cn(
                                  "w-8 h-8 rounded-lg flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow",
                                  isActive ? "bg-primary" : colorScheme.accent
                                )}
                                whileHover={{ rotate: isActive ? 0 : 5 }}
                              >
                                {template.icon && ICON_MAP[template.icon as keyof typeof ICON_MAP] ? (
                                  (() => {
                                    const IconComponent = ICON_MAP[template.icon as keyof typeof ICON_MAP];
                                    return <IconComponent className="w-4 h-4 text-white" />;
                                  })()
                                ) : (
                                  <Bot className="w-4 h-4 text-white" />
                                )}
                              </motion.div>
                              
                              {/* Status indicator */}
                              <AnimatePresence>
                                {isActive && !isDeleteMode && (
                                  <motion.div
                                    className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center ml-auto"
                                    initial={{ scale: 0, rotate: -180 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    exit={{ scale: 0, rotate: 180 }}
                                    transition={{ type: "spring", duration: 0.4 }}
                                  >
                                    <Check className="w-3 h-3 text-primary" />
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                            
                            <div className="space-y-1">
                              <h3 className={cn(
                                "font-semibold text-sm truncate",
                                isActive ? "text-primary" : colorScheme.text
                              )}>
                                {template.name}
                              </h3>
                              <p className="text-xs text-muted-foreground line-clamp-2">
                                {fullPrompt?.slice(0, 40)}...
                              </p>
                            </div>
                          </div>
                        </Card>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <div className="space-y-1">
                          <p className="font-semibold">{template.name}</p>
                          <p className="text-xs">{fullPrompt}</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </TooltipProvider>
  );
}

