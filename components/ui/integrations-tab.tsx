import { ChangeEvent, useState, useMemo } from "react";
import { Button } from "./button";
import { Plus, X, Search, Check, Trash2, Globe, ExternalLink, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "./switch";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { useIntegrationsStore } from "../../lib/store/useIntegrationsStore";
import { useToast } from "./toast-hook";

// Clean Input component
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
    className={`w-full py-2.5 px-4 text-sm border-0 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all duration-200 ${className}`}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    onFocus={onFocus}
  />
);

// Generate consistent color from string
const getColorFromString = (str: string) => {
  const colors = [
    { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600 dark:text-rose-400', dot: 'bg-rose-500' },
    { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
    { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
    { bg: 'bg-sky-100 dark:bg-sky-900/30', text: 'text-sky-600 dark:text-sky-400', dot: 'bg-sky-500' },
    { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', dot: 'bg-blue-500' },
    { bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-600 dark:text-pink-400', dot: 'bg-pink-500' },
    { bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-600 dark:text-cyan-400', dot: 'bg-cyan-500' },
    { bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-600 dark:text-teal-400', dot: 'bg-teal-500' },
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

// Integration Avatar
const IntegrationAvatar = ({ name, enabled }: { name: string; enabled: boolean }) => {
  const color = useMemo(() => getColorFromString(name), [name]);
  const initial = name.charAt(0).toUpperCase();
  
  return (
    <div className={`
      relative w-10 h-10 rounded-xl flex items-center justify-center font-semibold text-sm
      ${enabled ? color.bg : 'bg-slate-100 dark:bg-slate-800'}
      ${enabled ? color.text : 'text-slate-400 dark:text-slate-500'}
      transition-all duration-300
    `}>
      {initial}
      <div className={`
        absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900
        ${enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}
        transition-colors duration-300
      `} />
    </div>
  );
};

export function IntegrationsTab() {
  const { toast } = useToast();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState<{url?: string, title?: string} | null>(null);
  
  const {
    platforms,
    searchInput,
    selectionMode,
    newWebsiteUrl,
    newWebsiteName,
    showAddWebsiteForm,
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
    getEnabledPlatforms,
    getDisabledPlatforms,
    getFilteredPlatforms,
    getSelectedCount,
    getEnabledCount
  } = useIntegrationsStore();
  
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

  // Empty state
  if (platforms.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-16 px-6"
      >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/25">
              <Globe className="w-8 h-8 text-white" />
            </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No Integrations</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-8 max-w-[220px]">
          Connect your favorite AI platforms to enhance your prompts
        </p>
        <div className="w-full space-y-3 max-w-[240px]">
          <Button 
            onClick={handleAddCurrentWebsite} 
            disabled={isLoading}
            className="w-full h-11 text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-lg shadow-blue-500/25 transition-all duration-200"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Globe className="w-4 h-4 mr-2" />
            )}
            Add Current Site
          </Button>
          <Button 
            variant="outline" 
            onClick={() => setShowAddWebsiteForm(true)}
            className="w-full h-11 text-sm font-medium border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Manually
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Globe className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Integrations</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{enabledCount} active</p>
            </div>
          </div>
          
          {enabledPlatforms.length > 0 && (
            <button
              onClick={toggleSelectionMode}
              className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-all duration-200 ${
                selectionMode 
                  ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/20' 
                  : 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20'
              }`}
            >
              {selectionMode ? "Cancel" : "Select"}
            </button>
          )}
        </div>
      </motion.div>

      {/* Search */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="relative"
      >
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          className="pl-11 pr-10"
          placeholder="Search integrations..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onFocus={() => setShowDropdown(true)}
        />
        {searchInput && (
          <button
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            onClick={() => {
              setSearchInput("");
              setShowDropdown(false);
            }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </motion.div>
      
      {/* Add Buttons */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2"
      >
        <Button
          onClick={handleAddCurrentWebsite}
          disabled={isLoading}
          className="flex-1 h-11 text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl shadow-md shadow-blue-500/20 transition-all duration-200"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center mr-2">
              <Globe className="w-3 h-3" />
            </div>
          )}
          Add Current Site
        </Button>

        <Popover open={showAddWebsiteForm} onOpenChange={setShowAddWebsiteForm}>
          <PopoverTrigger asChild>
            <Button
              variant="outline" 
              onClick={() => {
                fetchCurrentTab();
                setShowAddWebsiteForm(true);
              }}
              className="h-11 w-11 p-0 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all duration-200"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-5 rounded-2xl border-slate-200 dark:border-slate-700 shadow-xl" align="end">
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <Plus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Add Website</h4>
                  <p className="text-xs text-slate-500">Connect a new integration</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 block">Name</label>
                  <Input
                    placeholder="e.g. ChatGPT"
                    value={newWebsiteName}
                    onChange={(e) => setNewWebsiteName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 block">URL</label>
                  <Input
                    placeholder="https://example.com"
                    value={newWebsiteUrl}
                    onChange={(e) => setNewWebsiteUrl(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="flex gap-2 pt-2">
                <Button 
                  className="flex-1 h-10 text-sm font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl transition-all duration-200"
                  onClick={handleAddWebsiteManually}
                  disabled={!newWebsiteName.trim() || !newWebsiteUrl.trim()}
                >
                  Add
                </Button>
                <Button 
                  variant="outline" 
                  className="h-10 px-4 text-sm font-medium border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-xl transition-all duration-200"
                  onClick={() => setShowAddWebsiteForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </motion.div>

      {/* Search Dropdown */}
      <AnimatePresence>
        {showDropdown && searchInput && (
          <motion.div 
            className="absolute z-20 left-4 right-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden max-h-48 overflow-y-auto"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            {filteredPlatforms.length > 0 ? (
              filteredPlatforms.map((platform, index) => (
                <motion.div 
                  key={platform.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.03 }}
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-b-0 transition-colors"
                  onClick={() => {
                    togglePlatform(platform.id);
                    setShowDropdown(false);
                    setSearchInput("");
                  }}
                >
                  <div className="flex items-center gap-3">
                    <IntegrationAvatar name={platform.name} enabled={platform.enabled} />
                    <div>
                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{platform.name}</span>
                      <p className="text-xs text-slate-500">{platform.url.replace(/^https?:\/\//, '')}</p>
                    </div>
                  </div>
                  <Switch checked={platform.enabled} />
                </motion.div>
              ))
            ) : (
              <div className="p-6 text-sm text-slate-500 dark:text-slate-400 text-center">
                No integrations found
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selection Bar */}
      <AnimatePresence>
        {selectionMode && selectedCount > 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-50 dark:from-blue-900/20 dark:to-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800/50"
          >
            <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
              {selectedCount} selected
            </span>
            <Button
              onClick={removeSelected}
              className="h-8 px-3 text-xs font-medium bg-rose-500 hover:bg-rose-600 text-white rounded-lg transition-all duration-200"
            >
              Disable
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Integrations */}
      {enabledPlatforms.length > 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2 px-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Active Integrations
            </h4>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
              {enabledPlatforms.length}
            </span>
          </div>
          
          <div className="space-y-2">
            {enabledPlatforms.map((platform, index) => (
              <motion.div 
                key={platform.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group flex items-center justify-between p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-200"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  {selectionMode && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`w-5 h-5 rounded-md border-2 cursor-pointer flex items-center justify-center transition-all duration-200 ${
                        platform.selected 
                          ? "bg-blue-600 border-blue-600" 
                          : "border-slate-300 dark:border-slate-600 hover:border-blue-400"
                      }`}
                      onClick={() => togglePlatformSelection(platform.id)}
                    >
                      {platform.selected && <Check className="w-3 h-3 text-white" />}
                    </motion.div>
                  )}
                  
                  <IntegrationAvatar name={platform.name} enabled={platform.enabled} />
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate">
                        {platform.name}
                      </span>
                    </div>
                    {platform.url && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {platform.url.replace(/^https?:\/\//, '')}
                      </p>
                    )}
                  </div>
                  
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all duration-200"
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
        </motion.div>
      )}

      {/* Disabled Integrations */}
      {disabledPlatforms.length > 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <div className="flex items-center gap-2 px-1">
            <div className="w-2 h-2 rounded-full bg-slate-400" />
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Available
            </h4>
            <span className="text-xs font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
              {disabledPlatforms.length}
            </span>
          </div>
          
          <div className="space-y-2">
            {disabledPlatforms.map((platform, index) => (
              <motion.div 
                key={platform.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                className="group flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-xl hover:bg-white dark:hover:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700 transition-all duration-200"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <IntegrationAvatar name={platform.name} enabled={platform.enabled} />
                  
                  <div className="min-w-0 flex-1">
                    <span className="font-medium text-sm text-slate-500 dark:text-slate-400 truncate block">
                      {platform.name}
                    </span>
                    {platform.url && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                        {platform.url.replace(/^https?:\/\//, '')}
                      </p>
                    )}
                  </div>
                  
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 opacity-0 group-hover:opacity-100 transition-all duration-200"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 opacity-0 group-hover:opacity-100 transition-all duration-200"
                    onClick={() => removePlatform(platform.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Switch 
                    checked={platform.enabled} 
                    onCheckedChange={() => togglePlatform(platform.id)}
                    className="data-[state=checked]:bg-blue-600"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
