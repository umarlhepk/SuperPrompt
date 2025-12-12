"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  Bell, 
  CheckCheck,
  Check,
  X,
} from "lucide-react";
import { Button } from "./button";
import { Badge } from "./badge";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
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

// Expandable notification item
const NotificationItem = ({
  notification,
  onMarkAsRead,
  onDelete,
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLongDescription = notification.description.length > 50;

  const handleClick = () => {
    if (isLongDescription) {
      setIsExpanded(!isExpanded);
    }
    // Mark as read when clicked
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
  };

  return (
    <div
      className={cn(
        "p-2 rounded-md text-xs cursor-pointer transition-colors",
        notification.isRead ? "opacity-60 hover:bg-muted/30" : "bg-primary/5 hover:bg-primary/10"
      )}
      onClick={handleClick}
    >
      {/* Unread dot */}
      {!notification.isRead && (
        <div className="w-1.5 h-1.5 rounded-full bg-primary mb-1.5" />
      )}
      
      <div className="space-y-1">
        <p className="font-medium text-foreground">{notification.title}</p>
        <p className={cn(
          "text-muted-foreground",
          isExpanded ? "" : "line-clamp-2"
        )}>
          {notification.description}
        </p>
        {isLongDescription && (
          <button
            className="text-[10px] text-primary hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? "Show less" : "Read more"}
          </button>
        )}
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-muted-foreground/60">
            {formatRelativeTime(notification.timestamp)}
          </span>
          <div className="flex gap-1">
            {!notification.isRead && (
              <button
                className="h-5 w-5 flex items-center justify-center rounded hover:bg-emerald-100 hover:text-emerald-600 dark:hover:bg-emerald-950 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead(notification.id);
                }}
                title="Mark as read"
              >
                <Check className="h-3 w-3" />
              </button>
            )}
            <button
              className="h-5 w-5 flex items-center justify-center rounded hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(notification.id);
              }}
              title="Delete"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main notification center - Minimal version
export function ModernNotificationCenter({
  notifications: propNotifications,
  fetchNotifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  className
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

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
      const data = await fetchNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  // Sort by timestamp
  const sortedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }, [notifications]);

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

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className={cn("relative h-8 w-8", className)}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-72 p-0"
        align="end"
        sideOffset={8}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <span className="text-sm font-medium">Notifications</span>
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="ghost"
              className="h-6 px-2 text-[10px]"
              onClick={handleMarkAllAsRead}
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>

        {/* List */}
        <div className="max-h-64 overflow-y-auto">
          {sortedNotifications.length === 0 ? (
            <div className="py-8 text-center">
              <Bell className="h-5 w-5 text-muted-foreground/50 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">No notifications</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {sortedNotifications.slice(0, 10).map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={handleMarkAsRead}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Export both names for compatibility
export const NotificationCenterV2 = ModernNotificationCenter;

