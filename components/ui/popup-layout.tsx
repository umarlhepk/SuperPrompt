import { Bell, LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { motion, AnimatePresence } from "framer-motion";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "personas", label: "Personas" },
  { id: "integrations", label: "Integrations" },
  { id: "settings", label: "Settings" },
];

export function PopupLayout() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [notifications, setNotifications] = useState(2); // Example notification count

  return (
    <div className="w-[400px] h-[600px] bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <img
            src="/assets/Icons/icon128.png"
            alt="SuperPrompt"
            className="w-8 h-8"
          />

          <h1 className="text-xl font-semibold group">
            SuperPrompt
            <span className="inline-block group-hover:animate-sparkle">✨</span>
          </h1>
        </div>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {notifications > 0 && (
            <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
              {notifications}
            </span>
          )}
        </Button>
      </header>

      {/* Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <TabsList className="w-full justify-between bg-transparent border-b px-4">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              className="relative data-[state=active]:text-purple-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"
                  initial={false}
                />
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="flex-1"
          >
            <TabsContent value="dashboard" className="m-0 p-4">
              <DashboardTab />
            </TabsContent>
            <TabsContent value="personas" className="m-0 p-4">
              <PersonasTab />
            </TabsContent>
            <TabsContent value="integrations" className="m-0 p-4">
              <IntegrationsTab />
            </TabsContent>
            <TabsContent value="settings" className="m-0 p-4">
              <SettingsTab />
            </TabsContent>
          </motion.div>
        </AnimatePresence>
      </Tabs>

      {/* Footer */}
      <footer className="border-t bg-background p-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img
            src="/assets/Icons/user-square-stroke-rounded.svg"
            alt="User"
            className="w-8 h-8 dark:invert"
          />

          <span className="text-muted-foreground text-sm">user@email.com</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="hover:bg-red-50 dark:hover:bg-red-900/20"
        >
          <LogOut className="w-5 h-5 text-red-600 dark:text-red-400" />
        </Button>
      </footer>
    </div>
  );
}

// Placeholder components for tabs
function DashboardTab() {
  return <div>Dashboard Content</div>;
}

function PersonasTab() {
  return <div>Personas Content</div>;
}

function IntegrationsTab() {
  return <div>Integrations Content</div>;
}

function SettingsTab() {
  return <div>Settings Content</div>;
}
