"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, 
  Check,
  X,
  Search,
  Filter,
  CheckCheck,
  Circle,
  Sparkles,
  AlertCircle,
  Info
} from "lucide-react";
import { Button } from "./button";
import { Badge } from "./badge";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Input } from "./input";
import { cn } from "../../lib/utils";

// Notification type matching backend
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

interface NotificationCenterProps {
  notifications?: Notification[];
  fetchNotifications?: () => Promise<Notification[]>;
  onMarkAsRead?: (id: string) => Promise<void>;
  onMarkAllAsRead?: () => Promise<void>;
  onDeleteNotification?: (id: string) => Promise<void>;
  onNotificationClick?: (notification: Notification) => void;
  className?: string;
}

// Priority icon mapping
const PriorityIcon = ({ priority }: { priority: string }) => {
  switch (priority) {
    case 'high':
      return <AlertCircle className="h-3.5 w-3.5 text-red-500" />;
    case 'medium':
      return <Info className="h-3.5 w-3.5 text-amber-500" />;
    case 'low':
      return <Circle className="h-3.5 w-3.5 text-blue-500" />;
    default:
      return <Circle className="h-3.5 w-3.5 text-gray-400" />;
  }
};

// Format relative time
const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
};

// Single notification card
const NotificationCard = ({
  notification,
  onMarkAsRead,
  onDelete,
  onClick
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: (notification: Notification) => void;
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -100, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative p-3 rounded-lg transition-all duration-200 cursor-pointer",
        "hover:shadow-md",
        notification.isRead 
          ? "bg-background/50 hover:bg-muted/30" 
          : "bg-gradient-to-br from-primary/5 via-background to-background hover:from-primary/10"
      )}
      onClick={() => onClick(notification)}
    >
      {/* Unread indicator */}
      {!notification.isRead && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full"
        />
      )}

      <div className={cn("flex gap-3", !notification.isRead && "pl-2")}>
        {/* Priority Icon */}
        <div className="flex-shrink-0 mt-0.5">
          <PriorityIcon priority={notification.priority} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h4 className={cn(
              "text-sm font-medium leading-tight line-clamp-1",
              notification.isRead ? "text-muted-foreground" : "text-foreground"
            )}>
              {notification.title}
            </h4>
            <span className="text-[10px] text-muted-foreground/70 font-medium flex-shrink-0">
              {formatRelativeTime(notification.timestamp)}
            </span>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {notification.description}
          </p>

          {/* Category badge */}
          {notification.category && (
            <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
              {notification.category}
            </Badge>
          )}

          {/* Action button */}
          {notification.actionLabel && (
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-2 text-[11px] mt-1 hover:bg-primary/10 hover:text-primary"
              onClick={(e) => {
                e.stopPropagation();
                if (notification.actionUrl) {
                  window.open(notification.actionUrl, '_blank');
                }
              }}
            >
              {notification.actionLabel} →
            </Button>
          )}
        </div>

        {/* Hover Actions */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex flex-col gap-1"
            >
              {!notification.isRead && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 rounded-md hover:bg-emerald-100 hover:text-emerald-600 dark:hover:bg-emerald-950"
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsRead(notification.id);
                  }}
                  title="Mark as read"
                >
                  <Check className="h-3 w-3" />
                </Button>
              )}
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 rounded-md hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(notification.id);
                }}
                title="Delete"
              >
                <X className="h-3 w-3" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Main notification center
export function ModernNotificationCenter({
  notifications: propNotifications,
  fetchNotifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onNotificationClick,
  className
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUnread, setFilterUnread] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load notifications
  useEffect(() => {
    if (propNotifications) {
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

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    let filtered = notifications;
    
    if (filterUnread) {
      filtered = filtered.filter(n => !n.isRead);
    }
    
    if (searchQuery) {
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return filtered.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [notifications, searchQuery, filterUnread]);

  const unreadCount = useMemo(
    () => notifications.filter(n => !n.isRead).length,
    [notifications]
  );

  // Handle mark as read
  const handleMarkAsRead = async (id: string) => {
    if (onMarkAsRead) {
      await onMarkAsRead(id);
    }
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  };

  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    if (onMarkAllAsRead) {
      await onMarkAllAsRead();
    }
    setNotifications(prev =>
      prev.map(n => ({ ...n, isRead: true }))
    );
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (onDeleteNotification) {
      await onDeleteNotification(id);
    }
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Handle click
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    onNotificationClick?.(notification);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className={cn(
            "relative h-8 w-8 rounded-full",
            "hover:bg-muted/50 transition-all duration-200",
            className
          )}
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <motion.div
            animate={unreadCount > 0 ? { rotate: [0, -10, 10, -10, 0] } : {}}
            transition={{ duration: 0.5, repeat: 0 }}
          >
            <Bell className="h-4 w-4" />
          </motion.div>
          
          {unreadCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold shadow-lg"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.div>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[380px] p-0 shadow-xl border bg-background/95 backdrop-blur-xl"
        align="end"
        side="bottom"
        sideOffset={8}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-background via-primary/5 to-background">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                {unreadCount} new
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-[11px]"
                onClick={handleMarkAllAsRead}
              >
                <CheckCheck className="h-3 w-3 mr-1" />
                Clear all
              </Button>
            )}
          </div>
        </div>

        {/* Search & Filter */}
        {notifications.length > 0 && (
          <div className="p-3 space-y-2 border-b bg-muted/20">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-xs bg-background/50 border-muted"
              />
            </div>

            <Button
              size="sm"
              variant={filterUnread ? "default" : "outline"}
              className="w-full h-7 text-[11px]"
              onClick={() => setFilterUnread(!filterUnread)}
            >
              <Filter className="h-3 w-3 mr-1.5" />
              {filterUnread ? 'Show all' : 'Unread only'}
            </Button>
          </div>
        )}

        {/* Notifications List */}
        <div className="max-h-[420px] overflow-y-auto">
          {loading ? (
            <div className="py-12 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="inline-block"
              >
                <Sparkles className="h-6 w-6 text-primary" />
              </motion.div>
              <p className="text-xs text-muted-foreground mt-2">Loading...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="py-16 text-center px-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring" }}
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mx-auto mb-3">
                  <Bell className="h-6 w-6 text-primary/50" />
                </div>
                <h4 className="text-sm font-medium text-foreground mb-1">
                  All caught up!
                </h4>
                <p className="text-xs text-muted-foreground">
                  {searchQuery || filterUnread 
                    ? "No notifications match your filters"
                    : "You have no new notifications"}
                </p>
              </motion.div>
            </div>
          ) : (
            <div className="p-2 space-y-1.5">
              <AnimatePresence mode="popLayout">
                {filteredNotifications.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={handleMarkAsRead}
                    onDelete={handleDelete}
                    onClick={handleNotificationClick}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer Stats */}
        {notifications.length > 0 && (
          <div className="px-4 py-2 border-t bg-muted/10 text-center">
            <p className="text-[10px] text-muted-foreground">
              {notifications.length} total · {unreadCount} unread
            </p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

// Export both names for compatibility
export const NotificationCenterV2 = ModernNotificationCenter;

