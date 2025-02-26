import { useState } from "react";
import {
  Bell,
  ChevronDown,
  ChevronUp,
  GemIcon,
  LogOut,
  ChevronRight,
  Plus,
  X,
  Home,
  User,
  Settings,
  Layers,
  Star,
  ArrowUpCircle,
  ArrowDownCircle,
  CircleDollarSign,
  Clock9,
  Crown
} from "lucide-react";
import { Switch } from "../../components/ui/switch";
import { Button } from "../../components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { Card, CardHeader, CardContent } from "../../components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import "../../globals.css";
import { NotificationPopover } from "../../components/ui/notification";
import { ExpandableTabs } from "../../components/ui/expandable-tabs";
import { ThemeToggleNew } from "../../components/ui/theme-toggle-new";
import { Badge } from "../../components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/popover";
import { PersonasTab } from "../../components/ui/personas-tab";
import { IntegrationsTab } from "../../components/ui/integrations-tab";

const App = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [promptEnabled, setPromptEnabled] = useState(true);
  const [personaEnabled, setPersonaEnabled] = useState(true);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [showUsageDetails, setShowUsageDetails] = useState(true);
  const [showUsageHistory, setShowUsageHistory] = useState(false);

  const tabs = [
    { title: "Dashboard", icon: Home },
    { title: "Personas", icon: User },
    { title: "Integrations", icon: Layers },
    { title: "Settings", icon: Settings },
  ];

  const platforms = [
    "Deepseek",
    "Kimi Moonshot",
    "Claude",
    "Chatgpt",
    "Google Gemini",
    "Mistral AI",
    "Replit",
    "Vercel V0",
  ] as const;

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms((prev: string[]) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform],
    );
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.2 },
  };

  const springScale = {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { type: "spring", stiffness: 400, damping: 17 },
  };

  const handleTabChange = (index: number | null) => {
    if (index !== null) {
      const tabTitle = tabs[index].title.toLowerCase();
      setActiveTab(tabTitle);
    }
  };

  return (
    <div className="w-[400px] min-h-[600px] bg-background text-foreground relative font-inter">
      {/* Header */}
      <motion.div 
        className="flex items-center justify-between px-6 py-4 border-b border-border"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center gap-3">
          <motion.img
            src="/icon.png"
            alt="SuperPrompt Logo"
            className="w-10 h-10"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400 }}
          />

          <h1 className="text-base font-inter font-semibold text-foreground">
            SuperPrompt
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <motion.div {...springScale}>
            <NotificationPopover />
          </motion.div>
          <motion.div {...springScale}>
            <ThemeToggleNew />
          </motion.div>
        </div>
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-center px-6 py-3">
        <ExpandableTabs 
          tabs={tabs} 
          onChange={handleTabChange}
          defaultSelected={tabs.findIndex(tab => tab.title.toLowerCase() === activeTab)}
        />
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          {...fadeInUp}
          className="p-4"
        >
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* User Profile Card */}
              <motion.div {...fadeInUp}>
                <Card className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full text-primary font-semibold text-lg">
                        JS
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-semibold">John Smith</h3>
                          <Badge className="gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 px-2.5 py-1 h-5 font-medium">
                            <Crown className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                            PRO
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-xs">john.smith@example.com</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Usage Card */}
              <motion.div {...fadeInUp}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium">Plan Usage</h3>
                        <div className="bg-muted rounded-full px-2 py-0.5 text-xs font-medium flex items-center">
                          80%
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-xs h-6 w-6 p-0 ml-1"
                            onClick={() => setShowUsageDetails(!showUsageDetails)}
                          >
                            {showUsageDetails ? (
                              <ChevronUp className="h-3 w-3" />
                            ) : (
                              <ChevronDown className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <Button variant="outline" size="sm" className="text-xs h-8 px-3 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                          Manage plan
                          <ChevronRight className="ml-1 h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mt-3 mb-4">
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full" 
                          style={{ width: '80%' }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Circular Progress Bars */}
                    <AnimatePresence>
                      {showUsageDetails && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="flex flex-col gap-4 mb-4 overflow-hidden"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative w-8 h-8">
                              <svg className="w-full h-full" viewBox="0 0 36 36">
                                <circle cx="18" cy="18" r="15" fill="none" className="stroke-muted" strokeWidth="3" />
                                <circle 
                                  cx="18" 
                                  cy="18" 
                                  r="15" 
                                  fill="none" 
                                  className="stroke-[#11A26C]" 
                                  strokeWidth="3" 
                                  strokeDasharray="94.2" 
                                  strokeDashoffset="47.1" 
                                  strokeLinecap="round" 
                                  transform="rotate(-90 18 18)" 
                                />
                              </svg>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-medium mb-1">Credits</span>
                              <div>
                                <span className="text-sm font-medium">100</span>
                                <span className="text-xs text-muted-foreground"> out of 500</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="relative w-8 h-8">
                              <svg className="w-full h-full" viewBox="0 0 36 36">
                                <circle cx="18" cy="18" r="15" fill="none" className="stroke-muted" strokeWidth="3" />
                                <circle 
                                  cx="18" 
                                  cy="18" 
                                  r="15" 
                                  fill="none" 
                                  className="stroke-[#D39A3F]" 
                                  strokeWidth="3" 
                                  strokeDasharray="94.2" 
                                  strokeDashoffset="84.78" 
                                  strokeLinecap="round" 
                                  transform="rotate(-90 18 18)" 
                                />
                              </svg>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-medium mb-1">Additional Credits</span>
                              <div>
                                <span className="text-sm font-medium">04</span>
                                <span className="text-xs text-muted-foreground"> out of 40</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="relative w-8 h-8">
                              <svg className="w-full h-full" viewBox="0 0 36 36">
                                <circle cx="18" cy="18" r="15" fill="none" className="stroke-muted" strokeWidth="3" />
                                <circle 
                                  cx="18" 
                                  cy="18" 
                                  r="15" 
                                  fill="none" 
                                  className="stroke-[#9B82DB]" 
                                  strokeWidth="3" 
                                  strokeDasharray="94.2" 
                                  strokeDashoffset="16.956" 
                                  strokeLinecap="round" 
                                  transform="rotate(-90 18 18)" 
                                />
                              </svg>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-medium mb-1">Total Credits</span>
                              <div>
                                <span className="text-sm font-medium">104</span>
                                <span className="text-xs text-muted-foreground"> out of 540</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Buttons */}
                    <div className="flex flex-col gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-xs h-8 px-2 flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
                      >
                        <CircleDollarSign className="mr-1.5 h-3.5 w-3.5" />
                        Buy Credits
                      </Button>
                      
                      <div className="relative">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs h-8 px-2 flex items-center justify-center w-full"
                          onClick={() => setShowUsageHistory(!showUsageHistory)}
                        >
                          <Clock9 className="mr-1.5 h-3.5 w-3.5" />
                          Usage History
                          {showUsageHistory ? (
                            <ChevronUp className="ml-1.5 h-3 w-3" />
                          ) : (
                            <ChevronDown className="ml-1.5 h-3 w-3" />
                          )}
                        </Button>
                        
                        <AnimatePresence>
                          {showUsageHistory && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="mt-2 p-3 bg-muted/30 rounded-lg overflow-hidden space-y-2"
                            >
                              <h4 className="text-sm font-medium mb-3">Recent Activity</h4>
                              
                              {/* API Request Activity */}
                              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg mb-2">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-full bg-muted">
                                    <ArrowDownCircle className="w-4 h-4 text-red-500" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">API Request</p>
                                    <p className="text-xs text-muted-foreground">Today, 2:30 PM</p>
                                  </div>
                                </div>
                                <span className="text-sm font-medium text-red-500">-4</span>
                              </div>
                              
                              {/* Credit Purchase Activity */}
                              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 rounded-full bg-muted">
                                    <ArrowUpCircle className="w-4 h-4 text-green-500" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">Credit Purchase</p>
                                    <p className="text-xs text-muted-foreground">Yesterday, 5:45 PM</p>
                                  </div>
                                </div>
                                <span className="text-sm font-medium text-green-500">+100</span>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}

          {activeTab === "personas" && (
            <div className="space-y-6">
              <motion.div {...fadeInUp}>
                <PersonasTab />
              </motion.div>
            </div>
          )}

          {activeTab === "integrations" && (
            <div className="space-y-6">
              <motion.div {...fadeInUp}>
                <IntegrationsTab />
              </motion.div>
            </div>
          )}

          {activeTab === "settings" && (
            <motion.div 
              className="space-y-4"
              {...fadeInUp}
            >
              {/* Prompt Refinement Toggle */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-inter font-medium text-foreground">
                      Prompt Refinement
                    </h2>
                    <Switch
                      checked={promptEnabled}
                      onCheckedChange={setPromptEnabled}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Auto Persona Detection Toggle */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-inter font-medium text-foreground">
                      Auto Persona Detection
                    </h2>
                    <Switch
                      checked={personaEnabled}
                      onCheckedChange={setPersonaEnabled}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Other Settings */}
              {["View Tutorial", "Report an Issue", "Submit Feature Request"].map(
                (item) => (
                  <motion.div
                    key={item}
                    {...springScale}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-between text-foreground hover:text-primary h-12 font-inter"
                    >
                      {item}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </motion.div>
                ),
              )}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default App;
