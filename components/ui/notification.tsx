"use client";

import { Badge } from "./badge";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Bell, Trash2, Check, X, Filter, Clock, AlertCircle, Info, Settings, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Separator } from "./separator";

const initialNotifications = [
  {
    id: 1,
    user: "Chris Tompson",
    action: "requested review on",
    target: "PR #42: Feature implementation",
    timestamp: "15 minutes ago",
    unread: true,
    type: "mention",
  },
  {
    id: 2,
    user: "Emma Davis",
    action: "shared",
    target: "New component library",
    timestamp: "45 minutes ago",
    unread: true,
    type: "share",
  },
  {
    id: 3,
    user: "James Wilson",
    action: "assigned you to",
    target: "API integration task",
    timestamp: "4 hours ago",
    unread: false,
    type: "assignment",
  },
  {
    id: 4,
    user: "Alex Morgan",
    action: "replied to your comment in",
    target: "Authentication flow",
    timestamp: "12 hours ago",
    unread: false,
    type: "comment",
  },
  {
    id: 5,
    user: "Sarah Chen",
    action: "commented on",
    target: "Dashboard redesign",
    timestamp: "2 days ago",
    unread: false,
    type: "comment",
  },
  {
    id: 6,
    user: "Miky Derya",
    action: "mentioned you in",
    target: "Origin UI open graph image",
    timestamp: "2 weeks ago",
    unread: false,
    type: "mention",
  },
];

function Dot({ className }: { className?: string }) {
  return (
    <svg
      width="6"
      height="6"
      fill="currentColor"
      viewBox="0 0 6 6"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="3" cy="3" r="3" />
    </svg>
  );
}

export function NotificationPopover() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [selectedNotifications, setSelectedNotifications] = useState<number[]>([]);
  const unreadCount = notifications.filter((n) => n.unread).length;
  const [selectionMode, setSelectionMode] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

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
    if (activeTab === "all") return true;
    if (activeTab === "unread") return notification.unread;
    return notification.type === activeTab;
  });

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          size="icon" 
          variant="outline" 
          className="relative hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-colors" 
          aria-label="Open notifications"
        >
          <Bell size={16} strokeWidth={2} aria-hidden="true" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 -right-2 min-w-5 h-5 flex items-center justify-center bg-primary text-primary-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[350px] p-0 shadow-lg border-border" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="text-base font-semibold">Notifications</div>
          <div className="flex items-center gap-1">
            {notifications.length > 0 && (
              <>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={toggleSelectionMode}
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                >
                  <Filter className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={handleClearAll}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
        
        {isFilterOpen && (
          <div className="px-4 py-2 border-b border-border bg-muted/30">
            <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-4 h-8">
                <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                <TabsTrigger value="unread" className="text-xs">Unread</TabsTrigger>
                <TabsTrigger value="mention" className="text-xs">Mentions</TabsTrigger>
                <TabsTrigger value="comment" className="text-xs">Comments</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        )}
        
        {selectionMode && (
          <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
            <div className="text-xs text-muted-foreground">
              {selectedNotifications.length > 0 
                ? `${selectedNotifications.length} selected` 
                : "Select notifications"}
            </div>
            <div className="flex items-center gap-2">
              {selectedNotifications.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-7 px-2 text-xs text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                  onClick={handleDeleteSelected}
                >
                  Delete
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 px-2 text-xs"
                onClick={toggleSelectionMode}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        
        <div className="max-h-[350px] overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <div className="py-8 text-center">
              <div className="flex justify-center mb-2">
                <Bell className="h-10 w-10 text-muted-foreground/50" />
              </div>
              <p className="text-sm text-muted-foreground">No notifications</p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                {activeTab !== "all" ? "Try changing your filter" : "You're all caught up!"}
              </p>
            </div>
          ) : (
            <>
              {unreadCount > 0 && !selectionMode && (
                <div className="flex items-center justify-between px-4 py-2 bg-muted/20">
                  <div className="text-xs text-muted-foreground">
                    {unreadCount} unread
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 px-2 text-xs text-primary hover:text-primary/90"
                    onClick={handleMarkAllAsRead}
                  >
                    Mark all read
                  </Button>
                </div>
              )}
              
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`relative px-4 py-3 text-sm transition-colors hover:bg-accent/50 border-b border-border/50 group ${
                    notification.unread ? "bg-primary/5" : ""
                  } ${
                    selectionMode && selectedNotifications.includes(notification.id) ? "bg-accent/50" : ""
                  }`}
                >
                  <div className="relative flex items-start">
                    {selectionMode && (
                      <div className="mr-3 flex h-5 items-center">
                        <button
                          onClick={() => toggleNotificationSelection(notification.id)}
                          className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
                            selectedNotifications.includes(notification.id) 
                              ? "border-primary bg-primary text-primary-foreground" 
                              : "border-primary"
                          }`}
                        >
                          {selectedNotifications.includes(notification.id) && (
                            <Check className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    )}
                    <div className="flex-1 space-y-1">
                      <button
                        className="text-left text-foreground/90 after:absolute after:inset-0 w-full"
                        onClick={() => handleNotificationClick(notification.id)}
                      >
                        <span className="font-medium text-foreground">
                          {notification.user}
                        </span>{" "}
                        {notification.action}{" "}
                        <span className="font-medium text-foreground">
                          {notification.target}
                        </span>
                      </button>
                      <div className="text-xs text-muted-foreground flex items-center">
                        {notification.timestamp}
                        {notification.unread && (
                          <>
                            <span className="mx-1.5 text-muted-foreground/30">•</span>
                            <span className="text-primary font-medium">New</span>
                          </>
                        )}
                      </div>
                    </div>
                    {!selectionMode && (
                      <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          onClick={(e) => {
                            e.stopPropagation();
                            setNotifications(notifications.filter(n => n.id !== notification.id));
                          }}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
        
        <div className="px-4 py-2 border-t border-border bg-muted/20 flex items-center justify-between">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <Settings className="h-3.5 w-3.5 mr-1.5" />
            Settings
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <Info className="h-3.5 w-3.5 mr-1.5" />
            Help
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
} 