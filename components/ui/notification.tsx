"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Input } from "./input";
import { 
  Bell, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  Star,
  Download,
  Settings2
} from "lucide-react";

// Simplified notification types for extension
export type NotificationPriority = 'low' | 'medium' | 'high' | 'critical';
export type NotificationCategory = 'system' | 'security' | 'billing' | 'feature';
export type NotificationStatus = 'unread' | 'read' | 'starred';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  status: NotificationStatus;
  timestamp: Date;
  actionUrl?: string;
  actionLabel?: string;
}

// Minimal mock data
const mockNotifications: NotificationItem[] = [
  {
    id: 'notif_001',
    title: 'Security Alert',
    message: 'New login detected from Chrome on Windows',
    category: 'security',
    priority: 'high',
    status: 'unread',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    actionLabel: 'Review'
  },
  {
    id: 'notif_002',
    title: 'System Maintenance',
    message: 'Scheduled maintenance Dec 15th, 2-4 AM PST',
    category: 'system',
    priority: 'medium',
    status: 'unread',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    id: 'notif_003',
    title: 'Usage Warning',
    message: 'You\'ve used 85% of your monthly quota',
    category: 'billing',
    priority: 'high',
    status: 'read',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
    actionLabel: 'Upgrade'
  },
  {
    id: 'notif_004',
    title: 'New Feature',
    message: 'Advanced Analytics dashboard is now available',
    category: 'feature',
    priority: 'low',
    status: 'starred',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
  }
];

const CATEGORY_COLORS = {
  system: 'bg-slate-500',
  security: 'bg-red-500',
  billing: 'bg-emerald-500',
  feature: 'bg-violet-500'
};

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotifications = useMemo(() => {
    if (!searchQuery) return notifications;
    return notifications.filter(notification =>
      notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [notifications, searchQuery]);

  const unreadCount = useMemo(() => 
    notifications.filter(n => n.status === 'unread').length
  , [notifications]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, status: 'read' as NotificationStatus }
          : notification
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, status: 'read' as NotificationStatus }))
    );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const formatTime = useCallback((date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'now';
    if (diffMinutes < 60) return `${diffMinutes}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  }, []);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button 
          size="icon" 
          variant="ghost" 
          className="relative h-8 w-8 hover:bg-muted/50 transition-colors duration-200" 
          aria-label={`Notifications (${unreadCount} unread)`}
        >
          <Bell size={16} className="text-foreground/70 hover:text-foreground" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center bg-red-500 hover:bg-red-500 text-white text-[11px] px-1 font-bold border-2 border-background shadow-sm">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      
      <PopoverContent 
        className="w-72 p-0 shadow-xl border bg-background" 
        align="end"
        side="bottom"
        sideOffset={4}
      >
        {/* Ultra-minimal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold text-sm text-foreground">
            Notifications
          </h3>
          
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
              onClick={markAllAsRead}
            >
              Clear all
            </Button>
          )}
        </div>

        {/* Minimal Search */}
        {notifications.length > 2 && (
          <div className="px-4 pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-8 text-xs bg-muted/30 border-0 focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>
        )}

        {/* Clean Notifications List */}
        <div className="max-h-80 overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <div className="py-12 text-center">
              <Bell className="h-8 w-8 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-xs text-muted-foreground">
                {searchQuery ? "No notifications found" : "You're all caught up"}
              </p>
            </div>
          ) : (
            <div>
              {filteredNotifications.map((notification, index) => {
                const isUnread = notification.status === 'unread';

                return (
                  <div
                    key={notification.id}
                    className={`px-4 py-3 hover:bg-muted/30 transition-all duration-200 group relative ${
                      index !== filteredNotifications.length - 1 ? 'border-b border-border/50' : ''
                    }`}
                  >
                    <div className="flex gap-3">
                      {/* Minimal Status Indicator */}
                      <div className="flex-shrink-0 pt-0.5">
                        {isUnread ? (
                          <div className={`w-2 h-2 rounded-full ${CATEGORY_COLORS[notification.category]}`} />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className={`text-sm font-medium leading-tight ${
                            isUnread 
                              ? 'text-foreground' 
                              : 'text-muted-foreground'
                          }`}>
                            {notification.title}
                          </h4>
                          
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span className="text-xs text-muted-foreground/70">
                              {formatTime(notification.timestamp)}
                            </span>
                            
                            {/* Minimal Actions */}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center">
                              {isUnread && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 hover:bg-green-500/20"
                                  onClick={() => markAsRead(notification.id)}
                                  title="Mark as read"
                                >
                                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                                </Button>
                              )}
                              
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 hover:bg-red-500/20"
                                onClick={() => deleteNotification(notification.id)}
                                title="Remove"
                              >
                                <X className="h-3 w-3 text-muted-foreground hover:text-red-500" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                          {notification.message}
                        </p>

                        {/* Minimal Action Button */}
                        {notification.actionLabel && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-3 mt-2 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
                            onClick={() => {
                              if (notification.actionUrl) {
                                window.open(notification.actionUrl, '_blank');
                              }
                              markAsRead(notification.id);
                            }}
                          >
                            {notification.actionLabel}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Export for backward compatibility
export const NotificationPopover = NotificationCenter; 