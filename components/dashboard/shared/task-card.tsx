"use client"

import { Calendar } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { getTaskStatusColor, getTaskStatusStyles, getDepartmentInfo, type Department } from "@/lib/types"

export interface TaskCardData {
  id: string
  title: string
  description?: string
  department?: Department
  category?: string
  priority: "low" | "medium" | "high" | "critical"
  dueDate: string // Display date string
  deadlineDate: Date | string // Actual date for calculation
  assignee?: {
    name: string
    avatar: string
  }
  isDelayed?: boolean
  delayCount?: number
  status?: "pending" | "in-progress" | "completed" | "delayed"
  project?: string
}

interface TaskCardProps {
  task: TaskCardData
  onClick?: (taskId: string) => void
  onRequestDelay?: (task: TaskCardData) => void
  onEdit?: (task: TaskCardData) => void
  onDelete?: (task: TaskCardData) => void
  onSendReminder?: (task: TaskCardData) => void
  showActions?: boolean
  showAssignee?: boolean
  showDepartment?: boolean
  showCategory?: boolean
  showProject?: boolean
  variant?: "card" | "row" | "compact"
  className?: string
}

const getPriorityStyle = (priority: string) => {
  switch (priority) {
    case "critical":
      return "bg-red-600 text-white border-red-600"
    case "high":
      return "bg-orange-500/10 text-orange-600 border-orange-500/30"
    case "medium":
      return "bg-yellow-500/10 text-yellow-600 border-yellow-500/30"
    case "low":
      return "bg-blue-500/10 text-blue-600 border-blue-500/30"
    default:
      return "bg-gray-500/10 text-gray-600 border-gray-500/30"
  }
}

export function TaskCard({
  task,
  onClick,
  onRequestDelay,
  onEdit,
  onDelete,
  onSendReminder,
  showActions = true,
  showAssignee = true,
  showDepartment = true,
  showCategory = false,
  showProject = false,
  variant = "card",
  className,
}: TaskCardProps) {
  const deadlineDate = task.deadlineDate instanceof Date ? task.deadlineDate : new Date(task.deadlineDate)
  const isCompleted = task.status === "completed"
  const statusColor = getTaskStatusColor(deadlineDate, task.isDelayed || false, isCompleted)
  const styles = getTaskStatusStyles(statusColor)

  const handleClick = () => {
    onClick?.(task.id)
  }

  const StatusIndicator = () => {
    if (statusColor === "delayed") {
      return (
        <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400">
          {task.delayCount && task.delayCount > 0 && (
            <span className="text-xs font-medium">({task.delayCount}x delayed)</span>
          )}
        </div>
      )
    }
    if (statusColor === "near-deadline") {
      return null
    }
    if (statusColor === "completed") {
      return (
        <div className="flex items-center gap-1.5 text-slate-500">
          <span className="text-xs font-medium">Completed</span>
        </div>
      )
    }
    return null
  }

  // Compact variant - for tight spaces
  if (variant === "compact") {
    return (
      <div
        onClick={handleClick}
        className={cn(
          "flex items-center gap-3 p-3 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-md",
          styles.bg,
          styles.border,
          className,
        )}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">{task.title}</span>
            <Badge className={cn("text-xs shrink-0", getPriorityStyle(task.priority))}>{task.priority}</Badge>
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {task.dueDate}
            </span>
            {showAssignee && task.assignee && <span>{task.assignee.name}</span>}
          </div>
        </div>
        <StatusIndicator />
      </div>
    )
  }

  // Row variant - for table-like displays
  if (variant === "row") {
    return (
      <div
        onClick={handleClick}
        className={cn(
          "flex items-center gap-4 p-4 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-md group",
          styles.bg,
          styles.border,
          className,
        )}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-foreground truncate group-hover:text-primary transition-colors">
              {task.title}
            </h4>
            <Badge className={cn("text-xs", getPriorityStyle(task.priority))}>{task.priority}</Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {showDepartment && task.department && (
              <Badge
                variant="outline"
                className="font-normal text-xs"
                style={{
                  borderLeftWidth: "3px",
                  borderLeftColor: getDepartmentInfo(task.department)?.color || "#6b7280",
                }}
              >
                {getDepartmentInfo(task.department)?.name || task.department}
              </Badge>
            )}
            {showCategory && task.category && (
              <Badge variant="outline" className="font-normal text-xs">
                {task.category}
              </Badge>
            )}
            {showProject && task.project && (
              <Badge variant="secondary" className="text-xs">
                {task.project}
              </Badge>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {task.dueDate}
            </span>
          </div>
        </div>

        <StatusIndicator />

        {showAssignee && task.assignee && (
          <div className="flex items-center gap-2 shrink-0">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">{task.assignee.avatar}</AvatarFallback>
            </Avatar>
            <span className="text-sm hidden lg:inline">{task.assignee.name}</span>
          </div>
        )}
      </div>
    )
  }

  // Default card variant
  return (
    <div
      onClick={handleClick}
      className={cn(
        "p-4 rounded-xl border-l-4 cursor-pointer transition-all hover:shadow-lg group",
        styles.bg,
        styles.border,
        isCompleted && "opacity-70",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{task.title}</h4>
            <Badge className={cn("text-xs", getPriorityStyle(task.priority))}>{task.priority}</Badge>
          </div>
          {task.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>}
        </div>
        <StatusIndicator />
      </div>

      {/* Meta Info */}
      <div className="flex items-center gap-3 flex-wrap text-sm text-muted-foreground mb-3">
        {showDepartment && task.department && (
          <Badge
            variant="outline"
            className="font-normal text-xs"
            style={{
              borderLeftWidth: "3px",
              borderLeftColor: getDepartmentInfo(task.department)?.color || "#6b7280",
            }}
          >
            {getDepartmentInfo(task.department)?.name || task.department}
          </Badge>
        )}
        {showCategory && task.category && (
          <Badge variant="outline" className="font-normal text-xs">
            {task.category}
          </Badge>
        )}
        {showProject && task.project && (
          <Badge variant="secondary" className="text-xs">
            {task.project}
          </Badge>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>{task.dueDate}</span>
        </div>
        {showAssignee && task.assignee && (
          <div className="flex items-center gap-2">
            <Avatar className="w-7 h-7">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">{task.assignee.avatar}</AvatarFallback>
            </Avatar>
            <span className="text-sm">{task.assignee.name}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// Status Legend component for consistency
export function TaskStatusLegend({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-6 text-sm", className)}>
      <span className="text-muted-foreground font-medium">Status:</span>
      <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-sm bg-red-500" />
        <span className="text-foreground">Delayed</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-sm bg-orange-500" />
        <span className="text-foreground">Near Deadline</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-sm bg-emerald-500" />
        <span className="text-foreground">Ongoing</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-sm bg-slate-500" />
        <span className="text-foreground">Completed</span>
      </div>
    </div>
  )
}
