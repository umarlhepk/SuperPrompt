import { useState } from "react";
import { Switch } from "./switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Button } from "./button";
import { Moon, Sun } from "lucide-react";
import { Card, CardContent, CardHeader } from "./card";

export function SettingsTab() {
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    autoSave: true,
    language: "en",
    promptRefinementEnabled: true,
  });

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  // Enhanced handler to broadcast settings changes
  const handlePromptRefinementToggle = (enabled: boolean) => {
    handleSettingChange("promptRefinementEnabled", enabled);
    
    // Broadcast to all content scripts immediately
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, {
            type: 'SETTINGS_CHANGED',
            setting: 'promptRefinementEnabled',
            value: enabled
          }).catch(() => {
            // Content script might not be loaded, which is fine
          });
        }
      });
    });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">Settings</h3>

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
                checked={settings.promptRefinementEnabled}
                onCheckedChange={handlePromptRefinementToggle}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Theme Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Theme</p>
          <p className="text-sm text-muted-foreground">
            Choose your preferred theme
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => handleSettingChange("darkMode", !settings.darkMode)}
          className="h-10 w-10"
        >
          {settings.darkMode ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Language Selection */}
      <div className="space-y-2">
        <label className="font-medium">Language</label>
        <Select
          value={settings.language}
          onValueChange={(value) => handleSettingChange("language", value)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="es">Español</SelectItem>
            <SelectItem value="fr">Français</SelectItem>
            <SelectItem value="de">Deutsch</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Notification Settings */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Notifications</p>
          <p className="text-sm text-muted-foreground">
            Receive important updates
          </p>
        </div>
        <Switch
          checked={settings.notifications}
          onCheckedChange={(checked) =>
            handleSettingChange("notifications", checked)
          }
          className="data-[state=checked]:bg-purple-600"
        />
      </div>

      {/* Auto-Save Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Auto-Save</p>
          <p className="text-sm text-muted-foreground">
            Automatically save your changes
          </p>
        </div>
        <Switch
          checked={settings.autoSave}
          onCheckedChange={(checked) =>
            handleSettingChange("autoSave", checked)
          }
          className="data-[state=checked]:bg-purple-600"
        />
      </div>

      {/* Version Info */}
      <div className="pt-4 border-t">
        <p className="text-sm text-muted-foreground">Version 1.0.0</p>
      </div>
    </div>
  );
}
