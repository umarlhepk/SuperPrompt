import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, 
  Zap, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Target, 
  Sliders,
  Star,
  RotateCcw,
  Check,
  X,
  Info
} from 'lucide-react';
import { Button } from './button';
import { Card } from './card';
import { Badge } from './badge';
import { Select } from './select';
import { Slider } from '../ui/slider';
import { Switch } from './switch';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';
import { usePersonasStore } from '@/lib/store/usePersonasStore';
import { usePersonalizationStore } from '@/lib/store/usePersonalizationStore';
import { cn } from '@/lib/utils';

interface GlobalTriggerControlProps {
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
}

interface QuickAdjustment {
  id: string;
  name: string;
  description: string;
  type: 'formality' | 'detail' | 'complexity' | 'speed';
  value: number; // 1-5 scale
  active: boolean;
}

const formalityLevels = [
  { value: 1, label: 'Very Casual', description: 'Relaxed, conversational' },
  { value: 2, label: 'Casual', description: 'Friendly, approachable' },
  { value: 3, label: 'Professional', description: 'Business appropriate' },
  { value: 4, label: 'Formal', description: 'Structured, official' },
  { value: 5, label: 'Very Formal', description: 'Academic, ceremonial' }
];

const detailLevels = [
  { value: 1, label: 'Minimal', description: 'Brief, essentials only' },
  { value: 2, label: 'Concise', description: 'To the point' },
  { value: 3, label: 'Balanced', description: 'Moderate detail' },
  { value: 4, label: 'Detailed', description: 'Thorough explanations' },
  { value: 5, label: 'Comprehensive', description: 'Everything included' }
];

const complexityLevels = [
  { value: 1, label: 'Basic', description: 'Simple, easy to understand' },
  { value: 2, label: 'Intermediate', description: 'Moderate complexity' },
  { value: 3, label: 'Advanced', description: 'Technical depth' },
  { value: 4, label: 'Expert', description: 'Highly technical' },
  { value: 5, label: 'Research', description: 'Cutting-edge complexity' }
];

const speedLevels = [
  { value: 1, label: 'Immediate', description: 'Quick answers' },
  { value: 2, label: 'Fast', description: 'Rapid response' },
  { value: 3, label: 'Standard', description: 'Normal pace' },
  { value: 4, label: 'Thorough', description: 'Take time needed' },
  { value: 5, label: 'Methodical', description: 'Systematic approach' }
];

export function GlobalTriggerControl({ isOpen, onToggle, className }: GlobalTriggerControlProps) {
  const {
    personas,
    selectedPersonaId,
    selectPersona
  } = usePersonasStore();

  const {
    customTemplates,
    activeTemplateId,
    setActiveTemplate,
    trackTemplateUsage
  } = usePersonalizationStore();

  const [contextOverride, setContextOverride] = useState<string>('');
  const [isOverrideActive, setIsOverrideActive] = useState(false);
  const [quickAdjustments, setQuickAdjustments] = useState<QuickAdjustment[]>([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [lastUsedTemplates, setLastUsedTemplates] = useState<string[]>([]);

  // Initialize quick adjustments
  useEffect(() => {
    const activeTemplate = customTemplates.find(t => t.id === activeTemplateId);
    const activePersona = personas.find(p => p.id === selectedPersonaId);
    
    if (activeTemplate || activePersona) {
      setQuickAdjustments([
        {
          id: 'formality',
          name: 'Formality',
          description: 'Adjust communication formality',
          type: 'formality',
          value: 3,
          active: false
        },
        {
          id: 'detail',
          name: 'Detail Level',
          description: 'Control response depth',
          type: 'detail',
          value: 3,
          active: false
        },
        {
          id: 'complexity',
          name: 'Complexity',
          description: 'Technical complexity level',
          type: 'complexity',
          value: 3,
          active: false
        },
        {
          id: 'speed',
          name: 'Response Speed',
          description: 'Processing pace preference',
          type: 'speed',
          value: 3,
          active: false
        }
      ]);
    }
  }, [activeTemplateId, selectedPersonaId, customTemplates, personas]);

  // Combine all available templates
  const allTemplates = [
    ...personas.map(p => ({ 
      id: p.id, 
      name: p.name, 
      category: 'default' as const,
      icon: p.icon,
      color: p.color,
      lastUsed: Date.now() - Math.random() * 86400000 // Simulate last used times
    })),
    ...customTemplates.map(t => ({ 
      id: t.id, 
      name: t.name, 
      category: 'custom' as const,
      icon: t.icon,
      color: t.color,
      lastUsed: t.lastUsed || 0
    }))
  ].sort((a, b) => (b.lastUsed || 0) - (a.lastUsed || 0));

  const currentTemplateId = activeTemplateId || selectedPersonaId;
  const currentTemplate = allTemplates.find(t => t.id === currentTemplateId);

  const handleTemplateSwitch = (templateId: string) => {
    const template = allTemplates.find(t => t.id === templateId);
    if (!template) return;

    if (template.category === 'custom') {
      setActiveTemplate(templateId);
      trackTemplateUsage(templateId);
    } else {
      selectPersona(templateId);
    }

    // Update last used templates
    setLastUsedTemplates(prev => {
      const updated = [templateId, ...prev.filter(id => id !== templateId)];
      return updated.slice(0, 5); // Keep only last 5
    });
  };

  const handleQuickAdjustment = (adjustmentId: string, value: number) => {
    setQuickAdjustments(prev => prev.map(adj => 
      adj.id === adjustmentId 
        ? { ...adj, value, active: value !== 3 }
        : adj
    ));
  };

  const resetAdjustments = () => {
    setQuickAdjustments(prev => prev.map(adj => ({ ...adj, value: 3, active: false })));
    setContextOverride('');
    setIsOverrideActive(false);
  };

  const applyContextOverride = () => {
    if (contextOverride.trim()) {
      setIsOverrideActive(true);
    }
  };

  const clearContextOverride = () => {
    setContextOverride('');
    setIsOverrideActive(false);
  };

  const getAdjustmentSummary = () => {
    const activeAdjustments = quickAdjustments.filter(adj => adj.active);
    if (activeAdjustments.length === 0 && !isOverrideActive) return null;

    return {
      adjustments: activeAdjustments.length,
      override: isOverrideActive,
      total: activeAdjustments.length + (isOverrideActive ? 1 : 0)
    };
  };

  if (!isOpen) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "fixed bottom-4 right-4 z-50",
          className
        )}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={onToggle}
              size="lg"
              className="relative h-14 w-14 rounded-full shadow-lg"
              style={{ 
                backgroundColor: currentTemplate?.color || '#3B82F6',
                borderColor: currentTemplate?.color || '#3B82F6'
              }}
            >
              <Zap className="h-6 w-6" />
              {getAdjustmentSummary() && (
                <Badge 
                  variant="secondary" 
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  {getAdjustmentSummary()!.total}
                </Badge>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <div className="text-center">
              <div className="font-medium">Global Trigger Control</div>
              <div className="text-xs text-muted-foreground">
                Active: {currentTemplate?.name || 'None'}
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className={cn(
        "fixed bottom-4 right-4 z-50 w-80",
        className
      )}
    >
      <Card className="p-4 shadow-xl border-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: currentTemplate?.color || '#3B82F6' }}
            />
            <h3 className="font-semibold text-sm">Global Trigger Control</h3>
          </div>
          <div className="flex items-center gap-1">
            {getAdjustmentSummary() && (
              <Badge variant="outline" className="text-xs">
                {getAdjustmentSummary()!.total} active
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={onToggle}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {/* Template Selector */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">
              Active Template
            </label>
            <Select
              value={currentTemplateId || ''}
              onValueChange={handleTemplateSwitch}
            >
              <option value="" disabled>Select a template</option>
              {allTemplates.slice(0, 8).map(template => (
                <option key={template.id} value={template.id}>
                  {template.name} {template.category === 'custom' ? '(Custom)' : ''}
                </option>
              ))}
            </Select>
          </div>

          {/* Quick Template Switch */}
          {lastUsedTemplates.length > 0 && (
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                Recent Templates
              </label>
              <div className="flex gap-2 flex-wrap">
                {lastUsedTemplates.slice(0, 3).map(templateId => {
                  const template = allTemplates.find(t => t.id === templateId);
                  if (!template) return null;
                  
                  return (
                    <Button
                      key={templateId}
                      variant={templateId === currentTemplateId ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleTemplateSwitch(templateId)}
                      className="text-xs"
                    >
                      {template.name}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Context Override */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-muted-foreground">
                Context Override
              </label>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-3 w-3 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Temporarily modify template behavior for specific tasks</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className="space-y-2">
              <textarea
                className="w-full p-2 text-xs border rounded resize-none"
                rows={3}
                placeholder="e.g., Focus on security concerns, Use simple language for beginners..."
                value={contextOverride}
                onChange={(e) => setContextOverride(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={isOverrideActive ? "default" : "outline"}
                  onClick={applyContextOverride}
                  disabled={!contextOverride.trim()}
                  className="flex-1 text-xs"
                >
                  {isOverrideActive ? <Check className="h-3 w-3 mr-1" /> : null}
                  {isOverrideActive ? 'Active' : 'Apply'}
                </Button>
                {isOverrideActive && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={clearContextOverride}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Adjustments */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-2 block">
              Quick Adjustments
            </label>
            <div className="space-y-3">
              {quickAdjustments.map(adjustment => (
                <div key={adjustment.id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">{adjustment.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {adjustment.type === 'formality' && formalityLevels.find(l => l.value === adjustment.value)?.label}
                        {adjustment.type === 'detail' && detailLevels.find(l => l.value === adjustment.value)?.label}
                        {adjustment.type === 'complexity' && complexityLevels.find(l => l.value === adjustment.value)?.label}
                        {adjustment.type === 'speed' && speedLevels.find(l => l.value === adjustment.value)?.label}
                      </span>
                      {adjustment.active && (
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      )}
                    </div>
                  </div>
                  <Slider
                    value={[adjustment.value]}
                    onValueChange={(values) => handleQuickAdjustment(adjustment.id, values[0])}
                    min={1}
                    max={5}
                    step={1}
                    className="w-full"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t">
            <Button
              size="sm"
              variant="outline"
              onClick={resetAdjustments}
              disabled={!getAdjustmentSummary()}
              className="flex-1 text-xs"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Reset
            </Button>
            <Button
              size="sm"
              onClick={() => setPreviewMode(!previewMode)}
              className="flex-1 text-xs"
            >
              <Target className="h-3 w-3 mr-1" />
              {previewMode ? 'Exit Preview' : 'Preview'}
            </Button>
          </div>

          {/* Preview Mode Indicator */}
          {previewMode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-2 bg-primary/10 rounded border border-primary/20"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-medium text-primary">
                  Preview Mode Active
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Test your settings before applying to actual prompts
              </p>
            </motion.div>
          )}

          {/* Current Template Info */}
          {currentTemplate && (
            <div className="p-2 bg-muted/50 rounded text-xs">
              <div className="flex items-center gap-2 mb-1">
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: currentTemplate.color }}
                />
                <span className="font-medium">{currentTemplate.name}</span>
                <Badge variant="outline" className="text-xs">
                  {currentTemplate.category}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                {currentTemplate.category === 'custom' 
                  ? 'Custom template optimized for your workflow'
                  : 'Default persona with predefined characteristics'
                }
              </p>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
} 