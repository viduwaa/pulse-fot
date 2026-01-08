"use client"

import type React from "react"

import { useState } from "react"
import {
  Bell,
  CheckCheck,
  Trash2,
  Settings,
  AtSign,
  ListTodo,
  Clock,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  MoreHorizontal,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import type { Notification } from "@/lib/types"

const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "mention",
    title: "You were mentioned",
    message: "Dr. Perera mentioned you in a comment on 'Grant Proposal Submission'",
    read: false,
    actionUrl: "/tasks/t3",
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "2",
    type: "deadline",
    title: "Deadline Approaching",
    message: "'Student Evaluation Forms' is due in 2 days",
    read: false,
    actionUrl: "/tasks/t6",
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: "3",
    type: "assignment",
    title: "New Task Assigned",
    message: "You have been assigned to 'Annual Budget Review' by Admin",
    read: false,
    actionUrl: "/tasks/t7",
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
  },
  {
    id: "4",
    type: "comment",
    title: "New Comment",
    message: "Dr. Fernando commented on 'Research Paper Review'",
    read: true,
    actionUrl: "/tasks/t2",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: "5",
    type: "update",
    title: "Task Updated",
    message: "'Complete Semester Report' status changed to In Progress",
    read: true,
    actionUrl: "/tasks/t4",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: "6",
    type: "system",
    title: "Weekly Report Available",
    message: "Your weekly performance report is now available for review",
    read: true,
    actionUrl: "/reports",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: "7",
    type: "deadline",
    title: "Overdue Task",
    message: "'Research Paper Review' is now overdue by 1 day",
    read: false,
    actionUrl: "/tasks/t3",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
  },
]

const notificationIcons: Record<Notification["type"], React.ReactNode> = {
  mention: <AtSign className="w-4 h-4" />,
  assignment: <ListTodo className="w-4 h-4" />,
  deadline: <Clock className="w-4 h-4" />,
  comment: <MessageSquare className="w-4 h-4" />,
  update: <RefreshCw className="w-4 h-4" />,
  system: <AlertCircle className="w-4 h-4" />,
}

const notificationColors: Record<Notification["type"], string> = {
  mention: "bg-pink-100 text-pink-600 dark:bg-pink-900 dark:text-pink-400",
  assignment: "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400",
  deadline: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400",
  comment: "bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400",
  update: "bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-400",
  system: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return date.toLocaleDateString()
}

interface NotificationItemProps {
  notification: Notification
  onMarkRead: (id: string) => void
  onDelete: (id: string) => void
  onClick: () => void
}

function NotificationItem({ notification, onMarkRead, onDelete, onClick }: NotificationItemProps) {
  return (
    <div
      className={cn(
        "flex gap-3 p-4 hover:bg-muted/50 cursor-pointer transition-colors border-l-2",
        notification.read ? "border-transparent" : "border-primary bg-primary/5",
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0",
          notificationColors[notification.type],
        )}
      >
        {notificationIcons[notification.type]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm font-medium", !notification.read && "text-foreground")}>{notification.title}</p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-6 w-6 -mt-1">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!notification.read && (
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation()
                    onMarkRead(notification.id)
                  }}
                >
                  <CheckCheck className="w-4 h-4 mr-2" />
                  Mark as read
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(notification.id)
                }}
                className="text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{notification.message}</p>
        <p className="text-xs text-muted-foreground mt-2">{formatTimeAgo(notification.createdAt)}</p>
      </div>
    </div>
  )
}

interface NotificationsCenterProps {
  onTaskSelect: (taskId: string) => void
}

export function NotificationsCenter({ onTaskSelect }: NotificationsCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  const [activeTab, setActiveTab] = useState("all")

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleMarkRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const handleDelete = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const handleClearAll = () => {
    setNotifications([])
  }

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "unread") return !n.read
    if (activeTab === "mentions") return n.type === "mention"
    if (activeTab === "deadlines") return n.type === "deadline"
    return true
  })

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-border bg-background">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Notifications</h1>
              <p className="text-muted-foreground text-sm">
                {unreadCount > 0 ? `${unreadCount} unread notifications` : "All caught up!"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={unreadCount === 0}>
              <CheckCheck className="w-4 h-4 mr-2" />
              Mark all read
            </Button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Settings className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Notification Settings</SheetTitle>
                  <SheetDescription>Configure how you receive notifications</SheetDescription>
                </SheetHeader>
                <div className="space-y-6 mt-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium">Email Notifications</h4>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-mentions">Mentions</Label>
                      <Switch id="email-mentions" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-assignments">New Assignments</Label>
                      <Switch id="email-assignments" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-deadlines">Deadline Reminders</Label>
                      <Switch id="email-deadlines" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email-comments">Comments</Label>
                      <Switch id="email-comments" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium">Push Notifications</h4>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="push-all">Enable Push Notifications</Label>
                      <Switch id="push-all" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="push-sound">Sound</Label>
                      <Switch id="push-sound" defaultChecked />
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">
              All
              <Badge variant="secondary" className="ml-2">
                {notifications.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="unread">
              Unread
              {unreadCount > 0 && (
                <Badge variant="default" className="ml-2">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="mentions">Mentions</TabsTrigger>
            <TabsTrigger value="deadlines">Deadlines</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Notification List */}
      <ScrollArea className="flex-1">
        {filteredNotifications.length > 0 ? (
          <div className="divide-y divide-border">
            {filteredNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkRead={handleMarkRead}
                onDelete={handleDelete}
                onClick={() => {
                  handleMarkRead(notification.id)
                  if (notification.actionUrl?.startsWith("/tasks/")) {
                    onTaskSelect(notification.actionUrl.replace("/tasks/", ""))
                  }
                }}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Bell className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg font-medium">No notifications</p>
            <p className="text-sm">You're all caught up!</p>
          </div>
        )}
      </ScrollArea>

      {/* Footer Actions */}
      {notifications.length > 0 && (
        <div className="flex-shrink-0 p-4 border-t border-border bg-muted/30">
          <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={handleClearAll}>
            <Trash2 className="w-4 h-4 mr-2" />
            Clear all notifications
          </Button>
        </div>
      )}
    </div>
  )
}
