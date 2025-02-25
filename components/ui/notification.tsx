"use client";

import { Badge } from "./badge";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Bell, Trash2, Check, X } from "lucide-react";
import { useState } from "react";

const initialNotifications = [
  {
    id: 1,
    user: "Chris Tompson",
    action: "requested review on",
    target: "PR #42: Feature implementation",
    timestamp: "15 minutes ago",
    unread: true,
  },
  {
    id: 2,
    user: "Emma Davis",
    action: "shared",
    target: "New component library",
    timestamp: "45 minutes ago",
    unread: true,
  },
  {
    id: 3,
    user: "James Wilson",
    action: "assigned you to",
    target: "API integration task",
    timestamp: "4 hours ago",
    unread: false,
  },
  {
    id: 4,
    user: "Alex Morgan",
    action: "replied to your comment in",
    target: "Authentication flow",
    timestamp: "12 hours ago",
    unread: false,
  },
  {
    id: 5,
    user: "Sarah Chen",
    action: "commented on",
    target: "Dashboard redesign",
    timestamp: "2 days ago",
    unread: false,
  },
  {
    id: 6,
    user: "Miky Derya",
    action: "mentioned you in",
    target: "Origin UI open graph image",
    timestamp: "2 weeks ago",
    unread: false,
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

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="icon" variant="outline" className="relative" aria-label="Open notifications">
          <Bell size={16} strokeWidth={2} aria-hidden="true" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-2 left-full min-w-5 -translate-x-1/2 px-1">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-1">
        <div className="flex items-center justify-between px-3 py-2">
          <div className="text-sm font-semibold">Notifications</div>
          {notifications.length > 0 && (
            <div className="flex items-center gap-2">
              <button 
                className="text-xs font-medium hover:underline text-muted-foreground hover:text-foreground" 
                onClick={toggleSelectionMode}
              >
                {selectionMode ? "Cancel" : "Select"}
              </button>
              {!selectionMode && unreadCount > 0 && (
                <button 
                  className="text-xs font-medium hover:underline" 
                  onClick={handleMarkAllAsRead}
                >
                  Mark all read
                </button>
              )}
            </div>
          )}
        </div>
        
        {notifications.length > 0 && (
          <div className="flex items-center justify-between px-3 pb-2">
            <div className="text-xs text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread` : "All read"}
            </div>
            <div className="flex items-center gap-2">
              {selectionMode && selectedNotifications.length > 0 && (
                <button 
                  className="text-xs font-medium hover:underline text-red-500" 
                  onClick={handleDeleteSelected}
                >
                  Delete selected
                </button>
              )}
              {!selectionMode && (
                <button 
                  className="text-xs font-medium hover:underline text-muted-foreground hover:text-foreground" 
                  onClick={handleClearAll}
                >
                  Clear all
                </button>
              )}
            </div>
          </div>
        )}
        
        <div
          role="separator"
          aria-orientation="horizontal"
          className="-mx-1 my-1 h-px bg-border"
        ></div>
        {notifications.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No notifications
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`relative rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent group ${
                selectionMode && selectedNotifications.includes(notification.id) ? "bg-accent/50" : ""
              }`}
            >
              <div className="relative flex items-start pe-3">
                {selectionMode && (
                  <div className="mr-2 flex h-5 items-center">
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
                    className="text-left text-foreground/80 after:absolute after:inset-0"
                    onClick={() => handleNotificationClick(notification.id)}
                  >
                    <span className="font-medium text-foreground hover:underline">
                      {notification.user}
                    </span>{" "}
                    {notification.action}{" "}
                    <span className="font-medium text-foreground hover:underline">
                      {notification.target}
                    </span>
                    .
                  </button>
                  <div className="text-xs text-muted-foreground">{notification.timestamp}</div>
                </div>
                {notification.unread && !selectionMode && (
                  <div className="absolute end-0 self-center">
                    <span className="sr-only">Unread</span>
                    <Dot />
                  </div>
                )}
                {!selectionMode && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setNotifications(notifications.filter(n => n.id !== notification.id));
                    }}
                    className="absolute right-1 top-1 p-1 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </PopoverContent>
    </Popover>
  );
} 