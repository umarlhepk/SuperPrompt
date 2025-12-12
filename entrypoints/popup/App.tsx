import { useState, useMemo, lazy, Suspense, useEffect } from "react";
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Crown,
  LogOut,
  ChevronRight,
  Plus,
  X,
  Home,
  User,
  Settings,
  Layers,
  ArrowUpCircle,
  ArrowDownCircle,
  CircleDollarSign,
  Clock9,
  Clock,
  Twitter,
  Linkedin,
  PlayCircle,
  AlertCircle,
  PlusCircle,
  Globe,
  Loader2,
  Check,
  Trash2,
  Zap,
} from "lucide-react";
import { Switch } from "../../components/ui/switch";
import { Button } from "../../components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { Card, CardHeader, CardContent } from "../../components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import "../../globals.css";
import { ExpandableTabs } from "../../components/ui/expandable-tabs";
import { Badge } from "../../components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { useAuth } from "../../lib/useAuth";
import { AuthButton } from "../../components/ui/AuthButton";
import { Toaster } from "../../components/ui/toaster";
import { useSettingsStore } from "../../lib/store/useSettingsStore";
import { OAuthTest } from '../../lib/auth-legacy/oauth-test';
import { DashboardTab as MacPawDashboardTab } from "../../components/ui/dashboard-tab";
import { useSubscriptionStore, PLANS } from "../../lib/store/useSubscriptionStore";
import { SubscriptionService } from "../../lib/services/subscription-service";
import { IntegrationsTab } from "../../components/ui/integrations-tab";
import { initSupabaseSession, ensureTokenFresh } from "../../lib/init-supabase-session";
import { StorageManager } from "../../lib/storage";
import { testNotifications } from "../../lib/services/notification-helper";

import { ShineBorder } from "../../components/ui/shine-border";
import { ModernNotificationCenter } from "../../components/ui/notification-center-v2";
import { useNotificationStore } from "../../lib/store/useNotificationStore";
import { NotificationService } from "../../lib/services/notification-service";

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3 },
};

const springScale = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
  transition: { type: "spring", stiffness: 400, damping: 17 },
};

// Tab definitions
const TABS = [
  { id: "dashboard", title: "Dashboard", icon: Home },
  { id: "integrations", title: "Connect", icon: Layers },
  { id: "settings", title: "Settings", icon: Settings },
];

// Component for the header
const Header = () => {
  const { promptsUsed, plan } = useSubscriptionStore();
  const limit = PLANS[plan].promptLimit;
  const percent = (promptsUsed / limit) * 100;
  const barColor = percent < 60 ? "bg-green-600" : percent < 80 ? "bg-amber-500" : "bg-red-600";

  const { isAuthenticated, isLoading, error, clearError, user } = useAuth();
  const notificationStore = useNotificationStore();

  // Initialize notifications only when authenticated - Real backend only
  useEffect(() => {
    if (isAuthenticated && user) {
      // Small delay to ensure Supabase session is ready
      const timer = setTimeout(() => {
        notificationStore.fetchNotifications().catch((error) => {
          console.error('Failed to load notifications:', error.message);
          // Don't fallback to mock data - show empty state
        });

        // Subscribe to real-time updates after fetching
        const unsubscribe = notificationStore.subscribeToRealtime();
        return () => unsubscribe();
      }, 500); // Increased delay for better stability

      return () => clearTimeout(timer);
    } else {
      // Clear notifications when not authenticated
      notificationStore.clearAll();
    }
  }, [isAuthenticated, user]);

  return (
    <motion.div
      className="flex items-center justify-between px-6 py-3 border-b border-border bg-gradient-to-r from-background to-primary/5"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-4">
        {/* Prompt counter */}
        <div className="hidden sm:flex flex-col items-end">
          <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
            {promptsUsed}/{limit} prompts
          </span>
          <div className="h-1 w-20 bg-gray-200 rounded-full overflow-hidden">
            <div className={`h-full ${barColor}`} style={{ width: `${Math.min(percent, 100)}%` }} />
          </div>
        </div>

        <motion.div
          className="relative"
          whileHover={{ scale: 1.05, rotate: 5 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <img
            src={chrome.runtime.getURL("icon.png")}
            alt="NuePrompt Logo"
            className="w-8 h-8"
          />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full animate-pulse"></div>
        </motion.div>

        <h1 className="text-lg font-inter font-semibold text-foreground bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          NuePrompt
        </h1>
      </div>
      <div className="flex items-center gap-3">
        {isAuthenticated && (
          <ModernNotificationCenter
            notifications={notificationStore.notifications}
            fetchNotifications={() => NotificationService.fetchNotifications()}
            onMarkAsRead={(id) => NotificationService.markAsRead(id)}
            onMarkAllAsRead={() => NotificationService.markAllAsRead()}
            onDeleteNotification={(id) => NotificationService.deleteNotification(id)}
            onNotificationClick={(notification) => {
              console.log('Notification clicked:', notification);
              if (notification.actionUrl) {
                window.open(notification.actionUrl, '_blank');
              }
            }}
            showFilter={true}
            showMarkAllRead={true}
            emptyState={{
              title: "All clear!",
              description: "No new notifications"
            }}
          />
        )}
      </div>
    </motion.div>
  );
};

// Usage Card Component
interface UsageCardProps {
  showUsageDetails: boolean;
  setShowUsageDetails: (show: boolean) => void;
}

const UsageCard = ({ showUsageDetails, setShowUsageDetails }: UsageCardProps) => (
  <motion.div {...fadeInUp}>
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium">Plan Usage</h3>
            <div className="bg-muted rounded-full px-2 py-0.5 text-xs font-medium flex items-center">
              80%
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-6 w-6 p-0 ml-1"
                onClick={() => setShowUsageDetails(!showUsageDetails)}
              >
                {showUsageDetails ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </Button>
            </div>
          </div>
          <div className="flex items-center">
            <Button variant="ghost" size="sm" className="text-xs h-8 px-2 text-primary hover:text-primary/90 hover:bg-primary/10">
              Manage plan
              <ChevronRight className="ml-1 h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-2 w-full bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full"
            style={{ width: '80%' }}
          ></div>
        </div>

        {/* Circular Progress Bars */}
        <AnimatePresence>
          {showUsageDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4 my-4 overflow-hidden"
            >
              <UsageCircle
                title="Credits"
                current={100}
                total={500}
                color="#11A26C"
                percentage={50}
              />
              <UsageCircle
                title="Additional Credits"
                current={4}
                total={40}
                color="#D39A3F"
                percentage={10}
              />
              <UsageCircle
                title="Total Credits"
                current={104}
                total={540}
                color="#9B82DB"
                percentage={82}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons */}
        <div className="flex flex-col gap-2 mt-3">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-8 px-2 flex items-center justify-center bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
            >
              <CircleDollarSign className="mr-1.5 h-3.5 w-3.5" />
              Buy Credits
            </Button>
            <UsageHistoryPopover />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Usage Circle Component
interface UsageCircleProps {
  title: string;
  current: number;
  total: number;
  color: string;
  percentage: number;
}

const UsageCircle = ({ title, current, total, color, percentage }: UsageCircleProps) => (
  <div className="flex items-center gap-3">
    <div className="relative w-8 h-8">
      <svg className="w-full h-full" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" fill="none" className="stroke-muted" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          style={{ stroke: color }}
          strokeWidth="3"
          strokeDasharray="94.2"
          strokeDashoffset={94.2 - (94.2 * percentage / 100)}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
    </div>
    <div className="flex flex-col">
      <span className="text-xs font-medium mb-1">{title}</span>
      <div>
        <span className="text-sm font-medium">{current.toString().padStart(2, '0')}</span>
        <span className="text-xs text-muted-foreground"> out of {total}</span>
      </div>
    </div>
  </div>
);

// Usage History Popover Component
const UsageHistoryPopover = () => (
  <Dialog>
    <DialogTrigger asChild>
      <Button
        variant="ghost"
        size="sm"
        className="text-xs h-8 px-2 flex items-center justify-center"
      >
        <Clock9 className="mr-1.5 h-3.5 w-3.5" />
        Usage History
      </Button>
    </DialogTrigger>
    <DialogContent className="w-80 p-4">
      <h4 className="text-xs font-medium mb-3 text-muted-foreground uppercase">Recent Activity</h4>

      {/* API Request Activity */}
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-muted">
            <ArrowDownCircle className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">API Request</p>
            <p className="text-xs text-muted-foreground">Today, 2:30 PM</p>
          </div>
        </div>
        <span className="text-sm font-medium text-primary">-4</span>
      </div>

      {/* Credit Purchase Activity */}
      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-muted">
            <ArrowUpCircle className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Credit Purchase</p>
            <p className="text-xs text-muted-foreground">Yesterday, 5:45 PM</p>
          </div>
        </div>
        <span className="text-sm font-medium text-primary">+100</span>
      </div>
    </DialogContent>
  </Dialog>
);

// Dashboard Tab Content
interface DashboardTabProps {
  showUsageDetails: boolean;
  setShowUsageDetails: (show: boolean) => void;
}

const DashboardTab = ({ showUsageDetails, setShowUsageDetails }: DashboardTabProps) => (
  <div className="space-y-4">
    <UsageCard
      showUsageDetails={showUsageDetails}
      setShowUsageDetails={setShowUsageDetails}
    />
  </div>
);

// Deprecated: notifications now handled via header popover
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const NotificationsTab = () => {
  const initialNotifications = [
    {
      id: 1,
      title: "Subscription Renewed",
      message: "Your PRO subscription has been successfully renewed for the next month.",
      timestamp: "15 minutes ago",
      unread: true,
      type: "subscription",
      icon: CircleDollarSign,
    },
    {
      id: 2,
      title: "Low Credits Warning",
      message: "You're running low on credits. Consider purchasing more to continue using all features.",
      timestamp: "45 minutes ago",
      unread: true,
      type: "warning",
      icon: AlertCircle,
    },
    {
      id: 3,
      title: "New Update Available",
      message: "SuperPrompt v2.4.0 is now available with new features and improvements.",
      timestamp: "4 hours ago",
      unread: false,
      type: "update",
      icon: ArrowUpCircle,
    },
    {
      id: 4,
      title: "Feature Announcement",
      message: "Try our new AI model integration for enhanced prompt responses.",
      timestamp: "2 days ago",
      unread: false,
      type: "feature",
      icon: Crown,
    },
  ];

  const [notifications, setNotifications] = useState(initialNotifications);
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const { notificationsEnabled, setNotificationsEnabled } = useSettingsStore();

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMarkAllAsRead = () => {
    setNotifications(
      notifications.map((notification) => ({
        ...notification,
        unread: false,
      })),
    );
  };

  const handleNotificationClick = (id: number) => {
    if (selectionMode) {
      toggleNotificationSelection(id);
    } else {
      setNotifications(
        notifications.map((notification) =>
          notification.id === id ? { ...notification, unread: false } : notification,
        ),
      );
    }
  };

  const toggleNotificationSelection = (id: number) => {
    setSelectedNotifications(prev =>
      prev.includes(id)
        ? prev.filter(notificationId => notificationId !== id)
        : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    setNotifications(notifications.filter(n => !selectedNotifications.includes(n.id)));
    setSelectedNotifications([]);
    if (selectedNotifications.length === notifications.length) {
      setSelectionMode(false);
    }
  };

  const handleClearAll = () => {
    setNotifications([]);
    setSelectedNotifications([]);
    setSelectionMode(false);
  };

  const toggleSelectionMode = () => {
    setSelectionMode(prev => !prev);
    if (selectionMode) {
      setSelectedNotifications([]);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (activeFilter === "all") return true;
    if (activeFilter === "unread") return notification.unread;
    return notification.type === activeFilter;
  });

  const getNotificationStyle = (type: string) => {
    const styles: Record<string, { iconBg: string; accent: string }> = {
      subscription: {
        iconBg: "bg-gradient-to-br from-blue-500 to-blue-600",
        accent: "border-l-blue-500",
      },
      warning: {
        iconBg: "bg-gradient-to-br from-amber-500 to-orange-500",
        accent: "border-l-amber-500",
      },
      update: {
        iconBg: "bg-gradient-to-br from-emerald-500 to-green-600",
        accent: "border-l-emerald-500",
      },
      feature: {
        iconBg: "bg-gradient-to-br from-purple-500 to-indigo-600",
        accent: "border-l-purple-500",
      },
      security: {
        iconBg: "bg-gradient-to-br from-red-500 to-red-600",
        accent: "border-l-red-500",
      }
    };
    return styles[type] || {
      iconBg: "bg-gradient-to-br from-gray-500 to-gray-600",
      accent: "border-l-gray-500",
    };
  };

  const filterOptions = [
    { key: "all", label: "All", count: notifications.length },
    { key: "unread", label: "Unread", count: unreadCount },
    { key: "update", label: "Updates", count: notifications.filter(n => n.type === "update").length },
    { key: "subscription", label: "Billing", count: notifications.filter(n => n.type === "subscription").length },
  ];

  return (
    <motion.div
      className="space-y-6"
      {...fadeInUp}
    >
      {/* Header Section */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 rounded-xl">
              <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Notifications</h2>
              {unreadCount > 0 && (
                <p className="text-xs text-gray-500 dark:text-gray-400">{unreadCount} unread</p>
              )}
            </div>
          </div>

          {notifications.length > 0 && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-3 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 transition-colors"
                onClick={toggleSelectionMode}
              >
                {selectionMode ? "Cancel" : "Select"}
              </Button>
              {unreadCount > 0 && !selectionMode && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                  onClick={handleMarkAllAsRead}
                >
                  Mark all read
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      {notifications.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterOptions.map((filter) => (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${activeFilter === filter.key
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300"
                }`}
            >
              <span>{filter.label}</span>
              {filter.count > 0 && (
                <span className={`inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 text-xs font-medium rounded-full ${activeFilter === filter.key
                  ? "bg-white/20 text-white"
                  : "bg-gray-300 text-gray-600 dark:bg-gray-600 dark:text-gray-200"
                  }`}>
                  {filter.count}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Selection Actions Bar */}
      {selectionMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-800"
        >
          <div className="text-xs text-blue-900 dark:text-blue-100">
            {selectedNotifications.length > 0
              ? `${selectedNotifications.length} notification${selectedNotifications.length > 1 ? 's' : ''} selected`
              : "Select notifications to manage"}
          </div>
          {selectedNotifications.length > 0 && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950/30"
                onClick={handleDeleteSelected}
              >
                Delete
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {/* Notifications List */}
      <div className="space-y-0 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        {filteredNotifications.length === 0 ? (
          <div className="py-16 text-center">
            <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-full w-fit mx-auto mb-4">
              <Bell className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              {activeFilter === "all" ? "No notifications" : "No notifications found"}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {activeFilter === "all"
                ? "You're all caught up! We'll notify you when something new happens."
                : "Try selecting a different filter to see more notifications."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {filteredNotifications.map((notification, index) => {
              const IconComponent = notification.icon;
              const style = getNotificationStyle(notification.type);
              const isSelected = selectedNotifications.includes(notification.id);

              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`relative group ${notification.unread
                    ? "bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-950/20 dark:to-transparent"
                    : ""
                    }`}
                >
                  <div
                    className={`flex items-start gap-4 p-4 cursor-pointer transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-800/50 ${isSelected ? "bg-blue-50 dark:bg-blue-950/30" : ""
                      } ${notification.unread ? `border-l-2 ${style.accent}` : ""}`}
                    onClick={() => handleNotificationClick(notification.id)}
                  >
                    {/* Selection Checkbox */}
                    {selectionMode && (
                      <div className="mt-1">
                        <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${isSelected
                          ? "bg-blue-600 border-blue-600"
                          : "border-gray-300 dark:border-gray-600 hover:border-blue-400"
                          }`}>
                          {isSelected && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </div>
                      </div>
                    )}

                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl ${style.iconBg} flex items-center justify-center shadow-sm flex-shrink-0`}>
                      <IconComponent className="w-5 h-5 text-white" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-xs leading-tight">
                              {notification.title}
                            </h3>
                            {notification.unread && (
                              <div className="w-1.5 h-1.5 bg-blue-600 rounded-full flex-shrink-0"></div>
                            )}
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 text-xs leading-relaxed">
                            {notification.message}
                          </p>
                        </div>

                        {/* Actions */}
                        {!selectionMode && (
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                              onClick={(e) => {
                                e.stopPropagation();
                                setNotifications(notifications.filter(n => n.id !== notification.id));
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Timestamp */}
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>{notification.timestamp}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Settings Tab Content
const SettingsTab = ({ onLogout }: { onLogout: () => void }) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { signOut } = useAuth();
  const { promptRefinementEnabled, setPromptRefinementEnabled, notificationsEnabled, setNotificationsEnabled } = useSettingsStore();

  // Enhanced handler to broadcast settings changes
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
            // Silently ignore errors (tab might be closed or content script not loaded)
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
          <h3 className="font-medium text-primary text-sm">AI Features</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {/* Prompt Refinement Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium">Prompt Refinement</h4>
                <p className="text-xs text-muted-foreground mt-1">Enable selecting text on the integrated website for prompt-enhanced functionality</p>
              </div>
              <Switch
                checked={promptRefinementEnabled}
                onCheckedChange={handlePromptRefinementToggle}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences Section */}
      <Card>
        <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
          <h3 className="font-medium text-foreground text-sm">Notification Preferences</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {/* Browser Notifications Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium">Browser Notifications</h4>
                <p className="text-xs text-muted-foreground mt-1">Receive real-time notifications about important updates and activities</p>
              </div>
              <Switch
                checked={notificationsEnabled}
                onCheckedChange={setNotificationsEnabled}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Connect With Us Section */}
      <Card>
        <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
          <h3 className="font-medium text-foreground text-sm">Connect With Us</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            <a href="#" className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <X size={18} className="text-foreground mr-3" />
                <span className="text-sm font-medium">Follow us on X</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </a>

            <a href="#" className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <Linkedin size={18} className="text-blue-600 mr-3" />
                <span className="text-sm font-medium">Connect on LinkedIn</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </a>
          </div>
        </CardContent>
      </Card>

      {/* Help & Support Section */}
      <Card>
        <CardHeader className="px-4 py-3 bg-muted/50 border-b border-border">
          <h3 className="font-medium text-foreground text-sm">Help & Support</h3>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <PlayCircle size={18} className="text-blue-500 mr-3" />
                <span className="text-sm font-medium">View Tutorial</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>

            <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <AlertCircle size={18} className="text-red-500 mr-3" />
                <span className="text-sm font-medium">Report an Issue</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>

            <button className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
              <div className="flex items-center">
                <PlusCircle size={18} className="text-green-500 mr-3" />
                <span className="text-sm font-medium">Submit Feature Request</span>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </button>
          </div>
        </CardContent>
      </Card>


      {/* Logout Button */}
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

// Main App Component
const App = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  // Track if Supabase session has been initialized in this popup context
  const [supabaseReady, setSupabaseReady] = useState(false);

  // Get auth state from new auth system
  const { isAuthenticated, isLoading, error, clearError, user } = useAuth();

  const handleTabChange = (index: number | null) => {
    if (index !== null) {
      setActiveTab(TABS[index].id);
    }
  };

  // Handle logout
  const handleLogout = () => {
    setActiveTab("dashboard");
    setSupabaseReady(false); // Reset supabase ready state on logout
  };

  // Memoize tab index to prevent unnecessary re-renders
  const activeTabIndex = useMemo(() => {
    return TABS.findIndex(tab => tab.id === activeTab);
  }, [activeTab]);

  // Initialize Supabase session when component mounts
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check if user is logged in first
        const stored = await StorageManager.getAuthSession();
        if (!stored) {
          console.log('ℹ️ No stored session - user needs to log in');
          setSupabaseReady(true); // Mark as ready even if no session (no sync needed)
          return;
        }

        // First, ensure token is fresh (refresh if needed)
        const isFresh = await ensureTokenFresh();

        if (!isFresh) {
          console.warn('⚠️ Token refresh failed or not needed - this is normal if user just logged out');
        }

        // Then initialize Supabase session in this context
        const initialized = await initSupabaseSession();

        if (initialized) {
          console.log('✅ Popup: Supabase session initialized');
        } else {
          // Only warn if we had a session but failed to initialize
          if (stored && stored.accessToken) {
            console.warn('⚠️ Popup: Failed to initialize Supabase session (may need to re-login)');
          }
        }

        // Mark Supabase as ready regardless of result - we've attempted init
        setSupabaseReady(true);
      } catch (error) {
        console.error('❌ Popup: Error initializing auth:', error);
        setSupabaseReady(true); // Still mark ready to avoid blocking UI
      }
    };

    initAuth();

    // Run OAuth configuration test
    OAuthTest.testConfiguration();
    OAuthTest.testChromeIdentity();

    // Auth debugger disabled - using new secure auth system
    // The legacy auth-debug module has been replaced
    console.log('✅ Using new secure auth system (auth-manager + useAuth)');

    // Make testNotifications available globally for easy testing
    (window as any).testNotifications = async () => {
      try {
        await testNotifications();
      } catch (error) {
        console.error('Error running testNotifications:', error);
      }
    };
    console.log('✅ testNotifications() is now available in console');
    console.log('   Type: testNotifications() to test notification system');
  }, []);

  // Subscription sync - only runs after BOTH auth is ready AND Supabase session is initialized
  // This prevents the race condition where syncForUser runs before setSession completes
  useEffect(() => {
    if (isAuthenticated && user && !isLoading && supabaseReady) {
      console.log('🚀 App: User authenticated AND Supabase ready, syncing subscription...');
      console.log('🔍 App: Session user.id:', user.id?.slice(0, 8), 'google_id:', user.google_id?.slice(0, 8));

      // Force fresh sync from Supabase - the session is now guaranteed to be set
      SubscriptionService.forceSyncForUser()
        .then((plan) => {
          console.log('✅ App: Subscription sync complete, plan:', plan);
        })
        .catch((err) => {
          console.error('❌ App: Subscription sync failed:', err);
        })
        .finally(() => {
          // Stop loading indicator in DashboardTab
          useSubscriptionStore.getState().setLoading(false);
        });
    }
  }, [isAuthenticated, user, isLoading, supabaseReady]);

  if (isLoading) {
    return (
      <div className="w-[350px] min-h-[550px] bg-background text-foreground flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" role="status" aria-live="polite">
          <span className="sr-only">Loading application...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[350px] min-h-[550px] bg-background text-foreground relative font-inter">
      <Header />

      {isAuthenticated ? (
        <>
          {/* Navigation */}
          <div className="flex justify-center px-3 py-3">
            <ExpandableTabs
              tabs={TABS}
              onChange={handleTabChange}
              defaultSelected={activeTabIndex}
              className="w-full max-w-[320px]"
            />
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              {...fadeInUp}
              className="p-4 pt-1"
            >
              {activeTab === "dashboard" && (
                <MacPawDashboardTab />
              )}

              {activeTab === "integrations" && (
                <div className="space-y-6">
                  <motion.div {...fadeInUp}>
                    <IntegrationsTab />
                  </motion.div>
                </div>
              )}

              {activeTab === "settings" && <SettingsTab onLogout={handleLogout} />}
            </motion.div>
          </AnimatePresence>
        </>
      ) : (
        <div className="absolute inset-0 bg-background flex items-center justify-center p-6">
          <AuthButton />
        </div>
      )}

      {/* Display auth error if present */}
      {error && (
        <div className="fixed bottom-4 right-4 bg-destructive/15 text-destructive text-sm p-3 rounded-md flex items-center gap-2 max-w-[300px] shadow-md z-50" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 ml-auto"
            onClick={clearError}
          >
            <X size={12} />
          </Button>
        </div>
      )}
    </div>
  );
};

// Main app export
const AppWithProviders = () => {
  return (
    <>
      <App />
      <Toaster />
    </>
  );
};

export default AppWithProviders;
