"use client";

import React, { useState, useCallback, useMemo, useRef } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Input } from "./input";
import { 
  Bell, 
  Search, 
  Settings, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  Star,
  Download,
  TrendingUp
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

// Compact mock data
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

const CATEGORY_CONFIG = {
  system: { icon: Settings, color: 'bg-blue-500' },
  security: { icon: AlertTriangle, color: 'bg-red-500' },
  billing: { icon: Download, color: 'bg-green-500' },
  feature: { icon: Star, color: 'bg-purple-500' }
};

const PRIORITY_CONFIG = {
  low: { color: 'text-gray-500' },
  medium: { color: 'text-blue-500' },
  high: { color: 'text-orange-500' },
  critical: { color: 'text-red-500' }
};

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotifications = useMemo(() => {
    if (!searchQuery) return notifications;
    
    return notifications.filter(notification =>
      notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [notifications, searchQuery]);

  const stats = useMemo(() => {
    const unread = notifications.filter(n => n.status === 'unread').length;
    const critical = notifications.filter(n => n.priority === 'critical').length;
    const high = notifications.filter(n => n.priority === 'high' && n.status === 'unread').length;
    return { unread, urgent: critical + high };
  }, [notifications]);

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
          className="relative hover:bg-muted transition-colors" 
          aria-label={`Notifications (${stats.unread} unread)`}
        >
          <Bell size={16} />
          {stats.unread > 0 && (
            <Badge className="absolute -top-1 -right-1 min-w-4 h-4 flex items-center justify-center bg-red-500 text-white text-xs px-1">
              {stats.unread > 9 ? "9+" : stats.unread}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      
      <PopoverContent 
        className="w-80 p-0 shadow-lg" 
        align="end"
        side="bottom"
        sideOffset={8}
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/30">
          <div className="flex items-center gap-2">
            <h3 className="font-medium text-sm">Notifications</h3>
            {stats.unread > 0 && (
              <Badge variant="secondary" className="text-xs px-1.5 py-0">
                {stats.unread} new
              </Badge>
            )}
          </div>
          
          {stats.unread > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 text-xs text-primary hover:text-primary/80"
              onClick={markAllAsRead}
            >
              Mark all read
            </Button>
          )}
        </div>

        {/* Compact Search */}
        {notifications.length > 3 && (
          <div className="p-2">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-7 h-7 text-xs bg-muted/50 border-0"
              />
            </div>
          </div>
        )}

        {/* Notifications List */}
        <div className="max-h-64 overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <div className="py-8 text-center">
              <Bell className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">
                {searchQuery ? "No matches found" : "All caught up!"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredNotifications.map((notification) => {
                const categoryConfig = CATEGORY_CONFIG[notification.category];
                const IconComponent = categoryConfig.icon;
                const isUnread = notification.status === 'unread';

                return (
                  <div
                    key={notification.id}
                    className={`px-3 py-2 hover:bg-muted/50 transition-colors group ${
                      isUnread ? 'bg-primary/5 border-l-2 border-l-primary' : ''
                    }`}
                  >
                    <div className="flex gap-2">
                      {/* Compact Icon */}
                      <div className={`p-1 rounded ${categoryConfig.color} flex-shrink-0 mt-0.5`}>
                        <IconComponent className="h-2.5 w-2.5 text-white" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="text-xs font-medium text-foreground line-clamp-1">
                            {notification.title}
                            {isUnread && (
                              <span className="ml-1 inline-block w-1.5 h-1.5 bg-primary rounded-full" />
                            )}
                          </h4>
                          
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <span className="text-xs text-muted-foreground">
                              {formatTime(notification.timestamp)}
                            </span>
                            
                            {/* Quick actions */}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                              {isUnread && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-4 w-4 p-0 hover:bg-primary/20"
                                  onClick={() => markAsRead(notification.id)}
                                  title="Mark as read"
                                >
                                  <CheckCircle2 className="h-2.5 w-2.5" />
                                </Button>
                              )}
                              
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-4 w-4 p-0 hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                                onClick={() => deleteNotification(notification.id)}
                                title="Delete"
                              >
                                <X className="h-2.5 w-2.5" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                          {notification.message}
                        </p>

                        {/* Action button */}
                        {notification.actionLabel && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-5 px-2 mt-1 text-xs text-primary hover:text-primary/80 hover:bg-primary/10"
                            onClick={() => {
                              // Handle action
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

        {/* Compact Footer */}
        {filteredNotifications.length > 0 && (
          <div className="px-3 py-2 border-t bg-muted/20 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
            </span>
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-5 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setIsOpen(false)}
            >
              <Settings className="h-3 w-3 mr-1" />
              Settings
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

// Export for backward compatibility
export const NotificationPopover = NotificationCenter; 