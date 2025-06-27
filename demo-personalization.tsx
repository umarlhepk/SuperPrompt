import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Badge } from "./components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { PersonasTab } from "./components/ui/personas-tab";
import { GlobalTriggerControl } from "./components/ui/global-trigger-control";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  Wand2, 
  ArrowRight, 
  User, 
  Settings, 
  Target,
  CheckCircle,
  Play,
  Zap,
  Brain,
  Heart,
  Code
} from "lucide-react";

/**
 * Personalization Pipeline Demo
 * 
 * This demo showcases the complete personalization pipeline for the SuperPrompt Chrome extension:
 * 1. Persona Management with Questionnaire Wizard
 * 2. Template System with Categories and Complexity
 * 3. Enhanced Global Trigger Control Panel
 * 4. Real-time Integration with AI Services
 */

const PersonalizationDemo = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [demoMode, setDemoMode] = useState<'overview' | 'personas' | 'trigger' | 'integration'>('overview');

  const demoSteps = [
    {
      id: 'persona-creation',
      title: 'Create Custom Persona',
      description: 'Use our questionnaire wizard to create a personalized AI assistant',
      icon: User,
      color: '#3B82F6'
    },
    {
      id: 'template-selection',
      title: 'Choose Templates',
      description: 'Select specific templates for different types of tasks',
      icon: Settings,
      color: '#8B5CF6'
    },
    {
      id: 'global-trigger',
      title: 'Configure Global Trigger',
      description: 'Set up AI-powered input refinement across all supported sites',
      icon: Target,
      color: '#10B981'
    },
    {
      id: 'ai-integration',
      title: 'AI Integration',
      description: 'Experience personalized AI responses in real-time',
      icon: Sparkles,
      color: '#F59E0B'
    }
  ];

  const features = [
    {
      title: "Questionnaire Wizard",
      description: "6-step intelligent questionnaire that learns your work style, preferences, and goals",
      icon: Wand2,
      benefits: [
        "Personalized AI personas based on your role",
        "Custom communication style matching",
        "Goal-oriented template generation",
        "Expertise-area focused assistance"
      ]
    },
    {
      title: "Template System",
      description: "Rich template library with categories, complexity levels, and smart auto-selection",
      icon: Code,
      benefits: [
        "Writing, coding, analysis, creative templates",
        "Simple to expert complexity levels",
        "Context-aware auto-template selection",
        "Custom template creation and management"
      ]
    },
    {
      title: "Global Trigger Control",
      description: "Advanced control panel for managing AI refinement across all supported websites",
      icon: Zap,
      benefits: [
        "Real-time activity monitoring",
        "Site-specific configuration",
        "Success rate tracking",
        "Quick template switching"
      ]
    },
    {
      title: "Smart Integration",
      description: "Seamless integration with existing workflows and popular AI platforms",
      icon: Brain,
      benefits: [
        "ChatGPT, Claude, Bard support",
        "Advanced text detection",
        "Framework-agnostic design",
        "Portkey.ai LLM integration"
      ]
    }
  ];

  const userFlow = [
    "User installs SuperPrompt extension",
    "Clicks 'Create New Persona' in personas tab",
    "Completes 6-step questionnaire wizard",
    "AI generates custom persona with templates",
    "User selects preferred templates in Global Trigger",
    "Extension detects text inputs on supported sites",
    "AI refines user input using selected persona/template",
    "Refined text replaces original input automatically"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              SuperPrompt Personalization Pipeline
            </h1>
          </motion.div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            AI-powered input refinement with personalized personas, intelligent templates, and seamless integration across all supported platforms.
          </p>
        </div>

        {/* Demo Navigation */}
        <Card>
          <CardContent className="p-6">
            <Tabs value={demoMode} onValueChange={(value) => setDemoMode(value as any)}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="personas">Personas</TabsTrigger>
                <TabsTrigger value="trigger">Global Trigger</TabsTrigger>
                <TabsTrigger value="integration">Integration</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-8 mt-8">
                {/* Features Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                  {features.map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="h-full">
                        <CardHeader>
                          <CardTitle className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <feature.icon className="w-5 h-5 text-primary" />
                            </div>
                            {feature.title}
                          </CardTitle>
                          <p className="text-muted-foreground">{feature.description}</p>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {feature.benefits.map((benefit) => (
                            <div key={benefit} className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm">{benefit}</span>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* User Flow */}
                <Card>
                  <CardHeader>
                    <CardTitle>Complete User Flow</CardTitle>
                    <p className="text-muted-foreground">
                      End-to-end experience from installation to AI-powered refinement
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {userFlow.map((step, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center gap-4"
                        >
                          <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm">{step}</p>
                          </div>
                          {index < userFlow.length - 1 && (
                            <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Demo Steps */}
                <Card>
                  <CardHeader>
                    <CardTitle>Interactive Demo Steps</CardTitle>
                    <p className="text-muted-foreground">
                      Explore each component of the personalization pipeline
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {demoSteps.map((step, index) => (
                        <motion.button
                          key={step.id}
                          onClick={() => setCurrentStep(index)}
                          className={`p-4 rounded-lg border-2 text-left transition-all ${
                            currentStep === index
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                              style={{ backgroundColor: step.color }}
                            >
                              <step.icon className="w-4 h-4" />
                            </div>
                            <h3 className="font-medium">{step.title}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {step.description}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="personas" className="mt-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Personas Management Demo</CardTitle>
                    <p className="text-muted-foreground">
                      Experience the complete personas system with questionnaire wizard
                    </p>
                  </CardHeader>
                  <CardContent>
                    <PersonasTab />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="trigger" className="mt-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Global Trigger Control Demo</CardTitle>
                    <p className="text-muted-foreground">
                      Manage AI-powered input refinement across all supported sites
                    </p>
                  </CardHeader>
                  <CardContent>
                    <GlobalTriggerControl />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="integration" className="mt-8">
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Technical Integration</CardTitle>
                      <p className="text-muted-foreground">
                        Architecture and integration details
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="text-center">
                          <div className="w-16 h-16 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-3">
                            <User className="w-8 h-8 text-blue-600" />
                          </div>
                          <h3 className="font-semibold">Persona Store</h3>
                          <p className="text-sm text-muted-foreground">
                            Zustand store with Chrome storage persistence
                          </p>
                        </div>
                        <div className="text-center">
                          <div className="w-16 h-16 rounded-xl bg-purple-100 flex items-center justify-center mx-auto mb-3">
                            <Zap className="w-8 h-8 text-purple-600" />
                          </div>
                          <h3 className="font-semibold">Global Trigger</h3>
                          <p className="text-sm text-muted-foreground">
                            Advanced text detection and refinement service
                          </p>
                        </div>
                        <div className="text-center">
                          <div className="w-16 h-16 rounded-xl bg-green-100 flex items-center justify-center mx-auto mb-3">
                            <Brain className="w-8 h-8 text-green-600" />
                          </div>
                          <h3 className="font-semibold">AI Integration</h3>
                          <p className="text-sm text-muted-foreground">
                            Portkey.ai LLM service with template system
                          </p>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                        <h4 className="font-semibold">Key Technical Features:</h4>
                        <div className="grid md:grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            TypeScript with full type safety
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Chrome Extension Manifest V3
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            React with Framer Motion animations
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Tailwind CSS with shadcn/ui components
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Zustand state management with persistence
                          </div>
                          <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Advanced content script detection
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Supported Platforms</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-4">
                        {[
                          { name: 'ChatGPT', url: 'chatgpt.com', status: 'Active' },
                          { name: 'Claude', url: 'claude.ai', status: 'Active' },
                          { name: 'Google Bard', url: 'bard.google.com', status: 'Active' },
                          { name: 'Notion', url: 'notion.so', status: 'Coming Soon' },
                          { name: 'Linear', url: 'linear.app', status: 'Coming Soon' },
                          { name: 'Slack', url: 'slack.com', status: 'Coming Soon' }
                        ].map((platform) => (
                          <div key={platform.name} className="p-3 rounded-lg border">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium">{platform.name}</h4>
                                <p className="text-sm text-muted-foreground">{platform.url}</p>
                              </div>
                              <Badge 
                                variant={platform.status === 'Active' ? 'default' : 'secondary'}
                              >
                                {platform.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardContent className="p-8 text-center space-y-4">
            <h2 className="text-2xl font-bold">Ready to Experience Personalized AI?</h2>
            <p className="text-blue-100 max-w-2xl mx-auto">
              Install SuperPrompt and create your first custom persona in minutes. 
              Transform how you interact with AI across all your favorite platforms.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Button variant="secondary" size="lg">
                <Play className="w-5 h-5 mr-2" />
                Try Interactive Demo
              </Button>
              <Button variant="outline" size="lg" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                View Documentation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PersonalizationDemo; 