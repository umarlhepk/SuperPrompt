import { useState, useMemo, lazy, Suspense } from "react";
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Crown,
  LogOut,
  ChevronRight,
  Plus,
  X,
  Home,
  User,
  Settings,
  Layers,
  ArrowUpCircle,
  ArrowDownCircle,
  CircleDollarSign,
  Clock9,
  Twitter,
  Linkedin,
  PlayCircle,
  AlertCircle,
  PlusCircle,
  Globe,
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
import { ShineBorder } from "../../components/ui/shine-border";

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3 },
};

const springScale = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring", stiffness: 400, damping: 17 },
};

// Tab definitions
const TABS = [
  { id: "dashboard", title: "Dashboard", icon: Home },
  { id: "personas", title: "Personas", icon: User },
  { id: "integrations", title: "Integrations", icon: Layers },
  { id: "settings", title: "Settings", icon: Settings },
];

// Component for the header
const Header = () => (
  <motion.div 
    className="flex items-center justify-between px-6 py-3 border-b border-border bg-gradient-to-r from-background to-primary/5"
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div className="flex items-center gap-2">
      <motion.div
        className="relative"
        whileHover={{ scale: 1.05, rotate: 5 }}
        transition={{ type: "spring", stiffness: 400 }}
      >
        <img
          src="/icon.png"
          alt="SuperPrompt Logo"
          className="w-8 h-8"
        />
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
      </motion.div>

      <h1 className="text-lg font-inter font-semibold text-foreground bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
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
);

// User Profile Card Component
const UserProfileCard = () => (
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
              <ShineBorder 
                borderRadius="0.5rem"
                color="rgba(59, 130, 246, 0.5)"
                animate={true}
                className="overflow-hidden"
              >
                <Badge className="gap-1 bg-primary/10 text-primary border-0 font-semibold">
                  <Crown className="-ms-0.5 opacity-80" size={12} strokeWidth={2.5} aria-hidden="true" />
                  PRO
                </Badge>
              </ShineBorder>
            </div>
            <p className="text-muted-foreground text-xs">john.smith@example.com</p>
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Usage Card Component
interface UsageCardProps {
  showUsageDetails: boolean;
  setShowUsageDetails: (show: boolean) => void;
}

const UsageCard = ({ showUsageDetails, setShowUsageDetails }: UsageCardProps) => (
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
            <Button variant="ghost" size="sm" className="text-xs h-8 px-2 text-primary hover:text-primary/90 hover:bg-primary/10">
              Manage plan
              <ChevronRight className="ml-1 h-3 w-3" />
            </Button>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full" 
            style={{ width: '80%' }}
          ></div>
        </div>
        
        {/* Circular Progress Bars */}
        <AnimatePresence>
          {showUsageDetails && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4 my-4 overflow-hidden"
            >
              <UsageCircle 
                title="Credits" 
                current={100} 
                total={500} 
                color="#11A26C" 
                percentage={50}
              />
              <UsageCircle 
                title="Additional Credits" 
                current={4} 
                total={40} 
                color="#D39A3F" 
                percentage={10}
              />
              <UsageCircle 
                title="Total Credits" 
                current={104} 
                total={540} 
                color="#9B82DB" 
                percentage={82}
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Buttons */}
        <div className="flex flex-col gap-2 mt-3">
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-8 px-2 flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
            >
              <CircleDollarSign className="mr-1.5 h-3.5 w-3.5" />
              Buy Credits
            </Button>
            <UsageHistoryPopover />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Usage Circle Component
interface UsageCircleProps {
  title: string;
  current: number;
  total: number;
  color: string;
  percentage: number;
}

const UsageCircle = ({ title, current, total, color, percentage }: UsageCircleProps) => (
  <div className="flex items-center gap-3">
    <div className="relative w-8 h-8">
      <svg className="w-full h-full" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" fill="none" className="stroke-muted" strokeWidth="3" />
        <circle 
          cx="18" 
          cy="18" 
          r="15" 
          fill="none" 
          style={{ stroke: color }}
          strokeWidth="3" 
          strokeDasharray="94.2" 
          strokeDashoffset={94.2 - (94.2 * percentage / 100)} 
          strokeLinecap="round" 
          transform="rotate(-90 18 18)" 
        />
      </svg>
    </div>
    <div className="flex flex-col">
      <span className="text-xs font-medium mb-1">{title}</span>
      <div>
        <span className="text-sm font-medium">{current.toString().padStart(2, '0')}</span>
        <span className="text-xs text-muted-foreground"> out of {total}</span>
      </div>
    </div>
  </div>
);

// Usage History Popover Component
const UsageHistoryPopover = () => (
  <Popover>
    <PopoverTrigger asChild>
      <Button 
        variant="ghost" 
        size="sm" 
        className="text-xs h-8 px-2 flex items-center justify-center"
      >
        <Clock9 className="mr-1.5 h-3.5 w-3.5" />
        Usage History
      </Button>
    </PopoverTrigger>
    <PopoverContent className="w-80 p-4" align="end">
      <h4 className="text-xs font-medium mb-3 text-muted-foreground uppercase">Recent Activity</h4>
      
      {/* API Request Activity */}
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-muted">
            <ArrowDownCircle className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">API Request</p>
            <p className="text-xs text-muted-foreground">Today, 2:30 PM</p>
          </div>
        </div>
        <span className="text-sm font-medium text-primary">-4</span>
      </div>
      
      {/* Credit Purchase Activity */}
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-muted">
            <ArrowUpCircle className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Credit Purchase</p>
            <p className="text-xs text-muted-foreground">Yesterday, 5:45 PM</p>
          </div>
        </div>
        <span className="text-sm font-medium text-primary">+100</span>
      </div>
    </PopoverContent>
  </Popover>
);

// Dashboard Tab Content
interface DashboardTabProps {
  showUsageDetails: boolean;
  setShowUsageDetails: (show: boolean) => void;
}

const DashboardTab = ({ showUsageDetails, setShowUsageDetails }: DashboardTabProps) => (
  <div className="space-y-4">
    <UserProfileCard />
    <UsageCard 
      showUsageDetails={showUsageDetails} 
      setShowUsageDetails={setShowUsageDetails} 
    />
  </div>
);

// Settings Tab Content
const SettingsTab = () => {
  const [promptEnabled, setPromptEnabled] = useState(true);
  const [personaEnabled, setPersonaEnabled] = useState(true);
  
  return (
    <motion.div 
      className="space-y-4"
      {...fadeInUp}
    >
      {/* AI Features Section */}
      <Card>
        <CardHeader className="px-4 py-3 bg-primary/10 border-b border-primary/20">
          <h3 className="font-medium text-primary text-sm">AI Features</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {/* Prompt Refinement Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium">Prompt Refinement</h4>
                <p className="text-xs text-muted-foreground mt-1">Enable selecting text on the integrated website for prompt-enhanced functionality</p>
              </div>
              <Switch
                checked={promptEnabled}
                onCheckedChange={setPromptEnabled}
              />
            </div>
            
            {/* Auto Persona Detection Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium">Auto Persona Detection</h4>
                <p className="text-xs text-muted-foreground mt-1">Automatically detect the best persona based on context</p>
              </div>
              <Switch
                checked={personaEnabled}
                onCheckedChange={setPersonaEnabled}
              />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Connect With Us Section */}
      <Card>
        <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
          <h3 className="font-medium text-foreground text-sm">Connect With Us</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            <a href="#" className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <Twitter size={18} className="text-blue-400 mr-3" />
                <span className="text-sm font-medium">Follow us on X</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </a>
            
            <a href="#" className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <Linkedin size={18} className="text-blue-600 mr-3" />
                <span className="text-sm font-medium">Connect on LinkedIn</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </a>
          </div>
        </CardContent>
      </Card>
      
      {/* Help & Support Section */}
      <Card>
        <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
          <h3 className="font-medium text-foreground text-sm">Help & Support</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <PlayCircle size={18} className="text-blue-500 mr-3" />
                <span className="text-sm font-medium">View Tutorial</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
            
            <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <AlertCircle size={18} className="text-red-500 mr-3" />
                <span className="text-sm font-medium">Report an Issue</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
            
            <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <PlusCircle size={18} className="text-green-500 mr-3" />
                <span className="text-sm font-medium">Submit Feature Request</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Main App Component
const App = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showUsageDetails, setShowUsageDetails] = useState(true);

  const handleTabChange = (index: number | null) => {
    if (index !== null) {
      setActiveTab(TABS[index].id);
    }
  };

  // Memoize tab index to prevent unnecessary re-renders
  const activeTabIndex = useMemo(() => {
    return TABS.findIndex(tab => tab.id === activeTab);
  }, [activeTab]);

  return (
    <div className="w-[400px] min-h-[600px] bg-background text-foreground relative font-inter">
      <Header />

      {/* Navigation */}
      <div className="flex justify-center px-6 py-3">
        <ExpandableTabs 
          tabs={TABS} 
          onChange={handleTabChange}
          defaultSelected={activeTabIndex}
        />
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          {...fadeInUp}
          className="p-4 pt-1"
        >
          {activeTab === "dashboard" && (
            <DashboardTab 
              showUsageDetails={showUsageDetails} 
              setShowUsageDetails={setShowUsageDetails} 
            />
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

          {activeTab === "settings" && <SettingsTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default App;
