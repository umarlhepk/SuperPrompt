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
              <div className="absolute inset-0 bg-gradient-to-br from-[#d4eaf7] via-[#71c4ef]/20 to-[#b6ccd8] dark:from-[#1F3A5F] dark:via-[#3D5A80]/20 dark:to-[#4d648d] rounded-xl"></div>
              
              {/* Content overlay */}
              <div className="relative p-4 rounded-xl border border-[#71c4ef]/30 dark:border-[#acc2ef]/30 backdrop-blur-sm">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00668c] dark:bg-[#cee8ff]"></div>
                    <span className="font-medium text-[#00668c] dark:text-[#cee8ff]">Better accuracy</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00668c] dark:bg-[#cee8ff]"></div>
                    <span className="font-medium text-[#00668c] dark:text-[#cee8ff]">AI Hallucination reduction</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00668c] dark:bg-[#cee8ff]"></div>
                    <span className="font-medium text-[#00668c] dark:text-[#cee8ff]">Optimized for your workflow</span>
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
                    ? "bg-gradient-to-r from-[#d4eaf7] to-[#b6ccd8] border-[#71c4ef] shadow-lg shadow-[#71c4ef]/20 dark:from-[#1F3A5F] dark:to-[#3D5A80] dark:border-[#acc2ef] dark:shadow-[#acc2ef]/20"
                    : "bg-white border-gray-200 hover:bg-gradient-to-r hover:from-[#d4eaf7]/30 hover:to-white hover:border-[#71c4ef]/50 dark:bg-gray-900 dark:border-gray-700 dark:hover:from-[#1F3A5F]/30 dark:hover:to-gray-900 dark:hover:border-[#acc2ef]/50"
                )}
                onClick={() => setFormData(prev => ({ ...prev, useCase: option.id }))}
              >
                <div className="relative z-10">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">{option.desc}</div>
                </div>
                {formData.useCase === option.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-[#71c4ef]/10 to-transparent opacity-50"></div>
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
                    ? "bg-gradient-to-r from-[#d4eaf7] to-[#b6ccd8] border-[#71c4ef] shadow-lg shadow-[#71c4ef]/20 dark:from-[#1F3A5F] dark:to-[#3D5A80] dark:border-[#acc2ef] dark:shadow-[#acc2ef]/20"
                    : "bg-white border-gray-200 hover:bg-gradient-to-r hover:from-[#d4eaf7]/30 hover:to-white hover:border-[#71c4ef]/50 dark:bg-gray-900 dark:border-gray-700 dark:hover:from-[#1F3A5F]/30 dark:hover:to-gray-900 dark:hover:border-[#acc2ef]/50"
                )}
                onClick={() => setFormData(prev => ({ ...prev, accuracy: option.id }))}
              >
                <div className="relative z-10">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">{option.desc}</div>
                </div>
                {formData.accuracy === option.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-[#71c4ef]/10 to-transparent opacity-50"></div>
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
                    ? "bg-gradient-to-r from-[#d4eaf7] to-[#b6ccd8] border-[#71c4ef] shadow-lg shadow-[#71c4ef]/20 dark:from-[#1F3A5F] dark:to-[#3D5A80] dark:border-[#acc2ef] dark:shadow-[#acc2ef]/20"
                    : "bg-white border-gray-200 hover:bg-gradient-to-r hover:from-[#d4eaf7]/30 hover:to-white hover:border-[#71c4ef]/50 dark:bg-gray-900 dark:border-gray-700 dark:hover:from-[#1F3A5F]/30 dark:hover:to-gray-900 dark:hover:border-[#acc2ef]/50"
                )}
                onClick={() => setFormData(prev => ({ ...prev, style: option.id }))}
              >
                <div className="relative z-10">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{option.label}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">{option.desc}</div>
                </div>
                {formData.style === option.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-[#71c4ef]/10 to-transparent opacity-50"></div>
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
          <div className="space-y-3">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <span className="font-medium text-gray-700 dark:text-gray-300">Use Case:</span>
                <span className="text-gray-900 dark:text-gray-100">{useCaseLabels[formData.useCase as keyof typeof useCaseLabels]}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <span className="font-medium text-gray-700 dark:text-gray-300">Quality:</span>
                <span className="text-gray-900 dark:text-gray-100">{accuracyLabels[formData.accuracy as keyof typeof accuracyLabels]}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded">
                <span className="font-medium text-gray-700 dark:text-gray-300">Style:</span>
                <span className="text-gray-900 dark:text-gray-100">{styleLabels[formData.style as keyof typeof styleLabels]}</span>
              </div>
            </div>
            
            <div className="relative overflow-hidden">
              {/* Premium gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#d4eaf7] via-[#71c4ef]/20 to-[#b6ccd8] dark:from-[#1F3A5F] dark:via-[#3D5A80]/20 dark:to-[#4d648d] rounded-xl"></div>
              
              {/* Content overlay */}
              <div className="relative p-4 rounded-xl border border-[#71c4ef]/30 dark:border-[#acc2ef]/30 backdrop-blur-sm">
                <div className="text-xs font-semibold text-[#00668c] dark:text-[#cee8ff] mb-2">Your personalized template will include:</div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00668c] dark:bg-[#cee8ff]"></div>
                    <span className="font-medium text-[#00668c] dark:text-[#cee8ff]">Advanced prompt engineering</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00668c] dark:bg-[#cee8ff]"></div>
                    <span className="font-medium text-[#00668c] dark:text-[#cee8ff]">AI Hallucination reduction</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00668c] dark:bg-[#cee8ff]"></div>
                    <span className="font-medium text-[#00668c] dark:text-[#cee8ff]">Optimized for your workflow</span>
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
      {/* Minimal Apple Header */}
      <div className="bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800 px-3 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="p-1 h-6 w-6 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md"
            >
              <X size={12} />
            </Button>
            <div>
              <h1 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                Prompt Engineering
              </h1>
            </div>
          </div>
          
          {/* Minimal Progress */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {currentStep + 1}/{steps.length}
            </span>
            <div className="w-12 h-0.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gray-900 dark:bg-white rounded-full transition-all duration-300"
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

      {/* Minimal Footer */}
      {!isGenerating && (
        <div className="bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 px-3 py-2">
          <div className="flex justify-between items-center">
            <Button
              variant="ghost"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="px-2 py-1 text-xs text-gray-600 dark:text-gray-400 h-7"
            >
              <ChevronLeft size={12} className="mr-1" />
              Back
            </Button>
            
            <Button
              onClick={currentStepData.id === 'review' ? handleComplete : handleNext}
              disabled={!canProceed()}
              className="px-3 py-1 text-xs bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 h-7 rounded-md font-medium"
            >
              {currentStepData.id === 'review' ? 'Create' : 'Continue'}
              {currentStepData.id !== 'review' && <ChevronRight size={12} className="ml-1" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
} 