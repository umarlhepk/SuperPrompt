import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Check, 
  Sparkles,
  Users,
  MessageSquare,
  Code,
  Settings,
  Target,
  Eye,
  Brain,
  Wand2,
  HelpCircle,
  Coffee,
  Book,
  FileText,
  BarChart3,
  Lightbulb,
  Building2,
  GraduationCap,
  Shield,
  Gauge,
  Crown,
  MessageCircle,
  FileCode,
  Clock
} from 'lucide-react';
import { Button } from './button';
import { Input } from './input';
import { Textarea } from './textarea';
import { Badge } from './badge';
import { Progress } from './progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';
import { usePersonalizationStore } from '../../lib/store/usePersonalizationStore';
import type { 
  TechnicalDomain, 
  OutputFormat,
  PersonalizationQuestionnaire 
} from '../../lib/types';
import { cn } from '../../lib/utils';

interface QuestionnaireWizardProps {
  isOpen: boolean;
  onClose: () => void;
}

const steps = [
  {
    id: 'intro',
    title: 'Template Builder',
    subtitle: '',
    icon: Brain
  },
  {
    id: 'type',
    title: 'Choose Domain',
    subtitle: 'Select your primary use case',
    icon: Target
  },
  {
    id: 'quality',
    title: 'Quality Level',
    subtitle: 'Set accuracy requirements',
    icon: Shield
  },
  {
    id: 'style',
    title: 'Communication Style',
    subtitle: 'Select your preferred approach',
    icon: MessageCircle
  },
  {
    id: 'review',
    title: 'Generate Template',
    subtitle: 'Review and create',
    icon: Sparkles
  },
  {
    id: 'generating',
    title: 'Creating Template',
    subtitle: 'Please wait...',
    icon: Brain
  }
];

export function QuestionnaireWizard({ isOpen, onClose }: QuestionnaireWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    useCase: '',
    accuracy: '',
    style: '',
    format: ''
  });

  const {
    activeQuestionnaire,
    isGeneratingTemplate,
    generationProgress,
    generationError,
    completeQuestionnaire,
    cancelQuestionnaire
  } = usePersonalizationStore();

  if (!isOpen) return null;

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const isGenerating = currentStepData.id === 'generating';

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (currentStepData.id === 'review') {
      setCurrentStep(steps.length - 2); // Go to generating step (second to last)
      await completeQuestionnaire();
    }
  };

  const handleClose = () => {
    cancelQuestionnaire();
    onClose();
  };

  const canProceed = () => {
    switch (currentStepData.id) {
      case 'intro':
        return true;
      case 'type':
        return formData.useCase !== '';
      case 'quality':
        return formData.accuracy !== '';
      case 'style':
        return formData.style !== '';
      case 'review':
        return true;
      default:
        return true;
    }
  };

  const renderStepContent = () => {
    switch (currentStepData.id) {
      case 'intro':
        return (
          <div className="space-y-3">
            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Create professional templates in 60 seconds
              </p>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-blue-100/30 dark:from-blue-950/20 dark:to-blue-900/10 rounded-lg"></div>
              
              <div className="relative p-3 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 p-2 bg-white/60 dark:bg-gray-950/60 rounded border border-blue-100 dark:border-blue-900/30">
                    <div className="p-1 bg-green-100 dark:bg-green-900/30 rounded">
                      <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="font-medium text-green-700 dark:text-green-300">99% Accuracy</span>
                  </div>
                  
                  <div className="flex items-center gap-2 p-2 bg-white/60 dark:bg-gray-950/60 rounded border border-blue-100 dark:border-blue-900/30">
                    <div className="p-1 bg-purple-100 dark:bg-purple-900/30 rounded">
                      <Shield className="h-3 w-3 text-purple-600 dark:text-purple-400" />
                    </div>
                    <span className="font-medium text-purple-700 dark:text-purple-300">Reduce Hallucinations</span>
                  </div>
                  
                  <div className="flex items-center gap-2 p-2 bg-white/60 dark:bg-gray-950/60 rounded border border-blue-100 dark:border-blue-900/30">
                    <div className="p-1 bg-blue-100 dark:bg-blue-900/30 rounded">
                      <Gauge className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="font-medium text-blue-700 dark:text-blue-300">10x Faster</span>
                  </div>
                  
                  <div className="flex items-center gap-2 p-2 bg-white/60 dark:bg-gray-950/60 rounded border border-blue-100 dark:border-blue-900/30">
                    <div className="p-1 bg-orange-100 dark:bg-orange-900/30 rounded">
                      <Crown className="h-3 w-3 text-orange-600 dark:text-orange-400" />
                    </div>
                    <span className="font-medium text-orange-700 dark:text-orange-300">Expert Level</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'type':
        const useCaseOptions = [
          { 
            id: 'writing', 
            label: 'Writing & Content', 
            desc: 'Articles, emails, copy',
            icon: FileText,
            color: 'text-blue-600 dark:text-blue-400'
          },
          { 
            id: 'coding', 
            label: 'Code & Technical', 
            desc: 'Programming, debugging',
            icon: FileCode,
            color: 'text-green-600 dark:text-green-400'
          },
          { 
            id: 'analysis', 
            label: 'Research & Analysis', 
            desc: 'Data insights, reports',
            icon: BarChart3,
            color: 'text-purple-600 dark:text-purple-400'
          },
          { 
            id: 'creative', 
            label: 'Creative Projects', 
            desc: 'Ideas, brainstorming',
            icon: Lightbulb,
            color: 'text-orange-600 dark:text-orange-400'
          },
          { 
            id: 'business', 
            label: 'Business Tasks', 
            desc: 'Planning, strategy',
            icon: Building2,
            color: 'text-indigo-600 dark:text-indigo-400'
          },
          { 
            id: 'learning', 
            label: 'Learning & Education', 
            desc: 'Explanations, tutorials',
            icon: GraduationCap,
            color: 'text-emerald-600 dark:text-emerald-400'
          }
        ];

        return (
          <div className="grid grid-cols-1 gap-2">
            {useCaseOptions.map(option => {
              const IconComponent = option.icon;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={cn(
                    "w-full p-2.5 rounded-lg border text-left transition-all duration-200 relative overflow-hidden group",
                    formData.useCase === option.id
                      ? "bg-blue-50 border-blue-300 shadow-md shadow-blue-200/50 dark:bg-blue-950/30 dark:border-blue-700"
                      : "bg-white border-gray-200 hover:bg-blue-50/50 hover:border-blue-200 hover:shadow-sm dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-blue-950/20"
                  )}
                  onClick={() => setFormData(prev => ({ ...prev, useCase: option.id }))}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={cn(
                      "p-1.5 rounded-lg transition-colors",
                      formData.useCase === option.id 
                        ? "bg-blue-100 dark:bg-blue-900/40" 
                        : "bg-gray-100 dark:bg-gray-800"
                    )}>
                      <IconComponent className={cn("h-3.5 w-3.5", option.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-300 truncate">{option.desc}</div>
                    </div>
                    {formData.useCase === option.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="p-1 bg-blue-600 rounded-full"
                      >
                        <Check className="h-2.5 w-2.5 text-white" />
                      </motion.div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        );

      case 'quality':
        const qualityOptions = [
          { 
            id: 'standard', 
            label: 'Standard Quality', 
            desc: 'Good for most tasks',
            icon: Gauge,
            level: '85%'
          },
          { 
            id: 'high', 
            label: 'High Accuracy', 
            desc: 'Important work, minimal errors',
            icon: Shield,
            level: '95%'
          },
          { 
            id: 'critical', 
            label: 'Mission Critical', 
            desc: 'Enterprise-grade precision',
            icon: Crown,
            level: '99%'
          }
        ];

        return (
          <div className="space-y-2">
            {qualityOptions.map(option => {
              const IconComponent = option.icon;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={cn(
                    "w-full p-2.5 rounded-lg border text-left transition-all duration-200 relative overflow-hidden",
                    formData.accuracy === option.id
                      ? "bg-blue-50 border-blue-300 shadow-md shadow-blue-200/50 dark:bg-blue-950/30 dark:border-blue-700"
                      : "bg-white border-gray-200 hover:bg-blue-50/50 hover:border-blue-200 hover:shadow-sm dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-blue-950/20"
                  )}
                  onClick={() => setFormData(prev => ({ ...prev, accuracy: option.id }))}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={cn(
                      "p-1.5 rounded-lg transition-colors",
                      formData.accuracy === option.id 
                        ? "bg-blue-100 dark:bg-blue-900/40" 
                        : "bg-gray-100 dark:bg-gray-800"
                    )}>
                      <IconComponent className={cn(
                        "h-3.5 w-3.5",
                        option.id === 'standard' && "text-blue-600 dark:text-blue-400",
                        option.id === 'high' && "text-green-600 dark:text-green-400",
                        option.id === 'critical' && "text-purple-600 dark:text-purple-400"
                      )} />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                        {option.label}
                        <Badge variant="secondary" className="text-xs px-1.5 py-0">
                          {option.level}
                        </Badge>
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-300">{option.desc}</div>
                    </div>
                    {formData.accuracy === option.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="p-1 bg-blue-600 rounded-full"
                      >
                        <Check className="h-2.5 w-2.5 text-white" />
                      </motion.div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        );

      case 'style':
        const styleOptions = [
          { 
            id: 'concise', 
            label: 'Concise & Direct', 
            desc: 'Short, to the point',
            icon: Target
          },
          { 
            id: 'detailed', 
            label: 'Detailed & Thorough', 
            desc: 'Comprehensive explanations',
            icon: Book
          },
          { 
            id: 'conversational', 
            label: 'Conversational', 
            desc: 'Friendly, easy to read',
            icon: Coffee
          },
          { 
            id: 'professional', 
            label: 'Professional & Formal', 
            desc: 'Business appropriate',
            icon: Building2
          }
        ];

        return (
          <div className="space-y-2">
            {styleOptions.map(option => {
              const IconComponent = option.icon;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className={cn(
                    "w-full p-2.5 rounded-lg border text-left transition-all duration-200 relative overflow-hidden",
                    formData.style === option.id
                      ? "bg-blue-50 border-blue-300 shadow-md shadow-blue-200/50 dark:bg-blue-950/30 dark:border-blue-700"
                      : "bg-white border-gray-200 hover:bg-blue-50/50 hover:border-blue-200 hover:shadow-sm dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-blue-950/20"
                  )}
                  onClick={() => setFormData(prev => ({ ...prev, style: option.id }))}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={cn(
                      "p-1.5 rounded-lg transition-colors",
                      formData.style === option.id 
                        ? "bg-blue-100 dark:bg-blue-900/40" 
                        : "bg-gray-100 dark:bg-gray-800"
                    )}>
                      <IconComponent className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-300">{option.desc}</div>
                    </div>
                    {formData.style === option.id && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="p-1 bg-blue-600 rounded-full"
                      >
                        <Check className="h-2.5 w-2.5 text-white" />
                      </motion.div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        );

      case 'review':
        const useCaseLabels = {
          writing: 'Writing & Content',
          coding: 'Code & Technical', 
          analysis: 'Research & Analysis',
          creative: 'Creative Projects',
          business: 'Business Tasks',
          learning: 'Learning & Education'
        };
        
        const accuracyLabels = {
          standard: 'Standard Quality',
          high: 'High Accuracy',
          critical: 'Mission Critical'
        };
        
        const styleLabels = {
          concise: 'Concise & Direct',
          detailed: 'Detailed & Thorough',
          conversational: 'Conversational',
          professional: 'Professional & Formal'
        };

        return (
          <div className="space-y-3">
            {/* Configuration Summary */}
            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 bg-gradient-to-r from-blue-50/70 to-blue-50/30 dark:from-blue-950/20 dark:to-blue-950/10 rounded-lg border border-blue-100/50 dark:border-blue-900/30">
                <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Domain:</span>
                <span className="text-xs text-blue-900 dark:text-blue-100 font-semibold">{useCaseLabels[formData.useCase as keyof typeof useCaseLabels]}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gradient-to-r from-blue-50/70 to-blue-50/30 dark:from-blue-950/20 dark:to-blue-950/10 rounded-lg border border-blue-100/50 dark:border-blue-900/30">
                <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Quality:</span>
                <span className="text-xs text-blue-900 dark:text-blue-100 font-semibold">{accuracyLabels[formData.accuracy as keyof typeof accuracyLabels]}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gradient-to-r from-blue-50/70 to-blue-50/30 dark:from-blue-950/20 dark:to-blue-950/10 rounded-lg border border-blue-100/50 dark:border-blue-900/30">
                <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Style:</span>
                <span className="text-xs text-blue-900 dark:text-blue-100 font-semibold">{styleLabels[formData.style as keyof typeof styleLabels]}</span>
              </div>
            </div>
            
            {/* Template Features */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-green-50/30 to-green-100/20 dark:from-green-950/10 dark:to-green-900/5 rounded-lg"></div>
              
              <div className="relative p-3 rounded-lg border border-green-200/50 dark:border-green-800/30">
                <div className="text-xs font-semibold text-green-700 dark:text-green-300 mb-2 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Your template will include:
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  <div className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    <span className="font-medium text-green-700 dark:text-green-300">Chain-of-Thought</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    <span className="font-medium text-green-700 dark:text-green-300">Few-Shot Examples</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    <span className="font-medium text-green-700 dark:text-green-300">Hallucination Guards</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                    <span className="font-medium text-green-700 dark:text-green-300">Error Validation</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'generating':
        return (
          <div className="space-y-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-3">
                {!isGeneratingTemplate ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg"
                  >
                    <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg"
                  >
                    <Brain className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </motion.div>
                )}
              </div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {!isGeneratingTemplate ? 'Template Created!' : 'Creating Your Template'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {!isGeneratingTemplate 
                  ? 'Your custom prompt engineering template is ready to use'
                  : 'Applying advanced prompt engineering techniques...'
                }
              </p>
            </div>

            {/* Progress Steps */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
                <div className="p-1 bg-green-100 dark:bg-green-900/30 rounded">
                  <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-900 dark:text-gray-100">Analyzing Domain</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Domain-specific optimization complete</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
                <div className="p-1 bg-green-100 dark:bg-green-900/30 rounded">
                  <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-900 dark:text-gray-100">Building Template</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Chain-of-thought patterns complete</div>
                </div>
              </div>

              <div className={cn(
                "flex items-center gap-3 p-3 rounded-lg border",
                !isGeneratingTemplate
                  ? "bg-green-50 dark:bg-green-950/20 border-green-200/50 dark:border-green-800/50"
                  : "bg-gray-50 dark:bg-gray-900/50 border-gray-200/50 dark:border-gray-700/50 opacity-60"
              )}>
                <div className={cn(
                  "p-1 rounded",
                  !isGeneratingTemplate
                    ? "bg-green-100 dark:bg-green-900/30"
                    : "bg-gray-100 dark:bg-gray-800"
                )}>
                  {!isGeneratingTemplate ? (
                    <Check className="h-3 w-3 text-green-600 dark:text-green-400" />
                  ) : (
                    <Clock className="h-3 w-3 text-gray-400" />
                  )}
                </div>
                <div>
                  <div className={cn(
                    "text-xs font-medium",
                    !isGeneratingTemplate
                      ? "text-gray-900 dark:text-gray-100"
                      : "text-gray-600 dark:text-gray-400"
                  )}>Finalizing</div>
                  <div className={cn(
                    "text-xs",
                    !isGeneratingTemplate
                      ? "text-gray-500 dark:text-gray-400"
                      : "text-gray-500 dark:text-gray-500"
                  )}>
                    {!isGeneratingTemplate ? 'Hallucination guards added' : 'Adding hallucination guards...'}
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-600 dark:text-gray-400">Progress</span>
                <span className="text-blue-600 dark:text-blue-400 font-medium">
                  {!isGeneratingTemplate ? '100%' : `${generationProgress || 65}%`}
                </span>
              </div>
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: !isGeneratingTemplate ? "100%" : `${generationProgress || 65}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {generationError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/50 rounded-lg">
                <div className="text-xs font-medium text-red-700 dark:text-red-300 mb-1">Generation Failed</div>
                <div className="text-xs text-red-600 dark:text-red-400">{generationError}</div>
              </div>
            )}

            {/* Close Button when complete */}
            {!isGeneratingTemplate && (
              <div className="pt-2">
                <Button
                  onClick={handleClose}
                  className="w-full h-7 text-xs font-semibold bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all duration-200"
                >
                  <Check className="w-3 h-3 mr-1" />
                  Done
                </Button>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <TooltipProvider>
      <div className="h-full w-full bg-white dark:bg-gray-950 flex flex-col">
        {/* Compact Header */}
        <div className="bg-white/95 dark:bg-gray-950/95 backdrop-blur-md border-b border-blue-100/50 dark:border-blue-900/30 px-3 py-2 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50/20 via-transparent to-blue-50/20 dark:from-blue-950/10 dark:via-transparent dark:to-blue-950/10"></div>
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="p-1.5 h-6 w-6 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 hover:scale-105"
              >
                <X size={12} className="text-gray-600 dark:text-gray-400" />
              </Button>
              <div>
                <h1 className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-none">
                  {currentStepData.title}
                </h1>
                {currentStepData.subtitle && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                    {currentStepData.subtitle}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-1.5 h-6 w-6 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg"
                  >
                    <HelpCircle size={12} className="text-blue-600 dark:text-blue-400" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="left" className="text-xs max-w-48">
                  <p>Advanced prompt engineering with chain-of-thought reasoning, hallucination prevention, and domain-specific optimization.</p>
                </TooltipContent>
              </Tooltip>
              
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  {currentStep + 1}/{isGenerating ? steps.length : steps.length - 1}
                </span>
                <div className="w-12 h-1 bg-blue-100 dark:bg-blue-900/30 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep + 1) / (isGenerating ? steps.length : steps.length - 1)) * 100}%` }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              {renderStepContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Compact Footer */}
        {currentStepData.id !== 'generating' && (
          <div className="bg-white dark:bg-gray-950 border-t border-blue-100/50 dark:border-blue-900/30 px-3 py-2">
            <div className="flex justify-between items-center">
              <Button
                variant="ghost"
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className={cn(
                  "px-3 py-1 text-xs h-7 rounded-lg transition-all duration-200 font-medium",
                  currentStep === 0 
                    ? "text-gray-400 dark:text-gray-600 cursor-not-allowed" 
                    : "text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:scale-105"
                )}
              >
                <ChevronLeft size={12} className="mr-1" />
                Back
              </Button>
              
              <Button
                onClick={currentStepData.id === 'review' ? handleComplete : handleNext}
                disabled={!canProceed()}
                className={cn(
                  "px-4 py-1 text-xs h-7 rounded-lg font-semibold transition-all duration-200",
                  !canProceed()
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600"
                    : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
                )}
              >
                {currentStepData.id === 'review' ? (
                  <>
                    <Brain className="w-3 h-3 mr-1" />
                    Create Template
                  </>
                ) : (
                  <>
                    Continue
                    <ChevronRight size={12} className="ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
} 