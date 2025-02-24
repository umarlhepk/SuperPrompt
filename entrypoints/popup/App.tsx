import { useState } from "react";
import {
  Bell,
  ChevronDown,
  GemIcon,
  LogOut,
  ChevronRight,
  Plus,
  X,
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

const App = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [promptEnabled, setPromptEnabled] = useState(true);
  const [personaEnabled, setPersonaEnabled] = useState(true);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [notifications, setNotifications] = useState(2);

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

  return (
    <div className="w-[400px] min-h-[600px] bg-[var(--bg-100)] relative">
      {/* Header */}
      <motion.div 
        className="flex items-center justify-between px-6 py-4 border-b border-[var(--primary-100)]"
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

          <h1 className="text-2xl font-crimson font-semibold text-[var(--text-100)] group">
            SuperPrompt
            <motion.span 
              className="inline-block ml-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ scale: 1.2, rotate: 10 }}
            >
              ✨
            </motion.span>
          </h1>
        </div>
        <motion.div {...springScale}>
          <Button
            variant="ghost"
            size="icon"
            className="text-[var(--accent-100)] hover:text-[var(--accent-200)] relative"
          >
            <Bell className="w-5 h-5" />
            {notifications > 0 && (
              <motion.span 
                className="absolute -top-1 -right-1 bg-[var(--accent-200)] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {notifications}
              </motion.span>
            )}
          </Button>
        </motion.div>
      </motion.div>

      {/* Navigation */}
      <div className="border-b border-[var(--primary-100)]">
        <nav className="flex px-6">
          {["Dashboard", "Personas", "Integrations", "Settings"].map((tab) => (
            <motion.button
              key={tab}
              className={`py-4 px-4 relative font-crimson ${
                activeTab === tab.toLowerCase()
                  ? "text-[var(--accent-200)] font-medium"
                  : "text-[var(--text-200)] hover:text-[var(--accent-200)]"
              }`}
              onClick={() => setActiveTab(tab.toLowerCase())}
              {...springScale}
            >
              {tab}
              {activeTab === tab.toLowerCase() && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent-200)]"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </motion.button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          {...fadeInUp}
          className="p-6"
        >
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <motion.div 
                className="flex items-center justify-between"
                {...fadeInUp}
              >
                <h2 className="text-2xl font-crimson font-medium text-[var(--text-100)]">
                  Prompt Refinement
                </h2>
                <Switch
                  checked={promptEnabled}
                  onCheckedChange={setPromptEnabled}
                  className="data-[state=checked]:bg-[var(--accent-200)]"
                />
              </motion.div>

              <motion.div {...fadeInUp}>
                <Card className="bg-[var(--bg-200)]">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <motion.div
                        whileHover={{ rotate: 180 }}
                        transition={{ duration: 0.3 }}
                      >
                        <GemIcon className="text-[var(--accent-200)] w-5 h-5" />
                      </motion.div>

                      <h3 className="text-xl font-crimson text-[var(--text-100)]">
                        Credits Usage (04/40)
                      </h3>
                      <span className="ml-auto text-xl font-crimson text-[var(--text-100)]">
                        95.56%
                      </span>
                    </div>
                    <div className="w-full bg-[var(--bg-300)] rounded-full h-2 overflow-hidden">
                      <motion.div
                        className="bg-[var(--accent-200)] h-2 rounded-full transition-all relative"
                        style={{ width: "95.56%" }}
                        initial={{ width: 0 }}
                        animate={{ width: "95.56%" }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-100)] to-[var(--accent-200)] animate-pulse-glow" />
                      </motion.div>
                    </div>
                    <div className="flex items-center gap-4 pt-2">
                      <div className="text-lg font-crimson text-[var(--text-100)]">
                        Free Tier
                      </div>
                      <div className="flex gap-3 ml-auto">
                        <motion.div {...springScale}>
                          <Button className="bg-[var(--accent-200)] hover:bg-[var(--accent-200)]/90 font-crimson">
                            Upgrade Tier
                          </Button>
                        </motion.div>
                        <motion.div {...springScale}>
                          <Button
                            variant="outline"
                            className="border-[var(--accent-200)] text-[var(--accent-200)] hover:bg-[var(--primary-100)] font-crimson"
                          >
                            Buy Credits
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}

          {activeTab === "personas" && (
            <div className="space-y-6">
              <motion.div 
                className="flex items-center justify-between"
                {...fadeInUp}
              >
                <h2 className="text-2xl font-crimson font-medium text-[var(--text-100)]">
                  Auto Persona Detection
                </h2>
                <Switch
                  checked={personaEnabled}
                  onCheckedChange={setPersonaEnabled}
                  className="data-[state=checked]:bg-[var(--accent-200)]"
                />
              </motion.div>

              <motion.div {...fadeInUp}>
                <Card className="bg-[var(--bg-200)]">
                  <CardContent className="p-6 space-y-4">
                    <Select>
                      <SelectTrigger className="w-full bg-[var(--bg-100)]">
                        <SelectValue placeholder="Select saved persona" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dev">Professional Developer</SelectItem>
                        <SelectItem value="designer">UI Designer</SelectItem>
                      </SelectContent>
                    </Select>

                    <Textarea
                      placeholder='Example: "I want you to act as a professional developer with 10 years of experience..."'
                      className="min-h-[100px] bg-[var(--bg-100)]"
                    />

                    <div className="flex justify-end gap-3">
                      <motion.div {...springScale}>
                        <Button
                          variant="outline"
                          className="border-[var(--accent-200)] text-[var(--accent-200)]"
                        >
                          Save
                        </Button>
                      </motion.div>
                      <motion.div {...springScale}>
                        <Button className="bg-[var(--accent-200)]">Add</Button>
                      </motion.div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}

          {activeTab === "integrations" && (
            <div className="space-y-6">
              <motion.h2 
                className="text-2xl font-crimson font-medium text-[var(--text-100)]"
                {...fadeInUp}
              >
                Supported Platforms
              </motion.h2>
              <motion.div {...fadeInUp}>
                <Card className="bg-[var(--bg-200)]">
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      {platforms.map((platform) => (
                        <motion.div
                          key={platform}
                          {...springScale}
                        >
                          <Button
                            variant={selectedPlatforms.includes(platform) ? "default" : "outline"}
                            className={`w-full h-auto py-2 px-3 font-crimson transition-all duration-150 ${
                              selectedPlatforms.includes(platform)
                                ? "bg-[var(--accent-200)] text-white"
                                : "bg-[var(--bg-200)] hover:bg-[var(--primary-100)]"
                            }`}
                            onClick={() => togglePlatform(platform)}
                          >
                            {platform}
                          </Button>
                        </motion.div>
                      ))}
                    </div>
                    {selectedPlatforms.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                      >
                        <Button
                          variant="outline"
                          className="text-[var(--destructive)] hover:text-[var(--destructive)]/90 w-full font-crimson"
                          onClick={() => setSelectedPlatforms([])}
                        >
                          Remove Selected
                        </Button>
                      </motion.div>
                    )}
                    <motion.div {...springScale}>
                      <Button className="w-full bg-[var(--accent-200)] hover:bg-[var(--accent-200)]/90 font-crimson">
                        Add Current website
                      </Button>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}

          {activeTab === "settings" && (
            <motion.div 
              className="space-y-4"
              {...fadeInUp}
            >
              {["View Tutorial", "Report an Issue", "Submit Feature Request"].map(
                (item) => (
                  <motion.div
                    key={item}
                    {...springScale}
                  >
                    <Button
                      variant="ghost"
                      className="w-full justify-between text-[var(--text-100)] hover:text-[var(--accent-200)] h-12 font-crimson"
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

      {/* Footer */}
      <motion.div 
        className="absolute bottom-0 left-0 right-0 border-t border-[var(--primary-100)] p-4 bg-[var(--bg-100)]"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.img
              src="/assets/user-square-stroke-rounded.svg"
              alt="User Avatar"
              className="w-8 h-8 dark:invert"
              whileHover={{ scale: 1.1 }}
            />

            <span className="text-[var(--text-200)] font-crimson">
              john.doe@example.com
            </span>
          </div>
          <motion.div {...springScale}>
            <Button
              variant="ghost"
              size="icon"
              className="text-[var(--primary-200)] hover:text-[var(--accent-200)] hover:bg-[var(--primary-100)]"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default App;
