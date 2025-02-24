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

export function SettingsTab() {
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    autoSave: true,
    language: "en",
  });

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">Settings</h3>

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
