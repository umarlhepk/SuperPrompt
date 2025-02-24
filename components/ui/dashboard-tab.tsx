import { useState } from "react";
import { Button } from "./button";
import { Switch } from "./switch";
import { motion } from "framer-motion";

export function DashboardTab() {
  const [isPromptRefinementEnabled, setIsPromptRefinementEnabled] =
    useState(false);
  const creditsUsed = 95.56;

  return (
    <div className="space-y-6">
      {/* Prompt Refinement Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Prompt Refinement</h3>
          <p className="text-sm text-muted-foreground">
            Enable AI-powered prompt enhancement
          </p>
        </div>
        <Switch
          checked={isPromptRefinementEnabled}
          onCheckedChange={setIsPromptRefinementEnabled}
          className="data-[state=checked]:bg-purple-600"
        />
      </div>

      {/* Credits Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Credits Used</span>
          <span className="text-purple-600 font-medium">{creditsUsed}%</span>
        </div>
        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-purple-500 rounded-full relative"
            style={{ width: `${creditsUsed}%` }}
            initial={{ width: 0 }}
            animate={{ width: `${creditsUsed}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-purple-600 animate-pulse" />
          </motion.div>
        </div>
        <p className="text-xs text-muted-foreground">38/40 Credits Used</p>
      </div>

      {/* CTA Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            Free Tier
          </Button>
          <Button
            variant="default"
            className="w-full bg-purple-600 hover:bg-purple-700 transition-transform hover:scale-105"
          >
            Upgrade Tier
          </Button>
        </div>
        <Button
          variant="outline"
          className="h-full border-purple-600 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20"
        >
          Buy Credits
        </Button>
      </div>
    </div>
  );
}
