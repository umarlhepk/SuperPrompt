import { ChangeEvent, useState } from "react";
import { Button } from "./button";
import { Plus, X, Search, Check, Trash2, Globe, ExternalLink, Loader2, AlertCircle, Settings, Power, PowerOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "./switch";
import { Badge } from "./badge";
import { Card, CardContent, CardHeader } from "./card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { useIntegrationsStore } from "../../lib/store/useIntegrationsStore";
import { useToast } from "./toast-hook";

// Professional Input component for extension popup
const Input = ({ 
  className, 
  placeholder, 
  value, 
  onChange, 
  onFocus,
  type = "text"
}: { 
  className?: string; 
  placeholder?: string; 
  value: string; 
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onFocus?: () => void;
  type?: string;
}) => (
  <input
    type={type}
    className={`w-full py-2 px-3 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors ${className}`}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    onFocus={onFocus}
  />
);

export function IntegrationsTab() {
  const { toast } = useToast();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState<{url?: string, title?: string} | null>(null);
  
  // Get all state and actions from our store
  const {
    platforms,
    searchInput,
    selectionMode,
    newWebsiteUrl,
    newWebsiteName,
    showAddWebsiteForm,
    
    // Actions
    togglePlatform,
    togglePlatformSelection,
    removeSelected,
    toggleSelectionMode,
    setSearchInput,
    setNewWebsiteUrl,
    setNewWebsiteName,
    setShowAddWebsiteForm,
    addWebsite,
    removePlatform,
    addCurrentWebsite,
    
    // Helpers
    getEnabledPlatforms,
    getDisabledPlatforms,
    getFilteredPlatforms,
    getSelectedCount,
    getEnabledCount
  } = useIntegrationsStore();
  
  // Get the current tab information
  const fetchCurrentTab = async () => {
    if (!chrome?.runtime?.sendMessage) {
      console.error('Chrome runtime not available');
      return;
    }
    
    try {
      setIsLoading(true);
      const response = await new Promise<any>((resolve) => {
        chrome.runtime.sendMessage({ type: 'GET_CURRENT_TAB_INFO' }, resolve);
      });
      
      if (response.success && response.tab) {
        setCurrentTab(response.tab);
        setNewWebsiteName(response.tab.title || '');
        setNewWebsiteUrl(response.tab.url || '');
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: response.error || "Could not get tab info"
        });
      }
    } catch (error) {
      console.error('Error fetching current tab:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle adding current website
  const handleAddCurrentWebsite = async () => {
    try {
      setIsLoading(true);
      await addCurrentWebsite();
      
      toast({
        title: "Added",
        description: "Website added successfully",
        variant: "success",
      });
    } catch (error) {
      console.error('Error adding current website:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add website"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle manual website addition
  const handleAddWebsiteManually = () => {
    if (!newWebsiteName.trim() || !newWebsiteUrl.trim()) return;
    
    addWebsite(newWebsiteName, newWebsiteUrl);
    
    toast({
      title: "Added",
      description: "Website added successfully",
      variant: "success",
    });
    
    setShowAddWebsiteForm(false);
  };
  
  const filteredPlatforms = getFilteredPlatforms();
  const selectedCount = getSelectedCount();
  const enabledCount = getEnabledCount();
  const enabledPlatforms = getEnabledPlatforms();
  const disabledPlatforms = getDisabledPlatforms();

  // Professional empty state for extension
  if (platforms.length === 0) {
    return (
      <div className="text-center py-12 px-6">
        <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-2xl w-fit mx-auto mb-6">
          <Globe className="w-10 h-10 text-blue-600 dark:text-blue-400 mx-auto" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">No Integrations Yet</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 max-w-[240px] mx-auto leading-relaxed">
          Connect websites to unlock SuperPrompt's powerful AI features across the web
        </p>
        <div className="space-y-3">
          <Button 
            onClick={handleAddCurrentWebsite} 
            disabled={isLoading}
            className="w-full h-10 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Adding Current Site...
              </>
            ) : (
              <>
                <Globe className="w-4 h-4 mr-2" />
                Add Current Site
              </>
            )}
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setShowAddWebsiteForm(true)}
            className="w-full h-10 text-sm font-medium border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Manually
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Professional Header */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 rounded-xl">
              <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Integrations</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{enabledCount} active</p>
            </div>
          </div>
          
          {enabledPlatforms.length > 0 && (
            <Button 
                              variant={selectionMode ? "destructive" : "ghost"}
                size="sm"
                onClick={toggleSelectionMode}
                className="h-7 px-2 text-xs font-medium transition-colors"
            >
              {selectionMode ? "Cancel" : "Select"}
            </Button>
          )}
        </div>
      </div>

      {/* Professional Search & Add Section */}
      <div className="space-y-4">
        {/* Enhanced Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            className="pl-10 pr-10"
            placeholder="Search integrations..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => setShowDropdown(true)}
          />
          {searchInput && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              onClick={() => {
                setSearchInput("");
                setShowDropdown(false);
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>
        
        {/* Professional Add Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleAddCurrentWebsite}
            disabled={isLoading}
            className="flex-1 h-10 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Adding...
              </>
            ) : (
              <>
                <Globe className="w-4 h-4 mr-2" />
                Add Current Site
              </>
        )}
          </Button>

        <Popover open={showAddWebsiteForm} onOpenChange={setShowAddWebsiteForm}>
          <PopoverTrigger asChild>
            <Button
                variant="outline" 
              onClick={() => {
                fetchCurrentTab();
                setShowAddWebsiteForm(true);
              }}
                className="h-10 px-4 text-sm font-medium border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
                <Plus className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
            <PopoverContent className="w-80 p-6" align="end">
            <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">Add Website</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Website Name</label>
                <Input
                        placeholder="Enter website name"
                  value={newWebsiteName}
                  onChange={(e) => setNewWebsiteName(e.target.value)}
                />
              </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Website URL</label>
                <Input
                        placeholder="https://example.com"
                  value={newWebsiteUrl}
                  onChange={(e) => setNewWebsiteUrl(e.target.value)}
                />
              </div>
                  </div>
                </div>
                <div className="flex gap-3">
              <Button 
                    className="flex-1 h-9 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                onClick={handleAddWebsiteManually}
                disabled={!newWebsiteName.trim() || !newWebsiteUrl.trim()}
              >
                    Add Website
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-9 px-4 text-sm font-medium border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    onClick={() => setShowAddWebsiteForm(false)}
                  >
                    Cancel
              </Button>
                </div>
            </div>
          </PopoverContent>
        </Popover>
        </div>
      </div>

      {/* Professional Search Dropdown */}
      <AnimatePresence>
        {showDropdown && searchInput && (
          <motion.div 
            className="absolute z-20 left-0 right-0 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-40 overflow-y-auto"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {filteredPlatforms.length > 0 ? (
              filteredPlatforms.map((platform, index) => (
                <motion.div 
                  key={platform.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-100 dark:border-gray-800 last:border-b-0 transition-colors"
                  onClick={() => {
                    togglePlatform(platform.id);
                    setShowDropdown(false);
                    setSearchInput("");
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${platform.enabled ? 'bg-green-500' : 'bg-gray-300'}`} />
                    <span className="truncate text-xs font-medium text-gray-900 dark:text-gray-100">{platform.name}</span>
                  </div>
                  <Switch checked={platform.enabled} />
                </motion.div>
              ))
            ) : (
              <div className="p-4 text-sm text-gray-500 dark:text-gray-400 text-center">
                No results found
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Professional Selection Actions */}
      {selectionMode && selectedCount > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-800"
        >
          <span className="text-xs font-medium text-blue-900 dark:text-blue-100">
            {selectedCount} integration{selectedCount > 1 ? 's' : ''} selected
          </span>
        <Button
            variant="destructive" 
            onClick={removeSelected}
            className="h-7 px-3 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Disable Selected
        </Button>
      </motion.div>
      )}

      {/* Professional Active List */}
      {enabledPlatforms.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-xs font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
            Active Integrations
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
              {enabledPlatforms.length}
            </span>
          </h4>
          <div className="space-y-2">
            {enabledPlatforms.map((platform, index) => (
              <motion.div 
                key={platform.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {selectionMode && (
                    <div 
                      className={`w-4 h-4 rounded border cursor-pointer flex items-center justify-center transition-all ${
                        platform.selected 
                          ? "bg-blue-600 border-blue-600" 
                          : "border-gray-300 dark:border-gray-600 hover:border-blue-400"
                      }`}
                      onClick={() => togglePlatformSelection(platform.id)}
                    >
                      {platform.selected && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                  )}
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      <span className="font-medium text-gray-900 dark:text-gray-100 text-xs truncate">{platform.name}</span>
                    </div>
                    {platform.url && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 truncate pl-3.5 mt-0.5">
                        {platform.url.replace(/^https?:\/\//, '')}
                      </div>
                    )}
                  </div>
                  
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
                
                  {!selectionMode && (
                    <Switch 
                      checked={platform.enabled} 
                      onCheckedChange={() => togglePlatform(platform.id)}
                      className="data-[state=checked]:bg-blue-600"
                    />
                  )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Professional Available List */}
      {disabledPlatforms.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-xs font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
            Available Integrations
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded-full">
              {disabledPlatforms.length}
            </span>
          </h4>
          <div className="space-y-2">
            {disabledPlatforms.map((platform, index) => (
              <motion.div 
                key={platform.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group opacity-75"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div>
                      <span className="font-medium text-gray-600 dark:text-gray-400 text-xs truncate">{platform.name}</span>
                    </div>
                    {platform.url && (
                      <div className="text-xs text-gray-400 dark:text-gray-500 truncate pl-3.5 mt-0.5">
                        {platform.url.replace(/^https?:\/\//, '')}
                      </div>
                    )}
                  </div>
                  
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                    onClick={() => removePlatform(platform.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Switch 
                    checked={platform.enabled} 
                    onCheckedChange={() => togglePlatform(platform.id)}
                    className="data-[state=checked]:bg-blue-600"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
