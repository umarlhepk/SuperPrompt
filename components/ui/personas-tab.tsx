import { useState, useEffect } from "react";
import { Textarea } from "./textarea";
import { Button } from "./button";
import { Card } from "./card";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Trash2, 
  Plus, 
  Copy, 
  FileText, 
  Sparkles, 
  Settings,
  MoreVertical,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePersonasStore, type PersonaType, type IconType } from "@/lib/store/usePersonasStore";
import { usePersonalizationStore } from "@/lib/store/usePersonalizationStore";
import { QuestionnaireWizard } from "./questionnaire-wizard";

// Simplified icon mapping for templates
const iconMap = {
  sparkles: Sparkles,
  fileText: FileText,
  settings: Settings,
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

  // Update local state when store changes
  useEffect(() => {
    const currentPersona = personas.find((p) => p.id === selectedPersonaId);
    if (currentPersona) {
      setSelectedPersona(currentPersona);
    }
  }, [personas, selectedPersonaId]);

  // Combine personas and custom templates for display
  const allTemplates = [
    ...personas.map(p => ({ ...p, category: 'default' as const })),
    ...customTemplates.map(t => ({
      id: t.id,
      name: t.name,
      prompt: t.basePrompt,
      icon: 'fileText' as IconType,
      color: '#3B82F6',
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
  };

  const handleTemplateDelete = (template: any) => {
    if (template.category === 'custom') {
      deleteCustomTemplate(template.id);
    } else {
      deletePersona(template.id);
    }
  };

  const handleCreateTemplate = () => {
    startQuestionnaire();
  };

  // Show questionnaire wizard if open
  if (isQuestionnaireOpen) {
    return (
      <QuestionnaireWizard 
        isOpen={true} 
        onClose={closeQuestionnaire} 
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Templates
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Manage your prompt templates
          </p>
        </div>
        
        <Button
          onClick={handleCreateTemplate}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-medium rounded-lg transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Template
        </Button>
      </div>

      {/* Default Template */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Default
        </h3>
        
        <motion.div
          className={cn(
            "relative p-4 rounded-xl border transition-all duration-200 cursor-pointer",
            selectedPersonaId === "auto-detect" 
              ? "bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800" 
              : "bg-white border-gray-200 hover:border-gray-300 dark:bg-gray-900 dark:border-gray-700 dark:hover:border-gray-600"
          )}
          onClick={() => handleTemplateSelect(allTemplates.find(t => t.id === "auto-detect"))}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
        >
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Auto Detect
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Automatically adapts to conversation context
              </p>
            </div>

            {selectedPersonaId === "auto-detect" && (
              <div className="flex-shrink-0">
                <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Custom Templates */}
      {allTemplates.filter(t => t.category === 'custom').length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Custom Templates
            </h3>
            <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
              {allTemplates.filter(t => t.category === 'custom').length}
            </span>
          </div>
          
          <div className="grid gap-3">
            {allTemplates
              .filter(template => template.category === 'custom')
              .map((template) => (
                <motion.div
                  key={template.id}
                  className={cn(
                    "group relative p-4 rounded-xl border transition-all duration-200 cursor-pointer",
                    activeTemplateId === template.id 
                      ? "bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800" 
                      : "bg-white border-gray-200 hover:border-gray-300 dark:bg-gray-900 dark:border-gray-700 dark:hover:border-gray-600"
                  )}
                  onClick={() => handleTemplateSelect(template)}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  layout
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {template.name}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                        Custom prompt template
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateTemplate(template.id);
                        }}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTemplateDelete(template);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    {activeTemplateId === template.id && (
                      <div className="flex-shrink-0">
                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {allTemplates.filter(t => t.category === 'custom').length === 0 && (
        <div className="text-center py-8">
          <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <FileText className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
            No custom templates yet
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Create your first custom template to get started
          </p>
          <Button
            onClick={handleCreateTemplate}
            variant="outline"
            className="text-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Template
          </Button>
        </div>
      )}
    </div>
  );
}

