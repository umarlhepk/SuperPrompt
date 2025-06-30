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
  Zap
} from 'lucide-react';
import { Button } from './button';
import { Input } from './input';
import { Textarea } from './textarea';
import { Badge } from './badge';
import { Progress } from './progress';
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
    title: 'Prompt Engineering',
    subtitle: 'Create optimized prompts',
  },
  {
    id: 'type',
    title: 'What do you need help with?',
    subtitle: 'Select your primary use case',
  },
  {
    id: 'quality',
    title: 'How accurate should it be?',
    subtitle: 'Choose quality requirements',
  },
  {
    id: 'style',
    title: 'What style do you prefer?',
    subtitle: 'Select communication approach',
  },
  {
    id: 'review',
    title: 'Review & Create',
    subtitle: 'Confirm and generate template',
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
  const isGenerating = currentStepData.id === 'generate';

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
      setCurrentStep(steps.length - 1); // Go to generating step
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
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                Build smarter prompts in 3 simple steps
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Professional prompt engineering made effortless
              </p>
            </div>
            
            <div className="relative overflow-hidden">
              {/* Premium gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-blue-100/20 to-blue-50 dark:from-blue-950/30 dark:via-blue-900/20 dark:to-blue-950/30 rounded-xl"></div>
              
              {/* Content overlay */}
              <div className="relative p-4 rounded-xl border border-blue-200 dark:border-blue-800 backdrop-blur-sm">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-xs animate-in fade-in duration-500 delay-100">
                    <div className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 flex-shrink-0 shadow-lg shadow-blue-200/50 dark:shadow-blue-900/50 hover:scale-110 transition-transform duration-200">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span className="font-medium text-blue-700 dark:text-blue-300">Better accuracy</span>
                  </div>
                  
                  <div className="flex items-center gap-2.5 text-xs animate-in fade-in duration-500 delay-200">
                    <div className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 flex-shrink-0 shadow-lg shadow-blue-200/50 dark:shadow-blue-900/50 hover:scale-110 transition-transform duration-200">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span className="font-medium text-blue-700 dark:text-blue-300">AI Hallucination reduction</span>
                  </div>
                  
                  <div className="flex items-center gap-2.5 text-xs animate-in fade-in duration-500 delay-300">
                    <div className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 flex-shrink-0 shadow-lg shadow-blue-200/50 dark:shadow-blue-900/50 hover:scale-110 transition-transform duration-200">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span className="font-medium text-blue-700 dark:text-blue-300">Optimized for your workflow</span>
                  </div>
                </div>
                
                {/* Subtle shine effect */}
                <div className="absolute top-0 left-0 w-full h-full opacity-20">
                  <div className="absolute top-0 -left-4 w-4 h-full bg-gradient-to-r from-transparent via-white to-transparent rotate-12 animate-pulse-glow"></div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'type':
        return (
          <div className="space-y-2">
            {[
              { id: 'writing', label: 'Writing & Content', desc: 'Articles, emails, copy' },
              { id: 'coding', label: 'Code & Technical', desc: 'Programming, debugging' },
              { id: 'analysis', label: 'Research & Analysis', desc: 'Data insights, reports' },
              { id: 'creative', label: 'Creative Projects', desc: 'Ideas, brainstorming' },
              { id: 'business', label: 'Business Tasks', desc: 'Planning, strategy' },
              { id: 'learning', label: 'Learning & Education', desc: 'Explanations, tutorials' }
            ].map(option => (
              <button
                key={option.id}
                type="button"
                className={cn(
                  "w-full p-3 rounded-lg border text-left transition-all duration-200 hover:shadow-md hover:scale-[1.01] relative overflow-hidden group",
                  formData.useCase === option.id
                    ? "bg-blue-50 border-blue-300 shadow-lg shadow-blue-200/50 dark:bg-blue-950/30 dark:border-blue-700 dark:shadow-blue-900/50"
                    : "bg-white border-gray-200 hover:bg-blue-50/50 hover:border-blue-200 dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-blue-950/20 dark:hover:border-blue-800"
                )}
                onClick={() => setFormData(prev => ({ ...prev, useCase: option.id }))}
              >
                <div className="relative z-10">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">{option.desc}</div>
                </div>
                {formData.useCase === option.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-200/30 to-transparent opacity-50"></div>
                )}
              </button>
            ))}
          </div>
        );

      case 'quality':
        return (
          <div className="space-y-2">
            {[
              { id: 'standard', label: 'Standard Quality', desc: 'Good for most tasks' },
              { id: 'high', label: 'High Accuracy', desc: 'Important work, zero hallucinations' },
              { id: 'critical', label: 'Mission Critical', desc: 'Enterprise-grade precision' }
            ].map(option => (
              <button
                key={option.id}
                type="button"
                className={cn(
                  "w-full p-3 rounded-lg border text-left transition-all duration-200 hover:shadow-md hover:scale-[1.01] relative overflow-hidden group",
                  formData.accuracy === option.id
                    ? "bg-blue-50 border-blue-300 shadow-lg shadow-blue-200/50 dark:bg-blue-950/30 dark:border-blue-700 dark:shadow-blue-900/50"
                    : "bg-white border-gray-200 hover:bg-blue-50/50 hover:border-blue-200 dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-blue-950/20 dark:hover:border-blue-800"
                )}
                onClick={() => setFormData(prev => ({ ...prev, accuracy: option.id }))}
              >
                <div className="relative z-10">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">{option.desc}</div>
                </div>
                {formData.accuracy === option.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-200/30 to-transparent opacity-50"></div>
                )}
              </button>
            ))}
          </div>
        );

      case 'style':
        return (
          <div className="space-y-2">
            {[
              { id: 'concise', label: 'Concise & Direct', desc: 'Short, to the point' },
              { id: 'detailed', label: 'Detailed & Thorough', desc: 'Comprehensive explanations' },
              { id: 'conversational', label: 'Conversational', desc: 'Friendly, easy to read' },
              { id: 'professional', label: 'Professional & Formal', desc: 'Business appropriate' }
            ].map(option => (
              <button
                key={option.id}
                type="button"
                className={cn(
                  "w-full p-3 rounded-lg border text-left transition-all duration-200 hover:shadow-md hover:scale-[1.01] relative overflow-hidden group",
                  formData.style === option.id
                    ? "bg-blue-50 border-blue-300 shadow-lg shadow-blue-200/50 dark:bg-blue-950/30 dark:border-blue-700 dark:shadow-blue-900/50"
                    : "bg-white border-gray-200 hover:bg-blue-50/50 hover:border-blue-200 dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-blue-950/20 dark:hover:border-blue-800"
                )}
                onClick={() => setFormData(prev => ({ ...prev, style: option.id }))}
              >
                <div className="relative z-10">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">{option.desc}</div>
                </div>
                {formData.style === option.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-200/30 to-transparent opacity-50"></div>
                )}
              </button>
            ))}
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
          <div className="space-y-4">
            {/* Premium Selection Summary */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-blue-50/50 dark:from-blue-950/20 dark:to-blue-950/10 rounded-lg border border-blue-100 dark:border-blue-900/30">
                <span className="font-semibold text-blue-700 dark:text-blue-300">Use Case:</span>
                <span className="text-blue-900 dark:text-blue-100 font-medium">{useCaseLabels[formData.useCase as keyof typeof useCaseLabels]}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-blue-50/50 dark:from-blue-950/20 dark:to-blue-950/10 rounded-lg border border-blue-100 dark:border-blue-900/30">
                <span className="font-semibold text-blue-700 dark:text-blue-300">Quality:</span>
                <span className="text-blue-900 dark:text-blue-100 font-medium">{accuracyLabels[formData.accuracy as keyof typeof accuracyLabels]}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-blue-50/50 dark:from-blue-950/20 dark:to-blue-950/10 rounded-lg border border-blue-100 dark:border-blue-900/30">
                <span className="font-semibold text-blue-700 dark:text-blue-300">Style:</span>
                <span className="text-blue-900 dark:text-blue-100 font-medium">{styleLabels[formData.style as keyof typeof styleLabels]}</span>
              </div>
            </div>
            
            <div className="relative overflow-hidden">
              {/* Premium gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-blue-100/20 to-blue-50 dark:from-blue-950/30 dark:via-blue-900/20 dark:to-blue-950/30 rounded-xl"></div>
              
              {/* Content overlay */}
              <div className="relative p-4 rounded-xl border border-blue-200 dark:border-blue-800 backdrop-blur-sm">
                <div className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-2">Your personalized template will include:</div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 text-xs animate-in fade-in duration-500 delay-100">
                    <div className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 flex-shrink-0 shadow-lg shadow-blue-200/50 dark:shadow-blue-900/50 hover:scale-110 transition-transform duration-200">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span className="font-medium text-blue-700 dark:text-blue-300">Advanced prompt engineering</span>
                  </div>
                  
                  <div className="flex items-center gap-2.5 text-xs animate-in fade-in duration-500 delay-200">
                    <div className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 flex-shrink-0 shadow-lg shadow-blue-200/50 dark:shadow-blue-900/50 hover:scale-110 transition-transform duration-200">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span className="font-medium text-blue-700 dark:text-blue-300">AI Hallucination reduction</span>
                  </div>
                  
                  <div className="flex items-center gap-2.5 text-xs animate-in fade-in duration-500 delay-300">
                    <div className="flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 flex-shrink-0 shadow-lg shadow-blue-200/50 dark:shadow-blue-900/50 hover:scale-110 transition-transform duration-200">
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                      </svg>
                    </div>
                    <span className="font-medium text-blue-700 dark:text-blue-300">Optimized for your workflow</span>
                  </div>
                </div>
                
                {/* Subtle shine effect */}
                <div className="absolute top-0 left-0 w-full h-full opacity-20">
                  <div className="absolute top-0 -left-4 w-4 h-full bg-gradient-to-r from-transparent via-white to-transparent rotate-12 animate-pulse-glow"></div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full w-full bg-white dark:bg-gray-950 flex flex-col">
      {/* Premium Glass Header */}
      <div className="bg-white/95 dark:bg-gray-950/95 backdrop-blur-md border-b border-blue-100/50 dark:border-blue-900/30 px-3 py-2.5 relative">
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-50/30 via-transparent to-blue-50/30 dark:from-blue-950/20 dark:via-transparent dark:to-blue-950/20"></div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="p-1.5 h-7 w-7 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
            >
              <X size={13} className="text-gray-600 dark:text-gray-400" />
            </Button>
            <div>
              <h1 className="text-sm font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                Prompt Engineering
              </h1>
                             <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-0.5">
                 Template Builder
               </p>
            </div>
          </div>
          
          {/* Blue Progress Counter */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {currentStep + 1}/{steps.length}
            </span>
            <div className="w-16 h-1 bg-blue-100 dark:bg-blue-900/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500 ease-out shadow-sm"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Content */}
      <div className="flex-1 overflow-y-auto p-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {/* Minimal Step Header */}
            <div className="mb-3">
              <h2 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                {currentStepData.title}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {currentStepData.subtitle}
              </p>
            </div>

            {/* Clean Content */}
            <div className="space-y-3">
              {renderStepContent()}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Premium Blue Footer */}
      {!isGenerating && (
        <div className="bg-white dark:bg-gray-950 border-t border-blue-100 dark:border-blue-900/30 px-3 py-2.5">
          <div className="flex justify-between items-center">
            <Button
              variant="ghost"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className={cn(
                "px-3 py-1.5 text-xs h-8 rounded-lg transition-all duration-200 font-medium",
                currentStep === 0 
                  ? "text-gray-400 dark:text-gray-600 cursor-not-allowed" 
                  : "text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-700 dark:hover:text-blue-300"
              )}
            >
              <ChevronLeft size={14} className="mr-1" />
              Back
            </Button>
            
            <Button
              onClick={currentStepData.id === 'review' ? handleComplete : handleNext}
              disabled={!canProceed()}
              className={cn(
                "px-4 py-1.5 text-xs h-8 rounded-lg font-semibold transition-all duration-200 shadow-sm",
                !canProceed()
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600"
                  : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-blue-200/50 dark:shadow-blue-900/50 hover:shadow-md hover:scale-[1.02] active:scale-[0.98]"
              )}
            >
              {currentStepData.id === 'review' ? (
                <>
                  <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
                  </svg>
                  Create Template
                </>
              ) : (
                <>
                  Continue
                  <ChevronRight size={14} className="ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
} 