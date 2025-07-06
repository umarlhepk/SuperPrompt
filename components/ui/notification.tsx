"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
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
  Trash2,
  CheckCheck,
  Filter
} from "lucide-react";
import { useNotificationStore } from "../../lib/store/useNotificationStore";

// Notification interface aligned with RigidUI patterns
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
}

// Priority color mappings
const PRIORITY_COLORS = {
  low: 'bg-slate-500',
  medium: 'bg-amber-500',
  high: 'bg-red-500'
};

// Default notification functions
const defaultFetchNotifications = async (): Promise<Notification[]> => {
  // Mock data for demonstration
  return [
    {
      id: 'notif_001',
      title: 'Security Alert',
      description: 'New login detected from Chrome on Windows',
      priority: 'high',
      isRead: false,
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      category: 'security',
      actionLabel: 'Review'
    },
    {
      id: 'notif_002',
      title: 'System Maintenance',
      description: 'Scheduled maintenance Dec 15th, 2-4 AM PST',
      priority: 'medium',
      isRead: false,
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      category: 'system'
    },
    {
      id: 'notif_003',
      title: 'Usage Warning',
      description: 'You\'ve used 85% of your monthly quota',
      priority: 'high',
      isRead: true,
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      category: 'billing',
      actionLabel: 'Upgrade'
    }
  ];
};

const defaultMarkAsRead = async (id: string): Promise<void> => {
  console.log(`Marking notification ${id} as read`);
};

const defaultMarkAllAsRead = async (): Promise<void> => {
  console.log('Marking all notifications as read');
};

const defaultDeleteNotification = async (id: string): Promise<void> => {
  console.log(`Deleting notification ${id}`);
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
  enableBrowserNotifications?: boolean;
  maxHeight?: string;
  showFilter?: boolean;
  showMarkAllRead?: boolean;
  enableRealTimeUpdates?: boolean;
  updateInterval?: number;
  emptyState?: {
    title?: string;
    description?: string;
  };
}

export function NotificationCenter({
  className = '',
  variant = 'popover',
  notifications: propNotifications,
  fetchNotifications = defaultFetchNotifications,
  onMarkAsRead = defaultMarkAsRead,
  onMarkAllAsRead = defaultMarkAllAsRead,
  onDeleteNotification = defaultDeleteNotification,
  onNotificationClick,
  enableBrowserNotifications = false,
  maxHeight = 'h-96',
  showFilter = true,
  showMarkAllRead = true,
  enableRealTimeUpdates = false,
  updateInterval = 30000,
  emptyState = {
    title: "No notifications",
    description: "New notifications will appear here."
  }
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load notifications
  useEffect(() => {
    if (propNotifications) {
      setNotifications(propNotifications);
    } else {
      loadNotifications();
    }
  }, [propNotifications]);

  // Real-time updates
  useEffect(() => {
    if (enableRealTimeUpdates && !propNotifications) {
      const interval = setInterval(loadNotifications, updateInterval);
      return () => clearInterval(interval);
    }
  }, [enableRealTimeUpdates, updateInterval, propNotifications]);

  // Browser notifications permission
  useEffect(() => {
    if (enableBrowserNotifications && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }
  }, [enableBrowserNotifications]);

  const loadNotifications = async () => {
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

  if (variant === 'full') {
    // Full variant implementation
    return (
      <div className={`w-full max-w-2xl ${className}`}>
        <div className="bg-background border rounded-lg shadow-sm">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <h2 className="text-lg font-semibold">Notifications</h2>
              {unreadCount > 0 && (
                <Badge variant="secondary">{unreadCount} new</Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              {showFilter && (
                <Button
                  variant={showUnreadOnly ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                  className="text-xs"
                >
                  <Filter className="h-3 w-3 mr-1" />
                  {showUnreadOnly ? 'All' : 'Unread'}
                </Button>
              )}
              
              {showMarkAllRead && unreadCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleMarkAllAsRead}
                  className="text-xs"
                >
                  <CheckCheck className="h-3 w-3 mr-1" />
                  Mark all read
                </Button>
              )}
            </div>
          </div>

          {/* Search */}
          {notifications.length > 0 && (
            <div className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search notifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          )}

          {/* Notifications List */}
          <div className={`${maxHeight} overflow-y-auto`}>
            {filteredNotifications.length === 0 ? (
              <div className="py-12 text-center">
                <Bell className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">
                  {emptyState.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {emptyState.description}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 hover:bg-muted/50 transition-colors cursor-pointer group ${
                      !notification.isRead ? 'bg-muted/20' : ''
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-2 ${PRIORITY_COLORS[notification.priority]}`} />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <h4 className={`text-sm font-medium ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {notification.title}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              {notification.description}
                            </p>
                            {notification.actionLabel && (
                              <Button size="sm" variant="outline" className="mt-2 text-xs">
                                {notification.actionLabel}
                              </Button>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-xs text-muted-foreground">
                              {formatTime(notification.timestamp)}
                            </span>
                            
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!notification.isRead && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMarkAsRead(notification.id);
                                  }}
                                  className="h-6 w-6 p-0"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                </Button>
                              )}
                              
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteNotification(notification.id);
                                }}
                                className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Popover variant implementation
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
        className="w-80 p-0 shadow-xl border bg-background" 
        align="end"
        side="bottom"
        sideOffset={4}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold text-sm text-foreground">
            Notifications
          </h3>
          
          <div className="flex items-center gap-2">
            {showFilter && notifications.length > 0 && (
              <Button
                variant={showUnreadOnly ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                className="h-6 px-2 text-xs"
              >
                {showUnreadOnly ? 'All' : 'Unread'}
              </Button>
            )}
            
            {showMarkAllRead && unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                onClick={handleMarkAllAsRead}
              >
                Clear all
              </Button>
            )}
          </div>
        </div>

        {/* Search */}
        {notifications.length > 2 && (
          <div className="px-4 py-2 border-b">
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

        {/* Notifications List */}
        <div className="max-h-80 overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <div className="py-12 text-center">
              <Bell className="h-8 w-8 text-muted-foreground/50 mx-auto mb-3" />
              <h4 className="text-sm font-medium text-muted-foreground mb-1">
                {emptyState.title}
              </h4>
              <p className="text-xs text-muted-foreground">
                {emptyState.description}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`px-4 py-3 hover:bg-muted/50 transition-all duration-200 cursor-pointer group relative ${
                    !notification.isRead 
                      ? 'bg-gradient-to-r from-muted/30 to-transparent border-l-2 border-l-primary' 
                      : ''
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2 ${PRIORITY_COLORS[notification.priority]}`} />
                    
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className={`text-xs font-medium line-clamp-1 ${
                          !notification.isRead ? 'text-foreground' : 'text-muted-foreground'
                        }`}>
                          {notification.title}
                        </h4>
                        <span className="text-[10px] text-muted-foreground ml-2 flex-shrink-0">
                          {formatTime(notification.timestamp)}
                        </span>
                      </div>
                      
                      <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                        {notification.description}
                      </p>
                      
                      {notification.actionLabel && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="mt-2 h-6 px-2 text-[10px] bg-background/50 hover:bg-background"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {notification.actionLabel}
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {/* Action buttons on hover */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-background/80 backdrop-blur-sm rounded p-1">
                    {!notification.isRead && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkAsRead(notification.id);
                        }}
                        className="h-5 w-5 p-0 hover:bg-emerald-100 hover:text-emerald-600"
                        title="Mark as read"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                      </Button>
                    )}
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNotification(notification.id);
                      }}
                      className="h-5 w-5 p-0 hover:bg-red-100 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Legacy export for backward compatibility
export const NotificationPopover = NotificationCenter; 