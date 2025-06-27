import React, { useState } from "react";
import { Switch } from "./switch";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card, CardContent, CardHeader } from "./card";
import { Input } from "./input";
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
  ArrowLeft, 
  ArrowRight,
  Wand2, 
  Sparkles, 
  Zap, 
  Brain, 
  Bot, 
  Code, 
  Coffee, 
  Book,
  Heart,
  Star,
  Crown,
  Target,
  Lightbulb,
  Users,
  Settings,
  Play,
  Loader2,
  ChevronDown,
  Filter,
  Calendar,
  TrendingUp,
  Palette,
  Briefcase,
  MessageSquare,
  Layers,
  Globe,
  Shield,
  Award,
  Rocket,
  Fingerprint,
  Search,
  MoreHorizontal
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { 
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogFooter
} from "./dialog";
import { ShineBorder } from "./shine-border";
import { HelpPopover } from "./help-popover";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Checkbox } from "./checkbox";
import { cn } from "@/lib/utils";
import { 
  usePersonasStore, 
  PersonaType, 
  PersonaTemplate,
  QUESTIONNAIRE_STEPS,
  QuestionnaireStep,
  QuestionnaireOption,
  IconType 
} from "@/lib/store/usePersonasStore";

// Enhanced icon mapping for dynamic rendering
const ICON_MAP = {
  'sparkles': Sparkles,
  'wand2': Wand2,
  'zap': Zap,
  'brain': Brain,
  'bot': Bot,
  'code': Code,
  'coffee': Coffee,
  'book': Book,
  'heart': Heart,
  'star': Star,
  'crown': Crown,
  'target': Target,
  'lightbulb': Lightbulb,
  'users': Users,
  'palette': Palette,
  'briefcase': Briefcase,
  'message-square': MessageSquare,
  'layers': Layers,
  'globe': Globe,
  'shield': Shield,
  'award': Award,
  'rocket': Rocket
};

// Premium gradient backgrounds
const GRADIENT_BACKGROUNDS = [
  'from-violet-500/20 via-purple-500/20 to-blue-500/20',
  'from-blue-500/20 via-cyan-500/20 to-teal-500/20',
  'from-green-500/20 via-emerald-500/20 to-cyan-500/20',
  'from-amber-500/20 via-orange-500/20 to-red-500/20',
  'from-pink-500/20 via-rose-500/20 to-orange-500/20',
  'from-indigo-500/20 via-blue-500/20 to-purple-500/20'
];

// Premium Questionnaire Wizard with Glassmorphism
const QuestionnaireWizard = () => {
  const {
    isQuestionnaireOpen,
    currentQuestionnaireStep,
    questionnaireResponses,
    isGeneratingPersona,
    nextQuestionnaireStep,
    previousQuestionnaireStep,
    updateQuestionnaireResponse,
    submitQuestionnaire,
    cancelQuestionnaire
  } = usePersonasStore();

  if (!isQuestionnaireOpen) return null;

  const currentStep = QUESTIONNAIRE_STEPS[currentQuestionnaireStep];
  const isLastStep = currentQuestionnaireStep === QUESTIONNAIRE_STEPS.length - 1;
  const canProceed = !currentStep.required || questionnaireResponses[currentStep.id as keyof typeof questionnaireResponses];
  const progress = ((currentQuestionnaireStep + 1) / QUESTIONNAIRE_STEPS.length) * 100;

  const handleOptionSelect = (value: any, isMultiselect = false) => {
    if (isMultiselect) {
      const current = questionnaireResponses[currentStep.id as keyof typeof questionnaireResponses] as string[] || [];
      const updated = current.includes(value) 
        ? current.filter(v => v !== value)
        : [...current, value];
      updateQuestionnaireResponse(currentStep.id, updated);
    } else {
      updateQuestionnaireResponse(currentStep.id, value);
    }
  };

  const renderStepContent = () => {
    switch (currentStep.type) {
      case 'select':
        return (
          <div className="grid grid-cols-1 gap-4">
            {currentStep.options?.map((option, index) => {
              const Icon = option.icon ? ICON_MAP[option.icon] : Bot;
              const isSelected = questionnaireResponses[currentStep.id as keyof typeof questionnaireResponses] === option.id;
              const gradient = GRADIENT_BACKGROUNDS[index % GRADIENT_BACKGROUNDS.length];
              
              return (
                <motion.button
                  key={option.id}
                  onClick={() => handleOptionSelect(option.id)}
                  className={cn(
                    "group relative p-6 rounded-2xl border transition-all duration-300 overflow-hidden",
                    "backdrop-blur-sm bg-white/5 hover:bg-white/10",
                    isSelected 
                      ? "border-primary/50 bg-primary/5 shadow-lg shadow-primary/25" 
                      : "border-white/20 hover:border-primary/30 hover:shadow-md"
                  )}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Background gradient */}
                  <div className={cn(
                    "absolute inset-0 bg-gradient-to-br opacity-30 transition-opacity",
                    gradient,
                    isSelected ? "opacity-50" : "opacity-20 group-hover:opacity-40"
                  )} />
                  
                  <div className="relative flex items-start gap-4">
                    {Icon && (
                      <div className={cn(
                        "relative w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                        "bg-white/10 backdrop-blur-sm border border-white/20",
                        isSelected ? "bg-primary/20 border-primary/30" : "group-hover:bg-white/20"
                      )}>
                        <Icon className="w-6 h-6 text-foreground" />
                        {isSelected && (
                          <motion.div
                            className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 500 }}
                          >
                            <Check className="w-3 h-3 text-primary-foreground" />
                          </motion.div>
                        )}
                      </div>
                    )}
                    <div className="flex-1 text-left">
                      <h4 className="font-semibold text-lg text-foreground mb-1">{option.label}</h4>
                      {option.description && (
                        <p className="text-sm text-muted-foreground leading-relaxed">{option.description}</p>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        );

      case 'multiselect':
        const selectedValues = questionnaireResponses[currentStep.id as keyof typeof questionnaireResponses] as string[] || [];
        
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentStep.options?.map((option, index) => {
              const Icon = option.icon ? ICON_MAP[option.icon] : Bot;
              const isSelected = selectedValues.includes(option.id);
              const gradient = GRADIENT_BACKGROUNDS[index % GRADIENT_BACKGROUNDS.length];
              
              return (
                <motion.button
                  key={option.id}
                  onClick={() => handleOptionSelect(option.id, true)}
                  className={cn(
                    "group relative p-5 rounded-xl border transition-all duration-300 overflow-hidden",
                    "backdrop-blur-sm bg-white/5 hover:bg-white/10",
                    isSelected 
                      ? "border-primary/50 bg-primary/5 shadow-lg shadow-primary/25" 
                      : "border-white/20 hover:border-primary/30"
                  )}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Background gradient */}
                  <div className={cn(
                    "absolute inset-0 bg-gradient-to-br opacity-20 transition-opacity",
                    gradient,
                    isSelected ? "opacity-40" : "group-hover:opacity-30"
                  )} />
                  
                  <div className="relative flex items-start gap-3">
                    <div className={cn(
                      "w-5 h-5 rounded border-2 flex items-center justify-center transition-all shrink-0 mt-0.5",
                      isSelected 
                        ? "border-primary bg-primary shadow-sm" 
                        : "border-white/30 group-hover:border-primary/50"
                    )}>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500 }}
                        >
                          <Check className="w-3 h-3 text-primary-foreground" />
                        </motion.div>
                      )}
                    </div>
                    {Icon && (
                      <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-foreground" />
                      </div>
                    )}
                    <div className="flex-1 text-left">
                      <h4 className="font-medium text-foreground">{option.label}</h4>
                      {option.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{option.description}</p>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        );

      case 'text':
        const textValue = questionnaireResponses[currentStep.id as keyof typeof questionnaireResponses] as string || '';
        
        return (
          <div className="space-y-4">
            <Textarea
              value={textValue}
              onChange={(e) => updateQuestionnaireResponse(currentStep.id, e.target.value)}
              placeholder={currentStep.placeholder || "Enter your response..."}
              className="min-h-[120px] bg-white/5 backdrop-blur-sm border-white/20 focus:border-primary/50 rounded-xl"
              rows={5}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Be specific to get better personalized templates</span>
              <span>{textValue.length}/500</span>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={isQuestionnaireOpen} onOpenChange={() => !isGeneratingPersona && cancelQuestionnaire()}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 border-0">
        <div className="relative">
          {/* Premium header with gradient */}
          <div className="relative p-8 pb-6 bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 border-b border-white/10">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
            <div className="relative">
              <DialogHeader className="space-y-4">
                <div className="flex items-center justify-between">
                  <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    Create Your AI Persona
                  </DialogTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    Step {currentQuestionnaireStep + 1} of {QUESTIONNAIRE_STEPS.length}
                  </div>
                </div>
                
                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{Math.round(progress)}%</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary to-blue-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                </div>
              </DialogHeader>
            </div>
          </div>

          {/* Content area */}
          <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-blue-500/20 flex items-center justify-center backdrop-blur-sm border border-white/20">
                  <Wand2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground">{currentStep.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{currentStep.description}</p>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestionnaireStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer with actions */}
          <div className="p-6 bg-white/5 backdrop-blur-sm border-t border-white/10">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={previousQuestionnaireStep}
                disabled={currentQuestionnaireStep === 0 || isGeneratingPersona}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              <div className="flex items-center gap-3">
                {isLastStep ? (
                  <Button
                    onClick={submitQuestionnaire}
                    disabled={!canProceed || isGeneratingPersona}
                    className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white px-8 py-2 rounded-xl font-medium shadow-lg shadow-primary/25"
                  >
                    {isGeneratingPersona ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating Persona...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Create Persona
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={nextQuestionnaireStep}
                    disabled={!canProceed}
                    className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white px-6 py-2 rounded-xl font-medium"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Premium Persona Card with Glassmorphism
const PersonaCard = ({ persona, isSelected, onSelect, onDelete, onEdit }: {
  persona: PersonaType;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onEdit: () => void;
}) => {
  const [showActions, setShowActions] = useState(false);
  const Icon = persona.icon ? ICON_MAP[persona.icon] : Bot;
  const isDefault = persona.id === 'auto';
  const gradientIndex = Math.abs(persona.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % GRADIENT_BACKGROUNDS.length;
  const gradient = GRADIENT_BACKGROUNDS[gradientIndex];

  const stats = {
    templates: persona.templates?.length || 0,
    usage: persona.metadata?.usageCount || 0,
    rating: persona.metadata?.averageRating || 0,
    success: persona.metadata?.successRate || 0
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, type: "spring", stiffness: 300 }}
      className="group relative"
    >
      <Card 
        className={cn(
          "relative h-full cursor-pointer transition-all duration-300 overflow-hidden",
          "backdrop-blur-sm bg-white/5 border-white/20",
          "hover:bg-white/10 hover:border-white/30 hover:shadow-xl hover:shadow-black/10",
          isSelected 
            ? "border-primary/50 bg-primary/5 shadow-lg shadow-primary/20" 
            : "",
          isDefault && "ring-2 ring-amber-400/30 shadow-lg shadow-amber-400/10"
        )}
        onClick={onSelect}
      >
        {/* Background gradient */}
        <div className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-20 transition-opacity",
          gradient,
          isSelected ? "opacity-30" : "group-hover:opacity-25"
        )} />

        {/* Default badge */}
        {isDefault && (
          <div className="absolute top-3 right-3 z-10">
            <Badge variant="secondary" className="bg-amber-400/20 text-amber-400 border-amber-400/30 text-xs font-medium">
              <Crown className="w-3 h-3 mr-1" />
              Default
            </Badge>
          </div>
        )}

        {/* Action menu */}
        {!isDefault && (
          <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <Popover open={showActions} onOpenChange={setShowActions}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowActions(!showActions);
                  }}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-40 p-1 bg-background/95 backdrop-blur-sm border-white/20">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-left"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                    setShowActions(false);
                  }}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-left text-destructive hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                    setShowActions(false);
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </PopoverContent>
            </Popover>
          </div>
        )}

        <CardContent className="relative p-6 space-y-4">
          {/* Header with icon and title */}
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center transition-all",
              "bg-white/10 backdrop-blur-sm border border-white/20",
              isSelected ? "bg-primary/20 border-primary/30" : "group-hover:bg-white/20"
            )}>
              {Icon && <Icon className="w-7 h-7 text-foreground" />}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-foreground leading-tight">
                {persona.name}
              </h3>
                             <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mt-1">
                 {persona.description || 'No description available'}
               </p>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Layers className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Templates</span>
              </div>
              <p className="text-lg font-semibold text-foreground">{stats.templates}</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Usage</span>
              </div>
              <p className="text-lg font-semibold text-foreground">{stats.usage}</p>
            </div>
          </div>

          {/* Performance indicators */}
          {!isDefault && stats.usage > 0 && (
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Star className="w-3 h-3 text-amber-400" />
                <span className="text-xs text-muted-foreground">
                  {stats.rating.toFixed(1)} rating
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-xs text-muted-foreground">
                  {stats.success}% success
                </span>
              </div>
            </div>
          )}

          {/* Selection indicator */}
          {isSelected && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute bottom-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/25"
            >
              <Check className="w-4 h-4 text-primary-foreground" />
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Template Selector with Premium Design
const TemplateSelector = ({ persona }: { persona: PersonaType }) => {
  const { updatePersonaTemplates } = usePersonasStore();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const templates = persona.templates || [];
  const categories = Array.from(new Set(templates.map(t => t.category)));

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = searchTerm === '' || 
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategories.length === 0 || 
      selectedCategories.includes(template.category);
    
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'writing': return Edit;
      case 'coding': return Code;
      case 'analysis': return Brain;
      case 'creative': return Palette;
      case 'communication': return MessageSquare;
      default: return Layers;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'writing': return 'from-blue-500/20 to-cyan-500/20';
      case 'coding': return 'from-green-500/20 to-emerald-500/20';
      case 'analysis': return 'from-purple-500/20 to-violet-500/20';
      case 'creative': return 'from-pink-500/20 to-rose-500/20';
      case 'communication': return 'from-amber-500/20 to-orange-500/20';
      default: return 'from-gray-500/20 to-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Search and filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search templates..."
            className="pl-10 bg-white/5 backdrop-blur-sm border-white/20 focus:border-primary/50 rounded-xl"
          />
        </div>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {categories.map(category => {
              const Icon = getCategoryIcon(category);
              const isSelected = selectedCategories.includes(category);
              
              return (
                <Button
                  key={category}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setSelectedCategories(prev => 
                      isSelected 
                        ? prev.filter(c => c !== category)
                        : [...prev, category]
                    );
                  }}
                  className={cn(
                    "rounded-full text-xs",
                    isSelected 
                      ? "bg-primary/20 text-primary border-primary/30" 
                      : "bg-white/5 border-white/20 hover:bg-white/10"
                  )}
                >
                  <Icon className="w-3 h-3 mr-1" />
                  {category}
                </Button>
              );
            })}
          </div>
        )}
      </div>

      {/* Templates grid */}
      <div className="grid grid-cols-1 gap-3">
        <AnimatePresence>
          {filteredTemplates.map((template, index) => {
            const Icon = getCategoryIcon(template.category);
            const colorClass = getCategoryColor(template.category);
            
            return (
              <motion.div
                key={template.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className="group relative p-4 rounded-xl border border-white/20 bg-white/5 backdrop-blur-sm hover:bg-white/10 hover:border-white/30 transition-all duration-200"
              >
                {/* Background gradient */}
                <div className={cn(
                  "absolute inset-0 bg-gradient-to-r opacity-20 rounded-xl transition-opacity",
                  colorClass,
                  "group-hover:opacity-30"
                )} />

                <div className="relative flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">{template.name}</h4>
                        <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                          {template.description}
                        </p>
                      </div>
                      <Badge 
                        variant="secondary" 
                        className="ml-3 text-xs bg-white/10 text-muted-foreground border-white/20"
                      >
                        {template.complexity}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span className="capitalize">{template.category}</span>
                      <span>•</span>
                      <span>{template.systemPrompt.length} chars</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-white/5 backdrop-blur-sm border border-white/20 flex items-center justify-center mx-auto mb-4">
            <Search className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="font-medium text-foreground mb-1">No templates found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
};

// Main PersonasTab with Premium Design
export function PersonasTab() {
  const {
    personas,
    selectedPersonaId,
    selectedTemplateIds,
    selectPersona,
    deletePersona,
    startQuestionnaire,
    updateSelectedTemplates
  } = usePersonasStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'personas' | 'templates'>('personas');

  const selectedPersona = personas.find(p => p.id === selectedPersonaId);
  
     const filteredPersonas = personas.filter(persona => {
     const matchesSearch = searchTerm === '' || 
       persona.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
       (persona.description && persona.description.toLowerCase().includes(searchTerm.toLowerCase()));
     return matchesSearch;
   });

  const handleDeletePersona = (id: string) => {
    if (id !== 'auto') {
      deletePersona(id);
    }
  };

  const totalTemplates = selectedPersona?.templates?.length || 0;
  const selectedCount = selectedTemplateIds.length;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 rounded-2xl" />
        <div className="relative p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                AI Personas
              </h2>
              <p className="text-muted-foreground mt-1">
                Create and manage personalized AI assistants tailored to your workflow
              </p>
            </div>
            <Button
              onClick={startQuestionnaire}
              className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white px-6 py-2 rounded-xl font-medium shadow-lg shadow-primary/25"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Persona
            </Button>
          </div>

          {/* Active persona summary */}
          {selectedPersona && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/20"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  {selectedPersona.icon ? (
                    React.createElement(ICON_MAP[selectedPersona.icon], { className: "w-5 h-5 text-primary" })
                  ) : (
                    <Bot className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{selectedPersona.name}</span>
                    <Badge variant="secondary" className="text-xs">Active</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span>{totalTemplates} templates</span>
                    <span>•</span>
                    <span>{selectedCount} selected</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'personas' | 'templates')} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 bg-white/5 backdrop-blur-sm border border-white/20 rounded-xl p-1">
          <TabsTrigger 
            value="personas" 
            className="rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary font-medium"
          >
            <Users className="w-4 h-4 mr-2" />
            Personas
            <Badge variant="secondary" className="ml-2 bg-white/10 text-xs">
              {personas.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger 
            value="templates" 
            className="rounded-lg data-[state=active]:bg-primary/20 data-[state=active]:text-primary font-medium"
          >
            <Layers className="w-4 h-4 mr-2" />
            Templates
            <Badge variant="secondary" className="ml-2 bg-white/10 text-xs">
              {selectedCount}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="personas" className="space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search personas..."
              className="pl-10 bg-white/5 backdrop-blur-sm border-white/20 focus:border-primary/50 rounded-xl"
            />
          </div>

          {/* Personas Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {filteredPersonas.map((persona) => (
                <PersonaCard
                  key={persona.id}
                  persona={persona}
                  isSelected={selectedPersonaId === persona.id}
                  onSelect={() => selectPersona(persona.id)}
                  onDelete={() => handleDeletePersona(persona.id)}
                  onEdit={() => {/* TODO: Implement edit */}}
                />
              ))}
            </AnimatePresence>
          </div>

          {filteredPersonas.length === 0 && (
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No personas found</h3>
              <p className="text-muted-foreground mb-6">
                Create your first AI persona to get personalized assistance
              </p>
              <Button
                onClick={startQuestionnaire}
                className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white px-6 py-2 rounded-xl font-medium"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Persona
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          {selectedPersona ? (
            <TemplateSelector persona={selectedPersona} />
          ) : (
            <div className="text-center py-12">
              <div className="w-20 h-20 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/20 flex items-center justify-center mx-auto mb-4">
                <Layers className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No persona selected</h3>
              <p className="text-muted-foreground">
                Select a persona to view and manage its templates
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <QuestionnaireWizard />
    </div>
  );
}
