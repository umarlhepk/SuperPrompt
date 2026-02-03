import { ChangeEvent, useState, useMemo, useEffect } from "react";
import { Button } from "./button";
import { Plus, X, Search, Check, Trash2, Globe, ExternalLink, Loader2, Lock, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "./switch";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { useIntegrationsStore } from "../../lib/store/useIntegrationsStore";
import { useSubscriptionStore, PLANS } from "../../lib/store/useSubscriptionStore";
import { SubscriptionService } from "../../lib/services/subscription-service";
import { useAuth } from "../../lib/useAuth";
import { useToast } from "./toast-hook";
import { Badge } from "./badge";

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

const getColorFromString = (str: string) => {
  const colors = [
    { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-600 dark:text-rose-400' },
    { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' },
    { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' },
    { bg: 'bg-sky-100 dark:bg-sky-900/30', text: 'text-sky-600 dark:text-sky-400' },
    { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
    { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-600 dark:text-indigo-400' },
    { bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-600 dark:text-cyan-400' },
    { bg: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-600 dark:text-teal-400' },
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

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

const UpgradeBanner = ({ onUpgrade }: { onUpgrade: () => void }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800/50 p-4"
  >
    <div className="flex items-start gap-3">
      <div className="shrink-0 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 p-2">
        <Lock className="h-4 w-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-foreground">Unlock Unlimited Integrations</h4>
        <p className="text-xs text-muted-foreground mt-0.5">
          Free plan allows 1 integration. Upgrade to unlock unlimited.
        </p>
        <Button
          onClick={onUpgrade}
          size="sm"
          className="mt-2 h-8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
        >
          <Sparkles className="h-3 w-3 mr-1.5" />
          Upgrade Now
        </Button>
      </div>
    </div>
  </motion.div>
);

export function IntegrationsTab() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(true);

  const { plan, isPaidPlan, getIntegrationLimit } = useSubscriptionStore();
  const isPaid = isPaidPlan();
  const integrationLimit = getIntegrationLimit();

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

  // Force sync subscription on mount
  // The subscription service gets auth user ID directly from Supabase
  useEffect(() => {
    if (user) {
      setPlanLoading(true);
      console.log('🔄 Integrations: Forcing subscription sync...');
      SubscriptionService.forceSyncForUser()
        .then((plan) => {
          console.log('✅ Integrations: Subscription synced, plan:', plan);
        })
        .finally(() => {
          setPlanLoading(false);
        });
    }
  }, [user]);

  const enabledCount = getEnabledCount();
  const canAddMore = isPaid || enabledCount < integrationLimit;

  const fetchCurrentTab = async () => {
    if (!chrome?.runtime?.sendMessage) return;

    try {
      setIsLoading(true);
      const response = await new Promise<any>((resolve) => {
        chrome.runtime.sendMessage({ type: 'GET_CURRENT_TAB_INFO' }, resolve);
      });

      if (response.success && response.tab) {
        setNewWebsiteName(response.tab.title || '');
        setNewWebsiteUrl(response.tab.url || '');
      } else {
        toast({ variant: "destructive", title: "Error", description: response.error || "Could not get tab info" });
      }
    } catch (error) {
      console.error('Error fetching tab:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCurrentWebsite = async () => {
    if (!canAddMore) {
      toast({ variant: "destructive", title: "Limit Reached", description: "Upgrade to unlock unlimited integrations." });
      return;
    }

    try {
      setIsLoading(true);
      await addCurrentWebsite();
      toast({ title: "Added", description: "Website added successfully", variant: "success" });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to add website" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddManually = () => {
    if (!newWebsiteName.trim() || !newWebsiteUrl.trim()) return;

    if (!canAddMore) {
      toast({ variant: "destructive", title: "Limit Reached", description: "Upgrade to unlock unlimited integrations." });
      return;
    }

    addWebsite(newWebsiteName, newWebsiteUrl);
    toast({ title: "Added", description: "Website added successfully", variant: "success" });
    setShowAddWebsiteForm(false);
  };

  const handleToggle = (id: string, enabled: boolean) => {
    if (!enabled && !canAddMore) {
      toast({ variant: "destructive", title: "Limit Reached", description: "Upgrade to unlock unlimited integrations." });
      return;
    }
    togglePlatform(id);
  };

  const handleUpgrade = () => {
    const url = 'https://www.nueprompt.com/pricing';
    console.log('🔗 Opening website:', url);
    console.log('📤 Session will be synced by content script on website');
    window.open(url, '_blank');
  };

  const filteredPlatforms = getFilteredPlatforms();
  const selectedCount = getSelectedCount();
  const enabledPlatforms = getEnabledPlatforms();
  const disabledPlatforms = getDisabledPlatforms();

  if (planLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  // Empty state
  if (platforms.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-16 px-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/25">
          <Globe className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No Integrations</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-6 max-w-[220px]">
          Connect AI platforms to enhance your prompts
        </p>

        <Badge className={`mb-6 ${isPaid ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}>
          {isPaid ? `${plan} • Unlimited` : 'Free • 1 Integration'}
        </Badge>

        <div className="w-full space-y-3 max-w-[240px]">
          <Button
            onClick={handleAddCurrentWebsite}
            disabled={isLoading}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/25"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Globe className="w-4 h-4 mr-2" />}
            Add Current Site
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowAddWebsiteForm(true)}
            className="w-full h-11 rounded-xl"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Manually
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        {/* Header Section */}
        <div className="px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <div className="w-4 h-4 rounded-full bg-blue-600 dark:bg-blue-500 shadow-sm" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-tight">Integrations</h2>
              <span className="text-xs text-slate-500 font-medium">{enabledCount} active</span>
            </div>
          </div>

          <button
            onClick={toggleSelectionMode}
            className={`text-sm font-semibold transition-colors ${selectionMode
              ? 'text-rose-600 hover:text-rose-700'
              : 'text-blue-600 hover:text-blue-700'
              }`}
          >
            {selectionMode ? "Cancel" : "Select"}
          </button>
        </div>

        <div className="h-px w-full bg-slate-100 dark:bg-slate-800" />

        {/* Controls Section */}
        <div className="p-5 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              className="pl-10 h-11 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 rounded-xl w-full"
              placeholder="Search integrations..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onFocus={() => setShowDropdown(true)}
            />
            {searchInput && (
              <button
                className="absolute right-3.5 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-all"
                onClick={() => { setSearchInput(""); setShowDropdown(false); }}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Action Buttons */}
          {canAddMore && (
            <div className="flex gap-3">
              <Button
                onClick={handleAddCurrentWebsite}
                disabled={isLoading}
                className="flex-1 h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg shadow-sm border border-transparent transition-all active:scale-[0.98]"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Globe className="w-4 h-4 mr-2" />
                )}
                Add Current Site
              </Button>

              <Popover open={showAddWebsiteForm} onOpenChange={setShowAddWebsiteForm}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={() => { fetchCurrentTab(); setShowAddWebsiteForm(true); }}
                    className="h-11 w-11 p-0 rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Plus className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-5 rounded-2xl shadow-xl" align="end">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <Plus className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold">Add Website</h4>
                        <p className="text-xs text-slate-500">Connect a new integration</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1.5 block">Name</label>
                        <Input placeholder="e.g. ChatGPT" value={newWebsiteName} onChange={(e) => setNewWebsiteName(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-600 mb-1.5 block">URL</label>
                        <Input placeholder="https://example.com" value={newWebsiteUrl} onChange={(e) => setNewWebsiteUrl(e.target.value)} />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                        onClick={handleAddManually}
                        disabled={!newWebsiteName.trim() || !newWebsiteUrl.trim()}
                      >
                        Add
                      </Button>
                      <Button variant="outline" className="h-10 px-4 rounded-xl" onClick={() => setShowAddWebsiteForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>
      </motion.div>

      {/* Upgrade Banner - Kept outside the clear container or integrated? Screenshot doesn't show. Keeping it subtle if needed */}
      {!isPaid && enabledCount >= integrationLimit && (
        <UpgradeBanner onUpgrade={handleUpgrade} />
      )}

      {/* Search Dropdown - Positioned relative to common parent or absolute */}
      <AnimatePresence>
        {showDropdown && searchInput && (
          <motion.div
            className="absolute z-20 left-4 right-4 mt-[-10px] bg-white dark:bg-slate-900 border rounded-xl shadow-xl overflow-hidden max-h-48 overflow-y-auto"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {filteredPlatforms.length > 0 ? (
              filteredPlatforms.map((platform) => (
                <div
                  key={platform.id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 cursor-pointer border-b last:border-b-0"
                  onClick={() => { handleToggle(platform.id, platform.enabled); setShowDropdown(false); setSearchInput(""); }}
                >
                  <div className="flex items-center gap-3">
                    <IntegrationAvatar name={platform.name} enabled={platform.enabled} />
                    <div>
                      <span className="text-sm font-medium">{platform.name}</span>
                      <p className="text-xs text-slate-500">{platform.url.replace(/^https?:\/\//, '')}</p>
                    </div>
                  </div>
                  <Switch checked={platform.enabled} />
                </div>
              ))
            ) : (
              <div className="p-6 text-sm text-slate-500 text-center">No integrations found</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selection Bar Actions */}
      <AnimatePresence>
        {selectionMode && selectedCount > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl border border-rose-100 bg-rose-50 dark:bg-rose-900/10 dark:border-rose-900/30 p-3 flex items-center justify-between"
          >
            <span className="text-sm font-medium text-rose-700 dark:text-rose-300 ml-1">{selectedCount} selected</span>
            <Button onClick={removeSelected} size="sm" className="bg-rose-500 hover:bg-rose-600 text-white border-0 shadow-lg shadow-rose-500/20">
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Delete
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Integration Lists - Cleaned up to match the improved style */}
      <div className="space-y-4">
        {/* Active Integrations */}
        {enabledPlatforms.length > 0 && (
          <div className="space-y-2">
            <h3 className="px-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Platforms</h3>
            <div className="space-y-2">
              {enabledPlatforms.map((platform) => (
                <motion.div
                  key={platform.id}
                  layout
                  className="group flex items-center justify-between p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {selectionMode && (
                      <div
                        className={`w-5 h-5 rounded-md border-2 cursor-pointer flex items-center justify-center transition-all ${platform.selected ? "bg-blue-600 border-blue-600" : "border-slate-300 hover:border-blue-400"
                          }`}
                        onClick={() => togglePlatformSelection(platform.id)}
                      >
                        {platform.selected && <Check className="w-3 h-3 text-white" />}
                      </div>
                    )}
                    <IntegrationAvatar name={platform.name} enabled={platform.enabled} />
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-sm block text-slate-900 dark:text-slate-100">{platform.name}</span>
                      <p className="text-xs text-slate-500 truncate">{platform.url ? platform.url.replace(/^https?:\/\//, '') : 'Integration'}</p>
                    </div>
                    {platform.url && (
                      <a href={platform.url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all p-1" onClick={(e) => e.stopPropagation()}>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  {!selectionMode && (
                    <Switch checked={platform.enabled} onCheckedChange={() => handleToggle(platform.id, platform.enabled)} className="data-[state=checked]:bg-blue-600" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Available Integrations */}
        {disabledPlatforms.length > 0 && (
          <div className="space-y-2">
            <h3 className="px-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">Available</h3>
            <div className="space-y-2">
              {disabledPlatforms.map((platform) => {
                const locked = !isPaid && enabledCount >= integrationLimit;
                return (
                  <motion.div
                    key={platform.id}
                    layout
                    className={`group flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 border border-transparent rounded-xl transition-all ${locked ? 'opacity-60' : 'hover:bg-white hover:border-slate-200 dark:hover:bg-slate-800'}`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <IntegrationAvatar name={platform.name} enabled={false} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-slate-600 dark:text-slate-400">{platform.name}</span>
                          {locked && <Lock className="w-3 h-3 text-slate-400" />}
                        </div>
                        {platform.url && <p className="text-xs text-slate-400 truncate">{platform.url.replace(/^https?:\/\//, '')}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {!locked && (
                        <button className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all" onClick={() => removePlatform(platform.id)}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      {locked ? (
                        <Button size="sm" onClick={handleUpgrade} className="h-7 px-2 text-[10px] bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Unlock
                        </Button>
                      ) : (
                        <Switch checked={false} onCheckedChange={() => handleToggle(platform.id, false)} className="data-[state=checked]:bg-blue-600" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

