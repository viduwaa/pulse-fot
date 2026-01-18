import type { UserRole, Department } from "@/lib/types"

// Status column configuration for Kanban board
export const STATUS_COLUMNS = {
  delayed: {
    id: "delayed",
    title: "Delayed",
    color: "bg-destructive",
    dotColor: "bg-destructive",
    description: "Tasks past their due date",
  },
  "near-deadline": {
    id: "near-deadline",
    title: "Near Deadline",
    color: "bg-warning",
    dotColor: "bg-warning",
    description: "Tasks due within 3 days",
  },
  ongoing: {
    id: "ongoing",
    title: "Ongoing",
    color: "bg-success",
    dotColor: "bg-success",
    description: "Tasks in progress",
  },
  completed: {
    id: "completed",
    title: "Completed",
    color: "bg-primary",
    dotColor: "bg-primary",
    description: "Finished tasks",
  },
} as const

export type StatusColumnId = keyof typeof STATUS_COLUMNS
export type StatusColumn = (typeof STATUS_COLUMNS)[StatusColumnId]

// Priority styling
export const PRIORITY_STYLES = {
  low: "text-muted-foreground bg-muted",
  medium: "text-primary bg-primary/10",
  high: "text-warning bg-warning/10 dark:text-warning-foreground",
  urgent: "text-destructive bg-destructive/10 dark:text-destructive-foreground",
  critical: "text-destructive bg-destructive/10 dark:text-destructive-foreground",
} as const

// Kanban task type (transformed from API response)
export interface KanbanTask {
  id: string
  title: string
  description: string
  priority: "low" | "medium" | "high" | "urgent" | "critical"
  status: string
  dueDate: string
  department?: string
  departmentCode?: string
  categoryName?: string
  labels?: string[]
  isDelayed: boolean
  delayCount: number
  assignees: {
    id: string
    name: string
    avatarUrl?: string
  }[]
  subtasks: {
    id: string
    title: string
    completed: boolean
  }[]
}

// User with task counts for the "Users" view mode
export interface KanbanUserData {
  id: string
  name: string
  email: string
  department: string
  role: UserRole
  taskCount: number
}

// Props for the main KanbanView component
export interface KanbanViewProps {
  onTaskSelect: (taskId: string) => void
  userRole?: UserRole
  userDepartment?: Department
  userId?: string
}

// View mode toggle
export type KanbanViewMode = "tasks" | "users"

// Filter state
export interface KanbanFiltersState {
  searchQuery: string
  filterUser: string
  filterDepartment: string
  viewMode: KanbanViewMode
}
