"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Input } from "./input";
import { 
  Bell, 
  Search, 
  X, 
  Check,
  Trash2,
  CheckCheck,
  Filter,
  Circle,
  Sparkles,
  Info,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../../lib/utils";

// Modern minimal notification interface
export interface Notification {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  timestamp: Date;
  category?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
}

// Modern color scheme with subtle gradients
const PRIORITY_STYLES = {
  low: {
    dot: 'bg-blue-500',
    bg: 'bg-blue-50/50 dark:bg-blue-950/20',
    border: 'border-l-blue-500',
    glow: 'shadow-blue-500/20'
  },
  medium: {
    dot: 'bg-amber-500',
    bg: 'bg-amber-50/50 dark:bg-amber-950/20',
    border: 'border-l-amber-500',
    glow: 'shadow-amber-500/20'
  },
  high: {
    dot: 'bg-red-500',
    bg: 'bg-red-50/50 dark:bg-red-950/20',
    border: 'border-l-red-500',
    glow: 'shadow-red-500/20'
  }
};

const PRIORITY_ICONS = {
  low: Info,
  medium: Sparkles,
  high: AlertTriangle
};

interface NotificationCenterProps {
  className?: string;
  variant?: 'full' | 'popover';
  notifications?: Notification[];
  fetchNotifications?: () => Promise<Notification[]>;
  onMarkAsRead?: (id: string) => Promise<void>;
  onMarkAllAsRead?: () => Promise<void>;
  onDeleteNotification?: (id: string) => Promise<void>;
  onNotificationClick?: (notification: Notification) => void;
  maxHeight?: string;
  showFilter?: boolean;
  showMarkAllRead?: boolean;
  emptyState?: {
    title?: string;
    description?: string;
  };
}

export function NotificationCenter({
  className = '',
  variant = 'popover',
  notifications: propNotifications = [],
  fetchNotifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onNotificationClick,
  maxHeight = 'max-h-[480px]',
  showFilter = true,
  showMarkAllRead = true,
  emptyState = {
    title: "All clear!",
    description: "No new notifications"
  }
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>(propNotifications);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load notifications
  useEffect(() => {
    if (propNotifications.length > 0) {
      setNotifications(propNotifications);
    } else if (fetchNotifications) {
      loadNotifications();
    }
  }, [propNotifications]);

  const loadNotifications = async () => {
    if (!fetchNotifications) return;
    try {
      setLoading(true);
      const data = await fetchNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredNotifications = useMemo(() => {
    let filtered = notifications;
    
    if (showUnreadOnly) {
      filtered = filtered.filter(n => !n.isRead);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(notification =>
        notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notification.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [notifications, searchQuery, showUnreadOnly]);

  const unreadCount = useMemo(() => 
    notifications.filter(n => !n.isRead).length
  , [notifications]);

  const handleMarkAsRead = async (id: string) => {
    if (!onMarkAsRead) return;
    try {
      await onMarkAsRead(id);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === id 
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!onMarkAllAsRead) return;
    try {
      await onMarkAllAsRead();
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, isRead: true }))
      );
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDeleteNotification = async (id: string) => {
    if (!onDeleteNotification) return;
    try {
      await onDeleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    onNotificationClick?.(notification);
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'now';
    if (diffMinutes < 60) return `${diffMinutes}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  };

  // Popover variant (minimal bell icon)
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button 
          size="icon" 
          variant="ghost" 
          className={cn(
            "relative h-9 w-9 rounded-full transition-all duration-200",
            "hover:bg-muted/80",
            unreadCount > 0 && "animate-pulse-subtle",
            className
          )}
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <Bell className={cn(
            "h-[18px] w-[18px] transition-colors",
            unreadCount > 0 ? "text-primary" : "text-muted-foreground"
          )} />
          
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="absolute -top-0.5 -right-0.5"
              >
                <div className="relative">
                  <div className={cn(
                    "absolute inset-0 rounded-full blur-sm",
                    "bg-gradient-to-r from-primary to-primary/80 opacity-60"
                  )} />
                  <Badge className={cn(
                    "relative h-5 min-w-5 flex items-center justify-center",
                    "bg-gradient-to-br from-primary to-primary/90",
                    "text-[10px] font-bold text-primary-foreground",
                    "border-2 border-background shadow-lg px-1"
                  )}>
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Badge>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </PopoverTrigger>
      
      <PopoverContent 
        className={cn(
          "w-[380px] p-0 shadow-2xl border-0",
          "bg-background/95 backdrop-blur-xl",
          "rounded-2xl overflow-hidden"
        )}
        align="end"
        side="bottom"
        sideOffset={8}
      >
        {/* Modern Header with Glassmorphism */}
        <div className={cn(
          "relative px-4 py-3.5 border-b",
          "bg-gradient-to-r from-primary/5 via-primary/3 to-transparent"
        )}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={cn(
                "p-1.5 rounded-lg bg-primary/10",
                "ring-1 ring-primary/20"
              )}>
                <Bell className="h-3.5 w-3.5 text-primary" />
              </div>
              <h3 className="font-semibold text-sm text-foreground">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="h-5 px-1.5 text-[10px] font-medium">
                  {unreadCount}
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-1">
              {showMarkAllRead && unreadCount > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className={cn(
                    "h-7 px-2.5 text-[11px] font-medium",
                    "text-muted-foreground hover:text-foreground",
                    "transition-colors"
                  )}
                  onClick={handleMarkAllAsRead}
                >
                  <CheckCheck className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Modern Search Bar */}
        {notifications.length > 2 && (
          <div className="px-3 py-2.5 border-b bg-muted/30">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "pl-9 pr-3 h-8 text-[12px]",
                  "bg-background/50 border-0",
                  "focus-visible:ring-1 focus-visible:ring-primary/30",
                  "placeholder:text-muted-foreground/60"
                )}
              />
            </div>
          </div>
        )}

        {/* Notifications List with Modern Styling */}
        <div className={cn(maxHeight, "overflow-y-auto overscroll-contain")}>
          <AnimatePresence mode="popLayout">
            {filteredNotifications.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="py-16 text-center px-6"
              >
                <div className={cn(
                  "w-14 h-14 mx-auto mb-4 rounded-2xl",
                  "bg-gradient-to-br from-primary/10 to-primary/5",
                  "flex items-center justify-center",
                  "ring-1 ring-primary/10"
                )}>
                  <Bell className="h-6 w-6 text-primary/40" />
                </div>
                <h4 className="text-sm font-medium text-foreground mb-1.5">
                  {emptyState.title}
                </h4>
                <p className="text-[12px] text-muted-foreground leading-relaxed">
                  {emptyState.description}
                </p>
              </motion.div>
            ) : (
              <div className="divide-y divide-border/50">
                {filteredNotifications.map((notification, index) => {
                  const style = PRIORITY_STYLES[notification.priority];
                  const PriorityIcon = PRIORITY_ICONS[notification.priority];
                  
                  return (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.03 }}
                      className={cn(
                        "group relative px-3.5 py-3",
                        "hover:bg-muted/40 transition-all duration-200",
                        "cursor-pointer",
                        !notification.isRead && [
                          style.bg,
                          "border-l-2",
                          style.border
                        ]
                      )}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start gap-3">
                        {/* Modern Priority Indicator */}
                        <div className={cn(
                          "mt-0.5 p-1.5 rounded-lg",
                          style.bg,
                          "ring-1 ring-black/5 dark:ring-white/5",
                          "flex-shrink-0"
                        )}>
                          <PriorityIcon className={cn(
                            "h-3.5 w-3.5",
                            style.dot.replace('bg-', 'text-')
                          )} />
                        </div>
                        
                        <div className="flex-1 min-w-0 pr-2">
                          {/* Title & Time */}
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className={cn(
                              "text-[13px] font-medium line-clamp-1 leading-tight",
                              !notification.isRead ? 'text-foreground' : 'text-muted-foreground'
                            )}>
                              {notification.title}
                            </h4>
                            <span className="text-[10px] text-muted-foreground font-medium flex-shrink-0 mt-0.5">
                              {formatTime(notification.timestamp)}
                            </span>
                          </div>
                          
                          {/* Description */}
                          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed mb-2">
                            {notification.description}
                          </p>
                          
                          {/* Action Button */}
                          {notification.actionLabel && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className={cn(
                                "h-6 px-2.5 text-[10px] font-medium",
                                "bg-background/80 hover:bg-background",
                                "border-border/50"
                              )}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (notification.actionUrl) {
                                  window.open(notification.actionUrl, '_blank');
                                }
                              }}
                            >
                              {notification.actionLabel}
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {/* Hover Actions */}
                      <div className={cn(
                        "absolute top-2 right-2 flex gap-0.5",
                        "opacity-0 group-hover:opacity-100",
                        "transition-opacity duration-200",
                        "bg-background/95 backdrop-blur-sm rounded-lg",
                        "p-0.5 shadow-lg ring-1 ring-border/50"
                      )}>
                        {!notification.isRead && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkAsRead(notification.id);
                            }}
                            className={cn(
                              "h-6 w-6 p-0",
                              "hover:bg-emerald-100 hover:text-emerald-600",
                              "dark:hover:bg-emerald-950 dark:hover:text-emerald-400"
                            )}
                            title="Mark as read"
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNotification(notification.id);
                          }}
                          className={cn(
                            "h-6 w-6 p-0",
                            "hover:bg-red-100 hover:text-red-600",
                            "dark:hover:bg-red-950 dark:hover:text-red-400"
                          )}
                          title="Delete"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Modern Footer */}
        {notifications.length > 0 && (
          <div className={cn(
            "px-4 py-2.5 border-t",
            "bg-gradient-to-r from-muted/30 via-muted/20 to-transparent"
          )}>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground font-medium">
                {filteredNotifications.length} of {notifications.length}
              </span>
              {showFilter && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                  className={cn(
                    "h-6 px-2 text-[10px] font-medium",
                    showUnreadOnly && "bg-primary/10 text-primary"
                  )}
                >
                  <Filter className="h-3 w-3 mr-1" />
                  {showUnreadOnly ? 'All' : 'Unread'}
                </Button>
              )}
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

// Add custom animation
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse-subtle {
    0%, 100% {
      opacity: 1;
    }
    50% {
      opacity: 0.85;
    }
  }
  
  .animate-pulse-subtle {
    animation: pulse-subtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }
`;
if (typeof document !== 'undefined') {
  document.head.appendChild(style);
}

// Legacy export
export const NotificationCenter_Legacy = NotificationCenter;

