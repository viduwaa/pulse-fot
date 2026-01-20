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
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useDeleteNotification,
  useClearAllNotifications,
  type Notification,
} from "@/lib/hooks/api"

// Map notification types to icons
const notificationIcons: Record<string, React.ReactNode> = {
  mention: <AtSign className="w-4 h-4" />,
  assignment: <ListTodo className="w-4 h-4" />,
  deadline: <Clock className="w-4 h-4" />,
  comment: <MessageSquare className="w-4 h-4" />,
  update: <RefreshCw className="w-4 h-4" />,
  system: <AlertCircle className="w-4 h-4" />,
  task_created: <ListTodo className="w-4 h-4" />,
  task_completed: <CheckCheck className="w-4 h-4" />,
  task_overdue: <Clock className="w-4 h-4" />,
  delay_request: <Clock className="w-4 h-4" />,
  delay_approved: <CheckCheck className="w-4 h-4" />,
  delay_rejected: <AlertCircle className="w-4 h-4" />,
}

const notificationColors: Record<string, string> = {
  mention: "bg-pink-100 text-pink-600 dark:bg-pink-900 dark:text-pink-400",
  assignment: "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400",
  deadline: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400",
  comment: "bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400",
  update: "bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-400",
  system: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  task_created: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400",
  task_completed: "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400",
  task_overdue: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400",
  delay_request: "bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-400",
  delay_approved: "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400",
  delay_rejected: "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400",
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
  isMarkingRead?: boolean
  isDeleting?: boolean
}

function NotificationItem({ notification, onMarkRead, onDelete, onClick, isMarkingRead, isDeleting }: NotificationItemProps) {
  return (
    <div
      className={cn(
        "flex gap-3 p-4 hover:bg-muted/50 cursor-pointer transition-colors border-l-2",
        notification.is_read ? "border-transparent" : "border-primary bg-primary/5",
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
          notificationColors[notification.type] || notificationColors.system,
        )}
      >
        {notificationIcons[notification.type] || notificationIcons.system}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm font-medium", !notification.is_read && "text-foreground")}>{notification.title}</p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-6 w-6 -mt-1">
                {isMarkingRead || isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MoreHorizontal className="w-4 h-4" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!notification.is_read && (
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
        <p className="text-xs text-muted-foreground mt-2">{formatTimeAgo(notification.created_at)}</p>
      </div>
    </div>
  )
}

interface NotificationsCenterProps {
  onTaskSelect: (taskId: string) => void
}

export function NotificationsCenter({ onTaskSelect }: NotificationsCenterProps) {
  const [activeTab, setActiveTab] = useState("all")

  // Use real data hooks
  const { data: notifications = [], isLoading, refetch } = useNotifications()
  const { mutate: markRead, isPending: isMarkingRead } = useMarkNotificationRead()
  const { mutate: markAllRead, isPending: isMarkingAllRead } = useMarkAllNotificationsRead()
  const { mutate: deleteNotification, isPending: isDeleting } = useDeleteNotification()
  const { mutate: clearAll, isPending: isClearing } = useClearAllNotifications()

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const handleMarkRead = (id: string) => {
    markRead(id)
  }

  const handleMarkAllRead = () => {
    markAllRead()
  }

  const handleDelete = (id: string) => {
    deleteNotification(id)
  }

  const handleClearAll = () => {
    clearAll()
  }

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "unread") return !n.is_read
    if (activeTab === "mentions") return n.type === "mention"
    if (activeTab === "deadlines") return n.type === "deadline" || n.type === "task_overdue"
    return true
  })

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="shrink-0 p-6 border-b border-border bg-background">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Notifications</h1>
              <p className="text-muted-foreground text-sm">
                {isLoading ? "Loading..." : unreadCount > 0 ? `${unreadCount} unread notifications` : "All caught up!"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0 || isMarkingAllRead}
            >
              {isMarkingAllRead ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCheck className="w-4 h-4 mr-2" />
              )}
              Mark all read
            </Button>
            <Button variant="outline" size="icon" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4" />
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
        {isLoading ? (
          <div className="p-4 space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className="flex gap-3 p-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredNotifications.length > 0 ? (
          <div className="divide-y divide-border">
            {filteredNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkRead={handleMarkRead}
                onDelete={handleDelete}
                isMarkingRead={isMarkingRead}
                isDeleting={isDeleting}
                onClick={() => {
                  handleMarkRead(notification.id)
                  if (notification.action_url?.includes("/tasks/")) {
                    const taskId = notification.action_url.split("/tasks/")[1]
                    if (taskId) onTaskSelect(taskId)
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
        <div className="shrink-0 p-4 border-t border-border bg-muted/30">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-muted-foreground"
            onClick={handleClearAll}
            disabled={isClearing}
          >
            {isClearing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4 mr-2" />
            )}
            Clear all notifications
          </Button>
        </div>
      )}
    </div>
  )
}
