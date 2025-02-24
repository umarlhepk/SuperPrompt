import { useState } from "react";
import { Button } from "./button";
import { Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const defaultPlatforms = [
  { id: "1", name: "ChatGPT" },
  { id: "2", name: "Claude" },
  { id: "3", name: "Bard" },
];

export function IntegrationsTab() {
  const [platforms, setPlatforms] = useState(defaultPlatforms);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  const handleRemove = (id: string) => {
    setPlatforms(platforms.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">Enhanced Integrations</h3>

      {/* Platform Grid */}
      <div className="grid grid-cols-3 gap-4">
        <AnimatePresence>
          {platforms.map((platform) => (
            <motion.div
              key={platform.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="relative"
            >
              <Button
                variant="outline"
                className={`w-full h-24 flex flex-col items-center justify-center gap-2 transition-all duration-150 hover:scale-102 ${
                  selectedPlatform === platform.id
                    ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                    : ""
                }`}
                onClick={() => setSelectedPlatform(platform.id)}
              >
                <span className="text-sm font-medium">{platform.name}</span>
              </Button>

              {selectedPlatform === platform.id && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(platform.id);
                  }}
                >
                  <X className="w-3 h-3" />
                </motion.button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add Website Button */}
      <Button
        variant="outline"
        className="w-full mt-4 border-dashed border-2 hover:border-purple-500 hover:text-purple-500 flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        <span>Add Website</span>
      </Button>
    </div>
  );
}
