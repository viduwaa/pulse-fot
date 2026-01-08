// Task-related type definitions

import type { Department } from "./department"

export type TaskStatus = "pending" | "in_progress" | "in_review" | "completed" | "overdue" | "cancelled"

export type TaskPriority = "low" | "medium" | "high" | "critical"

export type TaskCategory =
  | "paper_marking"
  | "teaching"
  | "research"
  | "administrative"
  | "academic_responsibility"
  | "student_supervision"
  | "outreach"

export interface Task {
  id: string
  title: string
  description: string
  category: TaskCategory
  categoryId: string
  priority: TaskPriority
  status: TaskStatus
  departmentId: string
  department: Department

  // Dates
  dueDate: string
  startDate?: string
  completedAt?: string

  // Progress
  progressPercentage: number
  estimatedHours?: number
  actualHours?: number

  // Academic context
  academicYearId?: string
  semesterId?: string
  batchId?: string
  subjectId?: string

  // Relations
  assignees: TaskAssignee[]
  subtasks: Subtask[]
  comments: TaskComment[]
  attachments: TaskAttachment[]
  labels: TaskLabel[]

  // Delay tracking
  isDelayed: boolean
  delayCount: number
  delayRequest?: TaskDelayRequest

  // Audit
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface TaskAssignee {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  individualProgress: number
  assignedAt: string
  startedAt?: string
  completedAt?: string
}

export interface Subtask {
  id: string
  title: string
  isCompleted: boolean
  completedAt?: string
  completedBy?: string
  orderIndex: number
}

export interface TaskComment {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  mentions: string[]
  isEdited: boolean
  createdAt: string
  updatedAt?: string
  replies?: TaskComment[]
}

export interface TaskAttachment {
  id: string
  fileName: string
  fileUrl: string
  fileSize: number
  mimeType: string
  uploadedBy: string
  uploadedAt: string
}

export interface TaskLabel {
  id: string
  name: string
  color: string
}

export interface TaskDelayRequest {
  id: string
  taskId: string
  requestedBy: string
  requestedByName: string
  originalDueDate: string
  requestedDueDate: string
  reason: string
  status: "pending" | "approved" | "rejected"
  reviewedBy?: string
  reviewedAt?: string
  reviewNote?: string
  createdAt: string
}

export interface TaskCreateInput {
  title: string
  description: string
  categoryId: string
  priority: TaskPriority
  dueDate: string
  departmentId: string
  assignees: string[]
  subtasks?: { title: string }[]
  labels?: string[]
  academicContext?: {
    academicYearId?: string
    semesterId?: string
    batchId?: string
    subjectId?: string
  }
}

export interface TaskUpdateInput {
  title?: string
  description?: string
  priority?: TaskPriority
  status?: TaskStatus
  dueDate?: string
  progressPercentage?: number
}

// Task status colors and styles
export type TaskStatusColor = "delayed" | "near-deadline" | "ongoing" | "completed"

export function getTaskStatusColor(dueDate: Date | string, isDelayed = false, isCompleted = false): TaskStatusColor {
  if (isCompleted) return "completed"
  if (isDelayed) return "delayed"

  const deadline = typeof dueDate === "string" ? new Date(dueDate) : dueDate
  const now = new Date()
  const daysUntilDeadline = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  if (daysUntilDeadline < 0) return "delayed"
  if (daysUntilDeadline <= 3) return "near-deadline"
  return "ongoing"
}

export function getTaskStatusStyles(status: TaskStatusColor) {
  switch (status) {
    case "delayed":
      return {
        bg: "bg-destructive/10",
        border: "border-l-4 border-l-destructive",
        text: "text-destructive",
        badge: "bg-destructive text-destructive-foreground",
      }
    case "near-deadline":
      return {
        bg: "bg-warning/10",
        border: "border-l-4 border-l-warning",
        text: "text-warning",
        badge: "bg-warning text-warning-foreground",
      }
    case "completed":
      return {
        bg: "bg-success/10",
        border: "border-l-4 border-l-success",
        text: "text-success",
        badge: "bg-success text-success-foreground",
      }
    case "ongoing":
    default:
      return {
        bg: "bg-primary/10",
        border: "border-l-4 border-l-primary",
        text: "text-primary",
        badge: "bg-primary text-primary-foreground",
      }
  }
}
