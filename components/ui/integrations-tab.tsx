import { useState } from "react";
import { Button } from "./button";
import { Plus, X, Search, ChevronRight, Check, Trash2, Globe, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "./switch";
import { Badge } from "./badge";
import { ChangeEvent } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";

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

type Platform = {
  id: string;
  name: string;
  enabled: boolean;
  selected?: boolean;
  url?: string;
};

const defaultPlatforms: Platform[] = [
  { id: "1", name: "Deepseek", enabled: true, url: "https://deepseek.com" },
  { id: "2", name: "Kimi Moonshot", enabled: true, url: "https://kimi.moonshot.ai" },
  { id: "3", name: "Claude", enabled: false, url: "https://claude.ai" },
  { id: "4", name: "ChatGPT", enabled: true, url: "https://chat.openai.com" },
  { id: "5", name: "Google Gemini", enabled: false, url: "https://gemini.google.com" },
  { id: "6", name: "Mistral AI", enabled: false, url: "https://mistral.ai" },
  { id: "7", name: "Replit", enabled: false, url: "https://replit.com" },
  { id: "8", name: "Vercel V0", enabled: false, url: "https://v0.dev" },
  { id: "9", name: "Perplexity", enabled: false, url: "https://perplexity.ai" },
  { id: "10", name: "Anthropic", enabled: false, url: "https://anthropic.com" },
  { id: "11", name: "Bard", enabled: false, url: "https://bard.google.com" },
  { id: "12", name: "Bing Chat", enabled: false, url: "https://bing.com/chat" },
];

export function IntegrationsTab() {
  const [platforms, setPlatforms] = useState<Platform[]>(defaultPlatforms);
  const [searchInput, setSearchInput] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [newWebsiteUrl, setNewWebsiteUrl] = useState("");
  const [newWebsiteName, setNewWebsiteName] = useState("");
  const [showAddWebsiteForm, setShowAddWebsiteForm] = useState(false);

  const togglePlatform = (id: string) => {
    setPlatforms(platforms.map(p => 
      p.id === id ? {...p, enabled: !p.enabled} : p
    ));
  };

  const togglePlatformSelection = (id: string) => {
    setPlatforms(platforms.map(p => 
      p.id === id ? {...p, selected: !p.selected} : p
    ));
  };

  const removeSelected = () => {
    setPlatforms(platforms.map(p => 
      p.selected ? {...p, enabled: false, selected: false} : p
    ));
    setSelectionMode(false);
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    if (selectionMode) {
      // Clear selections when exiting selection mode
      setPlatforms(platforms.map(p => ({...p, selected: false})));
    }
  };
  
  const filteredPlatforms = platforms.filter(p => 
    p.name.toLowerCase().includes(searchInput.toLowerCase())
  );
  
  const selectedCount = platforms.filter(p => p.selected).length;
  const enabledCount = platforms.filter(p => p.enabled).length;
  
  const handleAddWebsite = () => {
    if (!newWebsiteName.trim() || !newWebsiteUrl.trim()) return;
    
    // Add http:// if not present
    let url = newWebsiteUrl;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    
    const newPlatform: Platform = {
      id: Date.now().toString(),
      name: newWebsiteName,
      enabled: true,
      url: url
    };
    
    setPlatforms([...platforms, newPlatform]);
    setNewWebsiteName("");
    setNewWebsiteUrl("");
    setShowAddWebsiteForm(false);
  };
  
  const removePlatform = (id: string) => {
    setPlatforms(platforms.filter(p => p.id !== id));
  };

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

      {/* Selected Platforms */}
      {platforms.filter(p => p.enabled).length > 0 && (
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
            {platforms.filter(p => p.enabled).map((platform, index, arr) => (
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
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => removePlatform(platform.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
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

      {/* Disabled Platforms */}
      {platforms.filter(p => !p.enabled).length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-muted-foreground">AVAILABLE PLATFORMS</h4>
          <div className="border rounded-md overflow-hidden max-h-[200px] overflow-y-auto">
            {platforms.filter(p => !p.enabled).map((platform, index, arr) => (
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

      {/* Add Website Button */}
      <Popover open={showAddWebsiteForm} onOpenChange={setShowAddWebsiteForm}>
        <PopoverTrigger asChild>
          <Button
            className="w-full mt-4 flex items-center justify-center gap-2"
          >
            <Globe className="w-4 h-4" />
            <span>Add Current Website</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4">
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Add Website</h3>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Website Name</label>
              <Input
                type="text"
                className="border rounded-md"
                placeholder="e.g., My Website"
                value={newWebsiteName}
                onChange={(e) => setNewWebsiteName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Website URL</label>
              <Input
                type="text"
                className="border rounded-md"
                placeholder="e.g., https://example.com"
                value={newWebsiteUrl}
                onChange={(e) => setNewWebsiteUrl(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowAddWebsiteForm(false)}
              >
                Cancel
              </Button>
              <Button 
                size="sm"
                onClick={handleAddWebsite}
                disabled={!newWebsiteName.trim() || !newWebsiteUrl.trim()}
              >
                Add
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
