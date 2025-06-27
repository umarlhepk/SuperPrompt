import React, { useState, useEffect } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Switch } from "./switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  Wand2, 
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
  Pause,
  RefreshCw,
  Check,
  Clock,
  AlertCircle,
  TrendingUp,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  usePersonasStore, 
  PersonaType, 
  PersonaTemplate,
  IconType 
} from "@/lib/store/usePersonasStore";
import { useSettingsStore } from "@/lib/store/useSettingsStore";

// Icon mapping for dynamic rendering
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
  'users': Users
};

// Mock data for trigger status - in real implementation this would come from the background service
interface TriggerStatus {
  isActive: boolean;
  detectedSites: string[];
  lastUsed?: number;
  totalRefinements: number;
  successRate: number;
}

// Enhanced Global Trigger Control Panel Component
export function GlobalTriggerControl() {
  const {
    personas,
    selectedPersonaId,
    selectedTemplateId,
    selectPersona,
    selectTemplate,
    getActivePersona,
    getActiveTemplate,
    incrementUsage
  } = usePersonasStore();
  
  const { promptRefinementEnabled, setPromptRefinementEnabled } = useSettingsStore();
  
  // Local state for demo
  const [triggerStatus, setTriggerStatus] = useState<TriggerStatus>({
    isActive: promptRefinementEnabled,
    detectedSites: ['chatgpt.com', 'claude.ai', 'bard.google.com'],
    lastUsed: Date.now() - 1000 * 60 * 15, // 15 minutes ago
    totalRefinements: 42,
    successRate: 94.5
  });
  
  const [recentActivity, setRecentActivity] = useState([
    {
      id: 1,
      site: 'chatgpt.com',
      template: 'Creative Writing',
      persona: 'Creative',
      timestamp: Date.now() - 1000 * 60 * 5,
      success: true
    },
    {
      id: 2,
      site: 'claude.ai',
      template: 'Deep Analysis',
      persona: 'Analytical',
      timestamp: Date.now() - 1000 * 60 * 10,
      success: true
    },
    {
      id: 3,
      site: 'chatgpt.com',
      template: 'Quick Summary',
      persona: 'Efficient',
      timestamp: Date.now() - 1000 * 60 * 15,
      success: false
    }
  ]);

  const activePersona = getActivePersona();
  const activeTemplate = getActiveTemplate();

  const handleToggleTrigger = (enabled: boolean) => {
    setPromptRefinementEnabled(enabled);
    setTriggerStatus(prev => ({ ...prev, isActive: enabled }));
  };

  const handlePersonaChange = (personaId: string) => {
    selectPersona(personaId);
    incrementUsage(personaId);
  };

  const handleTemplateChange = (templateId: string | null) => {
    selectTemplate(templateId);
    if (templateId) {
      incrementUsage(selectedPersonaId, templateId);
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const minutes = Math.floor((Date.now() - timestamp) / (1000 * 60));
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header with Status */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Global Trigger</h3>
          <p className="text-sm text-muted-foreground">
            AI-powered input refinement across all supported sites
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Badge 
            variant={triggerStatus.isActive ? "default" : "secondary"}
            className="flex items-center gap-1"
          >
            {triggerStatus.isActive ? (
              <Activity className="w-3 h-3" />
            ) : (
              <Pause className="w-3 h-3" />
            )}
            {triggerStatus.isActive ? "Active" : "Inactive"}
          </Badge>
          
          <Switch
            checked={triggerStatus.isActive}
            onCheckedChange={handleToggleTrigger}
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{triggerStatus.totalRefinements}</div>
            <div className="text-sm text-muted-foreground">Total Refinements</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{triggerStatus.successRate}%</div>
            <div className="text-sm text-muted-foreground">Success Rate</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{triggerStatus.detectedSites.length}</div>
            <div className="text-sm text-muted-foreground">Supported Sites</div>
          </CardContent>
        </Card>
      </div>

      {/* Active Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Active Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {activePersona ? (
            <div className="space-y-4">
              {/* Current Persona */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: activePersona.color }}
                  >
                    {React.createElement(ICON_MAP[activePersona.icon] || Bot, { className: "w-5 h-5" })}
                  </div>
                  <div>
                    <h4 className="font-medium">{activePersona.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {activePersona.description || "Active persona"}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {/* Open persona selector */}}
                >
                  Change
                </Button>
              </div>

              {/* Template Selection */}
              {activePersona.templates && activePersona.templates.length > 0 && (
                <div className="space-y-3">
                  <h5 className="font-medium">Template Selection</h5>
                  
                  <div className="grid gap-2">
                    {/* Auto template option */}
                    <motion.button
                      onClick={() => handleTemplateChange(null)}
                      className={cn(
                        "p-3 rounded-lg border text-left transition-all",
                        !selectedTemplateId
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50 hover:bg-accent/50"
                      )}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Sparkles className="w-5 h-5 text-primary" />
                          <div>
                            <h6 className="font-medium">Auto-Select Template</h6>
                            <p className="text-sm text-muted-foreground">
                              Automatically choose the best template based on context
                            </p>
                          </div>
                        </div>
                        {!selectedTemplateId && (
                          <Check className="w-4 h-4 text-primary" />
                        )}
                      </div>
                    </motion.button>

                    {/* Available templates */}
                    {activePersona.templates.slice(0, 3).map((template) => (
                      <motion.button
                        key={template.id}
                        onClick={() => handleTemplateChange(template.id)}
                        className={cn(
                          "p-3 rounded-lg border text-left transition-all",
                          selectedTemplateId === template.id
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50 hover:bg-accent/50"
                        )}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h6 className="font-medium">{template.name}</h6>
                              <Badge variant="secondary" className="text-xs">
                                {template.complexity}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {template.description}
                            </p>
                          </div>
                          {selectedTemplateId === template.id && (
                            <Check className="w-4 h-4 text-primary ml-2" />
                          )}
                        </div>
                      </motion.button>
                    ))}

                    {activePersona.templates.length > 3 && (
                      <Button variant="outline" size="sm" className="w-full">
                        View All Templates ({activePersona.templates.length})
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No persona selected</p>
              <Button variant="outline" size="sm" className="mt-2">
                Select Persona
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs for additional info */}
      <Tabs defaultValue="activity" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="sites">Supported Sites</TabsTrigger>
        </TabsList>
        
        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Refinements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((activity) => (
                  <motion.div
                    key={activity.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        activity.success ? "bg-green-500" : "bg-red-500"
                      )} />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{activity.site}</span>
                          <Badge variant="outline" className="text-xs">
                            {activity.persona}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Used: {activity.template}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {formatTimeAgo(activity.timestamp)}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="sites" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Supported Sites</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {triggerStatus.detectedSites.map((site) => (
                  <div
                    key={site}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="font-medium">{site}</span>
                    </div>
                    <Badge variant="secondary">Active</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Quick Actions</h4>
              <p className="text-sm text-muted-foreground">
                Manage your global trigger settings
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Integration component for the main popup
export function PersonasAndTriggerIntegration() {
  const [activeTab, setActiveTab] = useState("trigger");
  
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="trigger">Global Trigger</TabsTrigger>
        <TabsTrigger value="personas">Personas</TabsTrigger>
      </TabsList>
      
      <TabsContent value="trigger">
        <GlobalTriggerControl />
      </TabsContent>
      
      <TabsContent value="personas">
        {/* This would import the PersonasTab component */}
        <div className="text-center text-muted-foreground py-8">
          <p>Personas tab content would go here</p>
        </div>
      </TabsContent>
    </Tabs>
  );
} 