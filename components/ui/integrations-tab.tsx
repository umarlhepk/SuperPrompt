import { ChangeEvent, useState } from "react";
import { Button } from "./button";
import { Plus, X, Search, ChevronRight, Check, Trash2, Globe, ExternalLink, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Switch } from "./switch";
import { Badge } from "./badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { useIntegrationsStore } from "../../lib/store/useIntegrationsStore";
import { useToast } from "./toast-hook";

// Simple Input component since we don't have the actual one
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
    className={`w-full py-2 px-2 focus:outline-none bg-transparent ${className}`}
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
  
  // Get the current tab information when the Add Current Website button is clicked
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
        // Pre-fill the form with the tab info
        setNewWebsiteName(response.tab.title || '');
        setNewWebsiteUrl(response.tab.url || '');
      } else {
        toast({
          variant: "destructive",
          title: "Error fetching tab info",
          description: response.error || "Could not get current tab information"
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
        title: "Website Added",
        description: "Current website has been added to your integrations",
        variant: "success",
      });
    } catch (error) {
      console.error('Error adding current website:', error);
      toast({
        variant: "destructive",
        title: "Error Adding Website",
        description: "Failed to add the current website"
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
      title: "Website Added",
      description: "New website has been added to your integrations",
      variant: "success",
    });
    
    setShowAddWebsiteForm(false);
  };
  
  const filteredPlatforms = getFilteredPlatforms();
  const selectedCount = getSelectedCount();
  const enabledCount = getEnabledCount();
  const enabledPlatforms = getEnabledPlatforms();
  const disabledPlatforms = getDisabledPlatforms();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Supported Platforms</h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-primary/10 text-primary border-0">
            {enabledCount} enabled
          </Badge>
          {platforms.length > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-7 px-2 text-xs"
              onClick={toggleSelectionMode}
            >
              {selectionMode ? "Cancel" : "Select"}
            </Button>
          )}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-4">
        <div className="flex items-center border border-input rounded-md overflow-hidden">
          <div className="pl-3 pr-2 text-muted-foreground">
            <Search className="w-4 h-4" />
          </div>
          <Input
            type="text"
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder="Search platforms..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onFocus={() => setShowDropdown(true)}
          />
          {searchInput && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 mr-1"
              onClick={() => {
                setSearchInput("");
                setShowDropdown(false);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        {showDropdown && searchInput && (
          <div className="absolute z-10 w-full mt-1 bg-background border border-border rounded-md shadow-lg max-h-[200px] overflow-y-auto">
            {filteredPlatforms.length > 0 ? (
              filteredPlatforms.map((platform) => (
                <div 
                  key={platform.id}
                  className="px-4 py-2 hover:bg-accent cursor-pointer flex items-center justify-between"
                  onClick={() => togglePlatform(platform.id)}
                >
                  <span className="text-sm">{platform.name}</span>
                  <Switch checked={platform.enabled} />
                </div>
              ))
            ) : (
              <div className="px-4 py-2 text-muted-foreground text-sm">No platforms found</div>
            )}
          </div>
        )}
      </div>

      {/* Add Website Button or Current Website */}
      <div className="flex items-center gap-2 mb-4">
        <Popover open={showAddWebsiteForm} onOpenChange={setShowAddWebsiteForm}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-xs flex items-center gap-1.5 rounded-full bg-background border shadow-sm hover:bg-accent/50"
              onClick={() => {
                fetchCurrentTab();
                setShowAddWebsiteForm(true);
              }}
            >
              <Plus className="w-3.5 h-3.5 text-primary" />
              <span>Manual</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-4 shadow-md rounded-lg">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">Add Website</h3>
                <Button 
                  variant="ghost" 
                  className="h-6 w-6 p-0 rounded-full hover:bg-muted"
                  onClick={() => setShowAddWebsiteForm(false)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-muted-foreground">Website Name</label>
                <Input
                  type="text"
                  className="h-8 text-sm border rounded-md focus:ring-1 focus:ring-primary/20"
                  placeholder="e.g., My Website"
                  value={newWebsiteName}
                  onChange={(e) => setNewWebsiteName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-muted-foreground">Website URL</label>
                <Input
                  type="text"
                  className="h-8 text-sm border rounded-md focus:ring-1 focus:ring-primary/20"
                  placeholder="e.g., https://example.com"
                  value={newWebsiteUrl}
                  onChange={(e) => setNewWebsiteUrl(e.target.value)}
                />
              </div>
              <Button 
                size="sm"
                className="w-full mt-1 h-8 text-xs"
                onClick={handleAddWebsiteManually}
                disabled={!newWebsiteName.trim() || !newWebsiteUrl.trim()}
              >
                Add Website
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-9 px-3 text-xs flex items-center gap-1.5 rounded-full bg-primary/10 border-primary/20 border text-primary hover:bg-primary/20 shadow-sm"
          onClick={handleAddCurrentWebsite}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Adding...</span>
            </>
          ) : (
            <>
              <Globe className="w-3.5 h-3.5" />
              <span>Current Site</span>
            </>
          )}
        </Button>
      </div>

      {/* Selected Platforms */}
      {enabledPlatforms.length > 0 && (
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-medium text-muted-foreground">ENABLED PLATFORMS</h4>
            {selectionMode && selectedCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 px-2 text-xs text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                onClick={removeSelected}
              >
                Disable Selected
              </Button>
            )}
          </div>
          <div className="border rounded-md overflow-hidden max-h-[200px] overflow-y-auto">
            {enabledPlatforms.map((platform, index, arr) => (
              <div 
                key={platform.id}
                className={`flex items-center justify-between p-3 ${
                  index < arr.length - 1 ? "border-b border-border" : ""
                } ${selectionMode && platform.selected ? "bg-accent/50" : "hover:bg-accent/30"}`}
              >
                <div className="flex items-center gap-3">
                  {selectionMode && (
                    <div 
                      className={`flex h-4 w-4 items-center justify-center rounded-sm border cursor-pointer ${
                        platform.selected 
                          ? "border-primary bg-primary text-primary-foreground" 
                          : "border-primary"
                      }`}
                      onClick={() => togglePlatformSelection(platform.id)}
                    >
                      {platform.selected && (
                        <Check className="h-3 w-3" />
                      )}
                    </div>
                  )}
                  <span className="text-sm">{platform.name}</span>
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!selectionMode && (
                    <Switch 
                      checked={platform.enabled} 
                      onCheckedChange={() => togglePlatform(platform.id)}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disabled Platforms */}
      {disabledPlatforms.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground">AVAILABLE PLATFORMS</h4>
          <div className="border rounded-md overflow-hidden max-h-[200px] overflow-y-auto">
            {disabledPlatforms.map((platform, index, arr) => (
              <div 
                key={platform.id}
                className={`flex items-center justify-between p-3 ${
                  index < arr.length - 1 ? "border-b border-border" : ""
                } hover:bg-accent/30`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm">{platform.name}</span>
                  {platform.url && (
                    <a 
                      href={platform.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => removePlatform(platform.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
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
