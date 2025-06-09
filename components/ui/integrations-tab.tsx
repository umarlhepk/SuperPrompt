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

// Compact Input for extension popup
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
    className={`w-full py-1.5 px-2 text-xs border border-border rounded bg-background focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary/40 ${className}`}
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

  // Compact empty state for extension
  if (platforms.length === 0) {
    return (
      <div className="text-center py-8 px-4">
        <Globe className="w-8 h-8 text-muted-foreground/60 mx-auto mb-3" />
        <h3 className="text-sm font-semibold mb-1">No Integrations</h3>
        <p className="text-xs text-muted-foreground mb-4">
          Add websites to enable SuperPrompt features
        </p>
        <div className="space-y-2">
          <Button 
            size="sm"
            onClick={handleAddCurrentWebsite} 
            disabled={isLoading}
            className="w-full h-7 text-xs"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin mr-1" />
                Adding...
              </>
            ) : (
              <>
                <Globe className="w-3 h-3 mr-1" />
                Add Current Site
              </>
            )}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowAddWebsiteForm(true)}
            className="w-full h-7 text-xs"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add Manually
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact Header */}
      <div className="flex items-center justify-between pb-2 border-b">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Integrations</h3>
          <Badge variant="secondary" className="text-xs h-4 px-1.5">
            {enabledCount}
          </Badge>
        </div>
        {enabledPlatforms.length > 0 && (
          <Button 
            variant={selectionMode ? "destructive" : "outline"} 
            size="sm"
            onClick={toggleSelectionMode}
            className="h-6 px-2 text-xs"
          >
            {selectionMode ? "Cancel" : "Select"}
          </Button>
        )}
      </div>

      {/* Compact Search & Add Bar */}
      <div className="space-y-2">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-muted-foreground" />
          <Input
            className="pl-6 pr-6"
            placeholder="Search..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => setShowDropdown(true)}
          />
          {searchInput && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-4 w-4 p-0"
              onClick={() => {
                setSearchInput("");
                setShowDropdown(false);
              }}
            >
              <X className="h-2 w-2" />
            </Button>
          )}
        </div>

        {/* Compact Add Buttons */}
        <div className="flex gap-1">
          <Button
            onClick={handleAddCurrentWebsite}
            disabled={isLoading}
            size="sm"
            className="flex-1 h-6 text-xs"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin mr-1" />
                Adding...
              </>
            ) : (
              <>
                <Globe className="w-3 h-3 mr-1" />
                Current
              </>
            )}
          </Button>

          <Popover open={showAddWebsiteForm} onOpenChange={setShowAddWebsiteForm}>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  fetchCurrentTab();
                  setShowAddWebsiteForm(true);
                }}
                className="h-6 px-2 text-xs"
              >
                <Plus className="w-3 h-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3" align="end">
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-semibold mb-2">Add Website</h4>
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs text-muted-foreground">Name</label>
                      <Input
                        placeholder="Website name"
                        value={newWebsiteName}
                        onChange={(e) => setNewWebsiteName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">URL</label>
                      <Input
                        placeholder="https://example.com"
                        value={newWebsiteUrl}
                        onChange={(e) => setNewWebsiteUrl(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm"
                    className="flex-1 h-6 text-xs"
                    onClick={handleAddWebsiteManually}
                    disabled={!newWebsiteName.trim() || !newWebsiteUrl.trim()}
                  >
                    Add
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="h-6 px-2 text-xs"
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

      {/* Compact Search Dropdown */}
      <AnimatePresence>
        {showDropdown && searchInput && (
          <motion.div 
            className="absolute z-20 left-0 right-0 bg-background border border-border rounded shadow-lg max-h-32 overflow-y-auto"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
          >
            {filteredPlatforms.length > 0 ? (
              filteredPlatforms.map((platform) => (
                <div 
                  key={platform.id}
                  className="flex items-center justify-between p-2 hover:bg-accent cursor-pointer text-xs"
                  onClick={() => {
                    togglePlatform(platform.id);
                    setShowDropdown(false);
                    setSearchInput("");
                  }}
                >
                  <span className="truncate">{platform.name}</span>
                  <Switch checked={platform.enabled} />
                </div>
              ))
            ) : (
              <div className="p-2 text-xs text-muted-foreground text-center">
                No results
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Selection Actions */}
      {selectionMode && selectedCount > 0 && (
        <div className="flex items-center justify-between p-2 bg-muted/50 rounded text-xs">
          <span>{selectedCount} selected</span>
          <Button 
            variant="destructive" 
            size="sm"
            onClick={removeSelected}
            className="h-5 px-2 text-xs"
          >
            Disable
          </Button>
        </div>
      )}

      {/* Compact Active List */}
      {enabledPlatforms.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground">ACTIVE ({enabledPlatforms.length})</h4>
          <div className="space-y-1">
            {enabledPlatforms.map((platform) => (
              <div 
                key={platform.id} 
                className="flex items-center justify-between p-2 border rounded hover:bg-accent/30 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {selectionMode && (
                    <div 
                      className={`w-3 h-3 rounded border cursor-pointer flex items-center justify-center ${
                        platform.selected 
                          ? "bg-primary border-primary text-primary-foreground" 
                          : "border-muted-foreground"
                      }`}
                      onClick={() => togglePlatformSelection(platform.id)}
                    >
                      {platform.selected && <Check className="w-2 h-2" />}
                    </div>
                  )}
                  
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      <span className="font-medium truncate">{platform.name}</span>
                    </div>
                    {platform.url && (
                      <div className="text-xs text-muted-foreground truncate">
                        {platform.url.replace(/^https?:\/\//, '')}
                      </div>
                    )}
                  </div>
                  
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                
                {!selectionMode && (
                  <Switch 
                    checked={platform.enabled} 
                    onCheckedChange={() => togglePlatform(platform.id)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compact Available List */}
      {disabledPlatforms.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground">AVAILABLE ({disabledPlatforms.length})</h4>
          <div className="space-y-1">
            {disabledPlatforms.map((platform) => (
              <div 
                key={platform.id} 
                className="flex items-center justify-between p-2 border rounded hover:bg-accent/30 text-xs opacity-70"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full opacity-50"></div>
                      <span className="text-muted-foreground truncate">{platform.name}</span>
                    </div>
                    {platform.url && (
                      <div className="text-xs text-muted-foreground/70 truncate">
                        {platform.url.replace(/^https?:\/\//, '')}
                      </div>
                    )}
                  </div>
                  
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground/60 hover:text-primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 text-muted-foreground hover:text-destructive"
                    onClick={() => removePlatform(platform.id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                  <Switch 
                    checked={platform.enabled} 
                    onCheckedChange={() => togglePlatform(platform.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
