"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, 
  Check,
  X,
  CheckCheck,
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

// Simple notification item
const NotificationItem = ({
  notification,
  onMarkAsRead,
  onDelete,
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
}) => (
  <div
    className={cn(
      "flex items-start gap-2 p-2 rounded-md text-xs",
      notification.isRead ? "opacity-60" : "bg-primary/5"
    )}
  >
    {/* Unread dot */}
    {!notification.isRead && (
      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
    )}
    
    <div className="flex-1 min-w-0">
      <p className="font-medium text-foreground truncate">{notification.title}</p>
      <p className="text-muted-foreground line-clamp-1">{notification.description}</p>
      <span className="text-[10px] text-muted-foreground/60">
        {formatRelativeTime(notification.timestamp)}
      </span>
    </div>
    
    {/* Actions */}
    <div className="flex gap-0.5 flex-shrink-0">
      {!notification.isRead && (
        <Button
          size="icon"
          variant="ghost"
          className="h-5 w-5"
          onClick={() => onMarkAsRead(notification.id)}
        >
          <Check className="h-3 w-3" />
        </Button>
      )}
      <Button
        size="icon"
        variant="ghost"
        className="h-5 w-5 text-muted-foreground hover:text-red-500"
        onClick={() => onDelete(notification.id)}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  </div>
);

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

