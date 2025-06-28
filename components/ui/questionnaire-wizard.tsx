import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Check, 
  Clock, 
  Sparkles,
  Brain,
  Settings,
  Target,
  Users,
  FileText,
  Zap
} from 'lucide-react';
import { Button } from './button';
import { Card } from './card';
import { Input } from './input';
import { Textarea } from './textarea';
import { Select } from './select';
import { Checkbox } from './checkbox';
import { Badge } from './badge';
import { Progress } from './progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './dialog';
import { usePersonalizationStore } from '@/lib/store/usePersonalizationStore';
import { TechnicalDomain, OutputFormat } from '@/lib/types';

interface QuestionnaireWizardProps {
  isOpen: boolean;
  onClose: () => void;
}

const stepIcons = {
  welcome: Sparkles,
  work_context: Users,
  communication_style: FileText,
  technical_expertise: Brain,
  output_preferences: Settings,
  specific_needs: Target,
  review: Check,
  generation: Zap
};

const technicalDomains: { value: TechnicalDomain; label: string }[] = [
  { value: 'web_development', label: 'Web Development' },
  { value: 'mobile_development', label: 'Mobile Development' },
  { value: 'data_science', label: 'Data Science' },
  { value: 'machine_learning', label: 'Machine Learning' },
  { value: 'devops', label: 'DevOps' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
  { value: 'cloud_computing', label: 'Cloud Computing' },
  { value: 'database_design', label: 'Database Design' },
  { value: 'system_architecture', label: 'System Architecture' },
  { value: 'ui_ux_design', label: 'UI/UX Design' },
  { value: 'product_management', label: 'Product Management' },
  { value: 'business_analysis', label: 'Business Analysis' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'finance', label: 'Finance' },
  { value: 'operations', label: 'Operations' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'education', label: 'Education' },
  { value: 'research', label: 'Research' },
  { value: 'other', label: 'Other' }
];

const outputFormats: { value: OutputFormat; label: string }[] = [
  { value: 'bullet_points', label: 'Bullet Points' },
  { value: 'numbered_lists', label: 'Numbered Lists' },
  { value: 'paragraphs', label: 'Paragraphs' },
  { value: 'code_blocks', label: 'Code Blocks' },
  { value: 'tables', label: 'Tables' },
  { value: 'diagrams', label: 'Diagrams' },
  { value: 'flowcharts', label: 'Flowcharts' },
  { value: 'step_by_step', label: 'Step by Step' },
  { value: 'comparison_charts', label: 'Comparison Charts' },
  { value: 'executive_summary', label: 'Executive Summary' }
];

const commonProgrammingLanguages = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 
  'Swift', 'Kotlin', 'PHP', 'Ruby', 'Scala', 'Clojure', 'Haskell', 'R', 'MATLAB'
];

const commonFrameworks = [
  'React', 'Vue.js', 'Angular', 'Next.js', 'Nuxt.js', 'Svelte', 'Django', 
  'Flask', 'FastAPI', 'Spring', 'Express.js', 'Node.js', 'TensorFlow', 
  'PyTorch', 'Kubernetes', 'Docker', 'AWS', 'Azure', 'GCP'
];

const commonTools = [
  'Git', 'GitHub', 'GitLab', 'VS Code', 'IntelliJ', 'Figma', 'Sketch', 
  'Jira', 'Confluence', 'Slack', 'Notion', 'Postman', 'Jenkins', 'CI/CD',
  'Terraform', 'Ansible', 'Prometheus', 'Grafana'
];

export function QuestionnaireWizard({ isOpen, onClose }: QuestionnaireWizardProps) {
  const {
    activeQuestionnaire,
    isGeneratingTemplate,
    generationProgress,
    generationError,
    updateQuestionnaireResponse,
    nextQuestionnaireStep,
    previousQuestionnaireStep,
    completeQuestionnaire,
    cancelQuestionnaire
  } = usePersonalizationStore();

  const [formData, setFormData] = useState({
    role: '',
    industry: '',
    primaryUseCases: [] as string[],
    experienceLevel: 'intermediate' as const,
    teamSize: 'individual' as const,
    formality: 'professional' as const,
    detailLevel: 'balanced' as const,
    tone: 'neutral' as const,
    pace: 'moderate' as const,
    domains: [] as TechnicalDomain[],
    programmingLanguages: [] as string[],
    frameworks: [] as string[],
    tools: [] as string[],
    certifications: [] as string[],
    preferredFormats: ['bullet_points'] as OutputFormat[],
    exampleRequirements: 'basic' as const,
    codeStyle: 'commented' as const,
    explanationStyle: 'step_by_step' as const,
    constraints: [] as string[],
    focusAreas: [] as string[],
    avoidanceTopics: [] as string[],
    customRequirements: '',
    timeConstraints: 'standard' as const,
    qualityRequirements: 'standard' as const
  });

  const currentStep = activeQuestionnaire?.currentStep || 0;
  const totalSteps = activeQuestionnaire?.totalSteps || 8;
  const stepNames = ['welcome', 'work_context', 'communication_style', 'technical_expertise', 'output_preferences', 'specific_needs', 'review', 'generation'];
  const currentStepName = stepNames[currentStep];

  // Update form data when questionnaire changes
  useEffect(() => {
    if (activeQuestionnaire?.responses) {
      const responses = activeQuestionnaire.responses;
      setFormData({
        role: responses.workContext?.role || '',
        industry: responses.workContext?.industry || '',
        primaryUseCases: responses.workContext?.primaryUseCases || [],
        experienceLevel: responses.workContext?.experienceLevel || 'intermediate',
        teamSize: responses.workContext?.teamSize || 'individual',
        formality: responses.communicationStyle?.formality || 'professional',
        detailLevel: responses.communicationStyle?.detailLevel || 'balanced',
        tone: responses.communicationStyle?.tone || 'neutral',
        pace: responses.communicationStyle?.pace || 'moderate',
        domains: responses.technicalExpertise?.domains || [],
        programmingLanguages: responses.technicalExpertise?.programmingLanguages || [],
        frameworks: responses.technicalExpertise?.frameworks || [],
        tools: responses.technicalExpertise?.tools || [],
        certifications: responses.technicalExpertise?.certifications || [],
        preferredFormats: responses.outputPreferences?.preferredFormats || ['bullet_points'],
        exampleRequirements: responses.outputPreferences?.exampleRequirements || 'basic',
        codeStyle: responses.outputPreferences?.codeStyle || 'commented',
        explanationStyle: responses.outputPreferences?.explanationStyle || 'step_by_step',
        constraints: responses.specificNeeds?.constraints || [],
        focusAreas: responses.specificNeeds?.focusAreas || [],
        avoidanceTopics: responses.specificNeeds?.avoidanceTopics || [],
        customRequirements: responses.specificNeeds?.customRequirements || '',
        timeConstraints: responses.specificNeeds?.timeConstraints || 'standard',
        qualityRequirements: responses.specificNeeds?.qualityRequirements || 'standard'
      });
    }
  }, [activeQuestionnaire]);

  const handleNext = () => {
    // Save current step data
    saveCurrentStepData();
    
    if (currentStepName === 'review') {
      // Complete questionnaire and generate template
      completeQuestionnaire();
    } else {
      nextQuestionnaireStep();
    }
  };

  const handlePrevious = () => {
    saveCurrentStepData();
    previousQuestionnaireStep();
  };

  const handleClose = () => {
    cancelQuestionnaire();
    onClose();
  };

  const saveCurrentStepData = () => {
    switch (currentStepName) {
      case 'work_context':
        updateQuestionnaireResponse('workContext', {
          role: formData.role,
          industry: formData.industry,
          primaryUseCases: formData.primaryUseCases,
          experienceLevel: formData.experienceLevel,
          teamSize: formData.teamSize
        });
        break;
      case 'communication_style':
        updateQuestionnaireResponse('communicationStyle', {
          formality: formData.formality,
          detailLevel: formData.detailLevel,
          tone: formData.tone,
          pace: formData.pace
        });
        break;
      case 'technical_expertise':
        updateQuestionnaireResponse('technicalExpertise', {
          domains: formData.domains,
          programmingLanguages: formData.programmingLanguages,
          frameworks: formData.frameworks,
          tools: formData.tools,
          certifications: formData.certifications
        });
        break;
      case 'output_preferences':
        updateQuestionnaireResponse('outputPreferences', {
          preferredFormats: formData.preferredFormats,
          exampleRequirements: formData.exampleRequirements,
          codeStyle: formData.codeStyle,
          explanationStyle: formData.explanationStyle
        });
        break;
      case 'specific_needs':
        updateQuestionnaireResponse('specificNeeds', {
          constraints: formData.constraints,
          focusAreas: formData.focusAreas,
          avoidanceTopics: formData.avoidanceTopics,
          customRequirements: formData.customRequirements,
          timeConstraints: formData.timeConstraints,
          qualityRequirements: formData.qualityRequirements
        });
        break;
    }
  };

  const canProceed = () => {
    switch (currentStepName) {
      case 'work_context':
        return formData.role.trim() && formData.industry.trim();
      case 'communication_style':
        return true; // All have defaults
      case 'technical_expertise':
        return formData.domains.length > 0;
      case 'output_preferences':
        return formData.preferredFormats.length > 0;
      case 'specific_needs':
        return true; // Optional fields
      default:
        return true;
    }
  };

  const updateArrayField = (field: keyof typeof formData, value: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: checked 
        ? [...(prev[field] as string[]), value]
        : (prev[field] as string[]).filter(item => item !== value)
    }));
  };

  if (!isOpen || !activeQuestionnaire) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              {React.createElement(stepIcons[currentStepName as keyof typeof stepIcons], { 
                size: 20, 
                className: "text-primary" 
              })}
              Personalization Wizard
            </DialogTitle>
            <div className="flex items-center gap-2">
              {activeQuestionnaire.estimatedTimeRemaining && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock size={14} />
                  {Math.ceil(activeQuestionnaire.estimatedTimeRemaining / 60000)}m
                </div>
              )}
              <Button variant="ghost" size="sm" onClick={handleClose}>
                <X size={16} />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Progress value={(currentStep / (totalSteps - 1)) * 100} className="h-2" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Step {currentStep + 1} of {totalSteps}</span>
              <span>{Math.round((currentStep / (totalSteps - 1)) * 100)}% Complete</span>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepName}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {currentStepName === 'welcome' && (
                <div className="text-center space-y-6">
                  <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Create Your Custom AI Template</h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                      This wizard will create a personalized AI assistant template based on your specific needs, 
                      communication style, and technical expertise. The process takes about 5 minutes.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                    <Card className="p-4 text-center">
                      <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <h3 className="font-medium">Role-Specific</h3>
                      <p className="text-sm text-muted-foreground">Tailored to your profession</p>
                    </Card>
                    <Card className="p-4 text-center">
                      <Brain className="w-6 h-6 mx-auto mb-2 text-primary" />
                      <h3 className="font-medium">AI-Powered</h3>
                      <p className="text-sm text-muted-foreground">Generated by advanced AI</p>
                    </Card>
                  </div>
                </div>
              )}

              {currentStepName === 'work_context' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Work Context</h2>
                    <p className="text-muted-foreground">Tell us about your professional background</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Role/Position *</label>
                      <Input
                        value={formData.role}
                        onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                        placeholder="e.g., Senior Software Engineer"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Industry *</label>
                      <Input
                        value={formData.industry}
                        onChange={(e) => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                        placeholder="e.g., Fintech, Healthcare, E-commerce"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Experience Level</label>
                      <Select 
                        value={formData.experienceLevel}
                        onValueChange={(value: any) => setFormData(prev => ({ ...prev, experienceLevel: value }))}
                      >
                        <option value="beginner">Beginner (0-2 years)</option>
                        <option value="intermediate">Intermediate (2-5 years)</option>
                        <option value="advanced">Advanced (5-10 years)</option>
                        <option value="expert">Expert (10+ years)</option>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Team Size</label>
                      <Select 
                        value={formData.teamSize}
                        onValueChange={(value: any) => setFormData(prev => ({ ...prev, teamSize: value }))}
                      >
                        <option value="individual">Individual Contributor</option>
                        <option value="small">Small Team (2-5 people)</option>
                        <option value="medium">Medium Team (6-15 people)</option>
                        <option value="large">Large Team (16+ people)</option>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Primary Use Cases</label>
                    <Textarea
                      value={formData.primaryUseCases.join(', ')}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        primaryUseCases: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                      }))}
                      placeholder="e.g., Code review, Architecture design, Technical documentation"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {currentStepName === 'communication_style' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Communication Style</h2>
                    <p className="text-muted-foreground">How would you like the AI to communicate with you?</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium mb-3 block">Formality Level</label>
                      <div className="space-y-2">
                        {[
                          { value: 'very_casual', label: 'Very Casual' },
                          { value: 'casual', label: 'Casual' },
                          { value: 'professional', label: 'Professional' },
                          { value: 'formal', label: 'Formal' },
                          { value: 'very_formal', label: 'Very Formal' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="formality"
                              value={option.value}
                              checked={formData.formality === option.value}
                              onChange={(e) => setFormData(prev => ({ ...prev, formality: e.target.value as any }))}
                              className="text-primary"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-3 block">Detail Level</label>
                      <div className="space-y-2">
                        {[
                          { value: 'minimal', label: 'Minimal - Brief answers' },
                          { value: 'concise', label: 'Concise - To the point' },
                          { value: 'balanced', label: 'Balanced - Moderate detail' },
                          { value: 'detailed', label: 'Detailed - Thorough explanations' },
                          { value: 'comprehensive', label: 'Comprehensive - Everything included' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="detailLevel"
                              value={option.value}
                              checked={formData.detailLevel === option.value}
                              onChange={(e) => setFormData(prev => ({ ...prev, detailLevel: e.target.value as any }))}
                              className="text-primary"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-3 block">Tone</label>
                      <div className="space-y-2">
                        {[
                          { value: 'friendly', label: 'Friendly' },
                          { value: 'neutral', label: 'Neutral' },
                          { value: 'authoritative', label: 'Authoritative' },
                          { value: 'encouraging', label: 'Encouraging' },
                          { value: 'analytical', label: 'Analytical' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="tone"
                              value={option.value}
                              checked={formData.tone === option.value}
                              onChange={(e) => setFormData(prev => ({ ...prev, tone: e.target.value as any }))}
                              className="text-primary"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-3 block">Pace</label>
                      <div className="space-y-2">
                        {[
                          { value: 'quick', label: 'Quick - Fast responses' },
                          { value: 'moderate', label: 'Moderate - Balanced pace' },
                          { value: 'thorough', label: 'Thorough - Take time to explain' },
                          { value: 'methodical', label: 'Methodical - Step by step' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="pace"
                              value={option.value}
                              checked={formData.pace === option.value}
                              onChange={(e) => setFormData(prev => ({ ...prev, pace: e.target.value as any }))}
                              className="text-primary"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentStepName === 'technical_expertise' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Technical Expertise</h2>
                    <p className="text-muted-foreground">Select your areas of expertise and technical background</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-3 block">Technical Domains *</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {technicalDomains.map(domain => (
                        <label key={domain.value} className="flex items-center space-x-2">
                          <Checkbox
                            checked={formData.domains.includes(domain.value)}
                            onCheckedChange={(checked) => updateArrayField('domains', domain.value, checked as boolean)}
                          />
                          <span className="text-sm">{domain.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-3 block">Programming Languages</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {commonProgrammingLanguages.map(lang => (
                        <label key={lang} className="flex items-center space-x-2">
                          <Checkbox
                            checked={formData.programmingLanguages.includes(lang)}
                            onCheckedChange={(checked) => updateArrayField('programmingLanguages', lang, checked as boolean)}
                          />
                          <span className="text-sm">{lang}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Frameworks & Libraries</label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {commonFrameworks.map(framework => (
                          <label key={framework} className="flex items-center space-x-2">
                            <Checkbox
                              checked={formData.frameworks.includes(framework)}
                              onCheckedChange={(checked) => updateArrayField('frameworks', framework, checked as boolean)}
                            />
                            <span className="text-sm">{framework}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Tools & Platforms</label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {commonTools.map(tool => (
                          <label key={tool} className="flex items-center space-x-2">
                            <Checkbox
                              checked={formData.tools.includes(tool)}
                              onCheckedChange={(checked) => updateArrayField('tools', tool, checked as boolean)}
                            />
                            <span className="text-sm">{tool}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Certifications</label>
                    <Textarea
                      value={formData.certifications.join(', ')}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        certifications: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                      }))}
                      placeholder="e.g., AWS Solutions Architect, Google Cloud Professional, Certified Scrum Master"
                      rows={2}
                    />
                  </div>
                </div>
              )}

              {currentStepName === 'output_preferences' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Output Preferences</h2>
                    <p className="text-muted-foreground">How would you like information to be presented?</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-3 block">Preferred Formats *</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {outputFormats.map(format => (
                        <label key={format.value} className="flex items-center space-x-2">
                          <Checkbox
                            checked={formData.preferredFormats.includes(format.value)}
                            onCheckedChange={(checked) => updateArrayField('preferredFormats', format.value, checked as boolean)}
                          />
                          <span className="text-sm">{format.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm font-medium mb-3 block">Example Requirements</label>
                      <div className="space-y-2">
                        {[
                          { value: 'none', label: 'None - Just explanations' },
                          { value: 'basic', label: 'Basic - Simple examples' },
                          { value: 'detailed', label: 'Detailed - Comprehensive examples' },
                          { value: 'comprehensive', label: 'Comprehensive - Multiple examples' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="exampleRequirements"
                              value={option.value}
                              checked={formData.exampleRequirements === option.value}
                              onChange={(e) => setFormData(prev => ({ ...prev, exampleRequirements: e.target.value as any }))}
                              className="text-primary"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-3 block">Code Style</label>
                      <div className="space-y-2">
                        {[
                          { value: 'minimal', label: 'Minimal - Clean code only' },
                          { value: 'commented', label: 'Commented - With explanations' },
                          { value: 'verbose', label: 'Verbose - Detailed comments' },
                          { value: 'production_ready', label: 'Production Ready - Complete' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="codeStyle"
                              value={option.value}
                              checked={formData.codeStyle === option.value}
                              onChange={(e) => setFormData(prev => ({ ...prev, codeStyle: e.target.value as any }))}
                              className="text-primary"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="text-sm font-medium mb-3 block">Explanation Style</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {[
                          { value: 'step_by_step', label: 'Step by Step' },
                          { value: 'conceptual', label: 'Conceptual' },
                          { value: 'practical', label: 'Practical' },
                          { value: 'theoretical', label: 'Theoretical' }
                        ].map(option => (
                          <label key={option.value} className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name="explanationStyle"
                              value={option.value}
                              checked={formData.explanationStyle === option.value}
                              onChange={(e) => setFormData(prev => ({ ...prev, explanationStyle: e.target.value as any }))}
                              className="text-primary"
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {currentStepName === 'specific_needs' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Specific Needs</h2>
                    <p className="text-muted-foreground">Any specific requirements or constraints?</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Constraints</label>
                      <Textarea
                        value={formData.constraints.join(', ')}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          constraints: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                        }))}
                        placeholder="e.g., Budget limitations, Time restrictions, Technology constraints"
                        rows={3}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Focus Areas</label>
                      <Textarea
                        value={formData.focusAreas.join(', ')}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          focusAreas: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                        }))}
                        placeholder="e.g., Performance optimization, Security, Scalability, User experience"
                        rows={3}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Topics to Avoid</label>
                      <Textarea
                        value={formData.avoidanceTopics.join(', ')}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          avoidanceTopics: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                        }))}
                        placeholder="e.g., Deprecated technologies, Controversial topics"
                        rows={2}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Time Constraints</label>
                      <Select 
                        value={formData.timeConstraints}
                        onValueChange={(value: any) => setFormData(prev => ({ ...prev, timeConstraints: value }))}
                      >
                        <option value="immediate">Immediate - Quick answers</option>
                        <option value="quick">Quick - Within minutes</option>
                        <option value="standard">Standard - Normal pace</option>
                        <option value="thorough">Thorough - Take time needed</option>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Quality Requirements</label>
                    <Select 
                      value={formData.qualityRequirements}
                      onValueChange={(value: any) => setFormData(prev => ({ ...prev, qualityRequirements: value }))}
                    >
                      <option value="basic">Basic - Good enough</option>
                      <option value="standard">Standard - Professional quality</option>
                      <option value="high">High - Excellence required</option>
                      <option value="critical">Critical - Mission critical</option>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Additional Requirements</label>
                    <Textarea
                      value={formData.customRequirements}
                      onChange={(e) => setFormData(prev => ({ ...prev, customRequirements: e.target.value }))}
                      placeholder="Any other specific requirements or preferences..."
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {currentStepName === 'review' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-semibold mb-2">Review Your Responses</h2>
                    <p className="text-muted-foreground">Please review your responses before generating your custom template</p>
                  </div>
                  
                  <div className="space-y-4">
                    <Card className="p-4">
                      <h3 className="font-medium mb-2">Work Context</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div><strong>Role:</strong> {formData.role}</div>
                        <div><strong>Industry:</strong> {formData.industry}</div>
                        <div><strong>Experience:</strong> {formData.experienceLevel}</div>
                        <div><strong>Team Size:</strong> {formData.teamSize}</div>
                      </div>
                      {formData.primaryUseCases.length > 0 && (
                        <div className="mt-2">
                          <strong>Use Cases:</strong> {formData.primaryUseCases.join(', ')}
                        </div>
                      )}
                    </Card>
                    
                    <Card className="p-4">
                      <h3 className="font-medium mb-2">Communication Style</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div><strong>Formality:</strong> {formData.formality}</div>
                        <div><strong>Detail Level:</strong> {formData.detailLevel}</div>
                        <div><strong>Tone:</strong> {formData.tone}</div>
                        <div><strong>Pace:</strong> {formData.pace}</div>
                      </div>
                    </Card>
                    
                    <Card className="p-4">
                      <h3 className="font-medium mb-2">Technical Expertise</h3>
                      {formData.domains.length > 0 && (
                        <div className="mb-2">
                          <strong>Domains:</strong>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {formData.domains.map(domain => (
                              <Badge key={domain} variant="secondary" className="text-xs">
                                {technicalDomains.find(d => d.value === domain)?.label}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {formData.programmingLanguages.length > 0 && (
                        <div className="mb-2">
                          <strong>Languages:</strong> {formData.programmingLanguages.join(', ')}
                        </div>
                      )}
                    </Card>
                    
                    <Card className="p-4">
                      <h3 className="font-medium mb-2">Output Preferences</h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <strong>Formats:</strong>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {formData.preferredFormats.map(format => (
                              <Badge key={format} variant="outline" className="text-xs">
                                {outputFormats.find(f => f.value === format)?.label}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div><strong>Examples:</strong> {formData.exampleRequirements}</div>
                        <div><strong>Code Style:</strong> {formData.codeStyle}</div>
                        <div><strong>Explanation:</strong> {formData.explanationStyle}</div>
                      </div>
                    </Card>
                  </div>
                </div>
              )}

              {currentStepName === 'generation' && (
                <div className="text-center space-y-6">
                  <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                    <Zap className="w-8 h-8 text-primary animate-pulse" />
                  </div>
                  
                  {isGeneratingTemplate ? (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold">Generating Your Custom Template</h2>
                      <p className="text-muted-foreground">
                        Our AI is creating a personalized template based on your preferences...
                      </p>
                      <div className="max-w-sm mx-auto">
                        <Progress value={generationProgress} className="h-3" />
                        <p className="text-sm text-muted-foreground mt-2">
                          {generationProgress}% Complete
                        </p>
                      </div>
                    </div>
                  ) : generationError ? (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold text-destructive">Generation Failed</h2>
                      <p className="text-muted-foreground">{generationError}</p>
                      <Button onClick={() => completeQuestionnaire()}>
                        Try Again
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h2 className="text-xl font-semibold text-green-600">Template Created Successfully!</h2>
                      <p className="text-muted-foreground">
                        Your custom AI template has been generated and is ready to use.
                      </p>
                      <Button onClick={handleClose}>
                        View Template
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex justify-between p-6 border-t">
          <Button 
            variant="outline" 
            onClick={handlePrevious}
            disabled={currentStep === 0 || isGeneratingTemplate}
          >
            <ChevronLeft size={16} className="mr-1" />
            Previous
          </Button>
          
          <div className="flex gap-2">
            {currentStepName !== 'generation' && (
              <Button 
                variant="outline" 
                onClick={handleClose}
                disabled={isGeneratingTemplate}
              >
                Cancel
              </Button>
            )}
            
            <Button 
              onClick={handleNext}
              disabled={!canProceed() || isGeneratingTemplate || currentStepName === 'generation'}
            >
              {currentStepName === 'review' ? (
                <>
                  Generate Template
                  <Zap size={16} className="ml-1" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight size={16} className="ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 