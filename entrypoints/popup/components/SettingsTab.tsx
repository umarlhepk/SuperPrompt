import { useState, useEffect } from "react";
import {
    Bell,
    Mail,
    Shield,
    CreditCard,
    Megaphone,
    Zap,
    Loader2,
    LogOut,
    X,
    Linkedin,
    PlayCircle,
    AlertCircle,
    PlusCircle,
    ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";
import { Switch } from "../../../components/ui/switch";
import { Button } from "../../../components/ui/button";
import { Card, CardHeader, CardContent } from "../../../components/ui/card";
import { useSettingsStore } from "../../../lib/store/useSettingsStore";
import { useAuth } from "../../../lib/useAuth";
import { PreferenceService, type NotificationPreferences } from "../../../lib/services/preference-service";
import { useToast } from "../../../components/ui/toast-hook";

interface SettingsTabProps {
    onLogout: () => void;
}

const fadeInUp = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.3 },
};

export const SettingsTab = ({ onLogout }: SettingsTabProps) => {
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [loadingPrefs, setLoadingPrefs] = useState(false);
    const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);

    const { signOut } = useAuth();
    const { toast } = useToast();

    const {
        promptRefinementEnabled,
        setPromptRefinementEnabled,
        notificationsEnabled,
        setNotificationsEnabled
    } = useSettingsStore();

    // Load server-side preferences
    useEffect(() => {
        const loadPreferences = async () => {
            setLoadingPrefs(true);
            const data = await PreferenceService.getPreferences();
            setPrefs(data);
            setLoadingPrefs(false);
        };
        loadPreferences();
    }, []);

    const handlePrefChange = async (key: keyof NotificationPreferences, value: boolean) => {
        if (!prefs) return;

        // Optimistic update
        setPrefs({ ...prefs, [key]: value });

        // Server update
        const success = await PreferenceService.updatePreferences({ [key]: value });
        if (!success) {
            // Revert on failure
            setPrefs(prefs);
            toast({
                title: "Error",
                description: "Failed to update preference",
                variant: "destructive",
            });
        }
    };

    const handlePromptRefinementToggle = (enabled: boolean) => {
        setPromptRefinementEnabled(enabled);

        // Broadcast to all content scripts immediately
        chrome.tabs.query({}, (tabs) => {
            tabs.forEach((tab) => {
                if (tab.id) {
                    chrome.tabs.sendMessage(tab.id, {
                        type: 'SETTINGS_CHANGED',
                        setting: 'promptRefinementEnabled',
                        value: enabled
                    }, () => {
                        if (chrome.runtime.lastError) {
                            // Suppress unchecked runtime.lastError warnings
                        }
                    });
                }
            });
        });
    };

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true);
            await signOut();
            onLogout();
        } catch (error) {
            console.error('Error logging out:', error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <motion.div
            className="space-y-4"
            {...fadeInUp}
        >
            {/* AI Features Section */}
            <Card>
                <CardHeader className="px-4 py-3 bg-primary/10 border-b border-primary/20">
                    <h3 className="font-medium text-primary text-sm flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        AI Features
                    </h3>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        <div className="p-4 flex items-center justify-between">
                            <div>
                                <h4 className="text-sm font-medium">Prompt Refinement</h4>
                                <p className="text-xs text-muted-foreground mt-1">Enable selecting text for enhanced analysis</p>
                            </div>
                            <Switch
                                checked={promptRefinementEnabled}
                                onCheckedChange={handlePromptRefinementToggle}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Notification Preferences */}
            <Card>
                <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
                    <h3 className="font-medium text-foreground text-sm flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        Notifications
                    </h3>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        {/* Global In-App (Client Setting) */}
                        <div className="p-4 flex items-center justify-between">
                            <div>
                                <h4 className="text-sm font-medium">Browser Popup</h4>
                                <p className="text-xs text-muted-foreground mt-1">Show notifications in the extension</p>
                            </div>
                            <Switch
                                checked={notificationsEnabled}
                                onCheckedChange={(checked) => {
                                    setNotificationsEnabled(Boolean(checked));
                                    handlePrefChange('in_app_enabled', Boolean(checked));
                                }}
                            />
                        </div>

                        {/* Email Settings (Server Side) */}
                        <div className="p-4 bg-muted/20">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-sm font-medium flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-muted-foreground" />
                                    Email Notifications
                                </h4>
                                {loadingPrefs && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
                            </div>

                            {prefs ? (
                                <div className="space-y-4 pl-1">
                                    {/* Master Email Toggle */}
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-foreground">Enable Emails</span>
                                        <Switch
                                            checked={prefs.email_enabled}
                                            onCheckedChange={(checked) => handlePrefChange('email_enabled', Boolean(checked))}
                                            className="data-[state=checked]:bg-blue-600"
                                        />
                                    </div>

                                    {/* Categories (only show if email enabled) */}
                                    {prefs.email_enabled && (
                                        <div className="space-y-3 pl-2 border-l-2 border-muted ml-0.5 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <CreditCard className="w-3.5 h-3.5 text-muted-foreground" />
                                                    <span className="text-sm text-muted-foreground">Billing & Usage</span>
                                                </div>
                                                <Switch
                                                    checked={prefs.billing_emails}
                                                    onCheckedChange={(checked) => handlePrefChange('billing_emails', Boolean(checked))}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Megaphone className="w-3.5 h-3.5 text-muted-foreground" />
                                                    <span className="text-sm text-muted-foreground">Product Updates</span>
                                                </div>
                                                <Switch
                                                    checked={prefs.product_updates}
                                                    onCheckedChange={(checked) => handlePrefChange('product_updates', Boolean(checked))}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Zap className="w-3.5 h-3.5 text-muted-foreground" />
                                                    <span className="text-sm text-muted-foreground">Marketing</span>
                                                </div>
                                                <Switch
                                                    checked={prefs.marketing_emails}
                                                    onCheckedChange={(checked) => handlePrefChange('marketing_emails', Boolean(checked))}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between opacity-80" title="Security alerts cannot be disabled">
                                                <div className="flex items-center gap-2">
                                                    <Shield className="w-3.5 h-3.5 text-green-600" />
                                                    <span className="text-sm text-muted-foreground">Security</span>
                                                </div>
                                                <Switch
                                                    checked={true}
                                                    disabled={true}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="text-xs text-muted-foreground py-2 text-center">
                                    Loading preferences...
                                </div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Connect With Us */}
            <Card>
                <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
                    <h3 className="font-medium text-foreground text-sm">Connect With Us</h3>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        <a href="#" className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
                            <div className="flex items-center">
                                <X className="w-4 h-4 text-foreground mr-3" />
                                <span className="text-sm font-medium">Follow us on X</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </a>

                        <a href="#" className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
                            <div className="flex items-center">
                                <Linkedin className="w-4 h-4 text-blue-600 mr-3" />
                                <span className="text-sm font-medium">Connect on LinkedIn</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </a>
                    </div>
                </CardContent>
            </Card>

            {/* Help & Support */}
            <Card>
                <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
                    <h3 className="font-medium text-foreground text-sm">Help & Support</h3>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="divide-y divide-border">
                        <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
                            <div className="flex items-center">
                                <PlayCircle className="w-4 h-4 text-blue-500 mr-3" />
                                <span className="text-sm font-medium">View Tutorial</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </button>

                        <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
                            <div className="flex items-center">
                                <AlertCircle className="w-4 h-4 text-red-500 mr-3" />
                                <span className="text-sm font-medium">Report an Issue</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </button>

                        <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
                            <div className="flex items-center">
                                <PlusCircle className="w-4 h-4 text-green-500 mr-3" />
                                <span className="text-sm font-medium">Submit Feature Request</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </button>
                    </div>
                </CardContent>
            </Card>

            {/* Logout */}
            <Button
                variant="destructive"
                className="w-full flex items-center justify-center"
                onClick={handleLogout}
                disabled={isLoggingOut}
            >
                {isLoggingOut ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Logging out...
                    </>
                ) : (
                    <>
                        <LogOut className="mr-2 h-4 w-4" />
                        Log Out
                    </>
                )}
            </Button>
        </motion.div>
    );
};
