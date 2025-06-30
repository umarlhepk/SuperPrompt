import { useState, useEffect } from "react";
import { Button } from "./button";
import { motion } from "framer-motion";
import { Plus, Trash2, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  Brain, 
  Bot, 
  Code, 
  Coffee, 
  Book,
  Sparkles,
  Wand2,
  Zap
} from "lucide-react";
import { usePersonasStore, type PersonaType, type IconType } from "@/lib/store/usePersonasStore";
import { usePersonalizationStore } from "@/lib/store/usePersonalizationStore";
import { QuestionnaireWizard } from "./questionnaire-wizard";

// Icon mapping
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
    duplicateTemplate,
    trackTemplateUsage
  } = usePersonalizationStore();

  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(
    personas.find((p) => p.id === selectedPersonaId) || null
  );

  useEffect(() => {
    const currentPersona = personas.find((p) => p.id === selectedPersonaId);
    if (currentPersona) {
      setSelectedPersona(currentPersona);
    }
  }, [personas, selectedPersonaId]);

  const handleTemplateSelect = (template: any) => {
    if (template.category === 'custom') {
      setActiveTemplate(template.id);
      trackTemplateUsage(template.id);
    } else {
      selectPersona(template.id);
    }
    setSelectedPersona(template);
  };

  const handleTemplateDelete = (template: any) => {
    if (template.category === 'custom') {
      deleteCustomTemplate(template.id);
    } else if (template.id !== "auto-detect") {
      deletePersona(template.id);
    }
  };

  const handleCreateCustomTemplate = () => {
    startQuestionnaire();
  };

  // Combine templates
  const allTemplates = [
    ...personas.map((p) => ({ 
      ...p, 
      category: 'default' as const
    })),
    ...customTemplates.map((t) => ({
      id: t.id,
      name: t.name,
      prompt: t.basePrompt,
      icon: t.icon,
      color: t.color,
      category: 'custom' as const,
      customTemplate: t
    }))
  ];

  if (isQuestionnaireOpen) {
    return (
      <QuestionnaireWizard 
        isOpen={true} 
        onClose={closeQuestionnaire} 
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Simple Header */}
      <div className="text-center">
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          Templates
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Choose your AI assistant
        </p>
      </div>

      {/* Simple Grid */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* Default Template */}
        <div
          className={cn(
            "p-4 rounded-lg border cursor-pointer transition-colors",
            "bg-white dark:bg-gray-900",
            "border-gray-200 dark:border-gray-700",
            "hover:border-blue-300 dark:hover:border-blue-600",
            (selectedPersonaId === "auto-detect" || activeTemplateId === "auto-detect")
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20"
              : ""
          )}
          onClick={() => handleTemplateSelect(allTemplates.find(t => t.id === "auto-detect"))}
        >
          <div className="text-center space-y-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg mx-auto flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Default
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Auto detect
              </p>
            </div>
          </div>
        </div>

        {/* Create Custom */}
        <div
          className="p-4 rounded-lg border cursor-pointer transition-colors border-dashed border-gray-300 dark:border-gray-600 hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/20"
          onClick={handleCreateCustomTemplate}
        >
          <div className="text-center space-y-2">
            <div className="w-8 h-8 bg-purple-500 rounded-lg mx-auto flex items-center justify-center">
              <Plus className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Create
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Custom template
              </p>
            </div>
          </div>
        </div>

        {/* Custom Templates */}
        {allTemplates
          .filter(template => template.category === 'custom')
          .map((template) => {
            const IconComponent = iconMap[template.icon] || Bot;
            const isSelected = selectedPersonaId === template.id || activeTemplateId === template.id;
            
            return (
              <div
                key={template.id}
                className={cn(
                  "group relative p-4 rounded-lg border cursor-pointer transition-colors",
                  "bg-white dark:bg-gray-900",
                  "border-gray-200 dark:border-gray-700",
                  "hover:border-purple-300 dark:hover:border-purple-600",
                  isSelected
                    ? "border-purple-500 bg-purple-50 dark:bg-purple-950/20"
                    : ""
                )}
                onClick={() => handleTemplateSelect(template)}
              >
                {/* Actions */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 hover:bg-gray-100 dark:hover:bg-gray-800"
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
                    className="h-6 w-6 hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTemplateDelete(template);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>

                {/* Content */}
                <div className="text-center space-y-2">
                  <div 
                    className="w-8 h-8 rounded-lg mx-auto flex items-center justify-center"
                    style={{ backgroundColor: template.color }}
                  >
                    <IconComponent className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {template.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Custom AI
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}

