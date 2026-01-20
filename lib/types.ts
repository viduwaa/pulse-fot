export type ViewType =
  | "admin-dashboard"
  | "tasks"
  | "users"
  | "categories"
  | "reports"
  | "settings"
  | "task-detail"
  | "kanban"
  | "notifications"
  | "workload"
  | "profile"

export type UserRole = "super_admin" | "admin" | "project_leader" | "team_member" | "staff_admin"

export type LecturerType = "senior" | "junior" | "temporary" | "demonstrator"

export type Department = "ITT" | "MTT" | "BPT" | "FDT" | "EET"

export const DEPARTMENTS: { code: Department; name: string; fullName: string; color: string }[] = [
  { code: "ITT", name: "ITT", fullName: "Information Technology", color: "oklch(0.72 0.17 192)" },
  { code: "MTT", name: "MTT", fullName: "Material Technology", color: "oklch(0.68 0.19 280)" },
  { code: "BPT", name: "BPT", fullName: "Bio Process Technology", color: "oklch(0.72 0.19 145)" },
  { code: "FDT", name: "FDT", fullName: "Food Technology", color: "oklch(0.82 0.18 85)" },
  { code: "EET", name: "EET", fullName: "Electrical & Electronic Technology", color: "oklch(0.62 0.22 25)" },
]

export const getDepartmentInfo = (code: Department) => DEPARTMENTS.find((d) => d.code === code)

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

export function getTaskStatusStyles(status: TaskStatusColor): {
  bg: string
  border: string
  text: string
  badge: string
} {
  switch (status) {
    case "delayed":
      return {
        bg: "bg-red-100 dark:bg-red-950/60",
        border: "border-l-4 border-l-red-500",
        text: "text-red-800 dark:text-red-300",
        badge: "bg-red-500 text-white",
      }
    case "near-deadline":
      return {
        bg: "bg-orange-100 dark:bg-orange-950/60",
        border: "border-l-4 border-l-orange-500",
        text: "text-orange-800 dark:text-orange-300",
        badge: "bg-orange-500 text-white",
      }
    case "completed":
      return {
        bg: "bg-slate-100 dark:bg-slate-800/60",
        border: "border-l-4 border-l-slate-400",
        text: "text-slate-600 dark:text-slate-400",
        badge: "bg-slate-400 text-white",
      }
    case "ongoing":
    default:
      return {
        bg: "bg-emerald-100 dark:bg-emerald-950/60",
        border: "border-l-4 border-l-emerald-500",
        text: "text-emerald-800 dark:text-emerald-300",
        badge: "bg-emerald-500 text-white",
      }
  }
}

export const ROLE_INFO: Record<
  UserRole,
  {
    label: string
    description: string
    canCreateUsers: boolean
    canManageRoles: "all" | "limited" | "none"
    canAssignTasks: "all" | "department" | "project" | "own" | "none"
    canViewProjects: "all" | "department" | "involved" | "own" | "none"
    canManageUsers: "all" | "department" | "project" | "none"
    isSuperAdmin: boolean
    isAdmin: boolean
    isProjectLeader: boolean
    isTeamMember: boolean
    isStaffAdmin: boolean
  }
> = {
  super_admin: {
    label: "Super Admin",
    description: "Full system access - Can manage everything",
    canCreateUsers: true,
    canManageRoles: "all",
    canAssignTasks: "all",
    canViewProjects: "all",
    canManageUsers: "all",
    isSuperAdmin: true,
    isAdmin: true,
    isProjectLeader: false,
    isTeamMember: false,
    isStaffAdmin: false,
  },
  admin: {
    label: "Admin",
    description: "Department-level access - Limited to their department",
    canCreateUsers: true,
    canManageRoles: "limited",
    canAssignTasks: "department",
    canViewProjects: "department",
    canManageUsers: "department",
    isSuperAdmin: false,
    isAdmin: true,
    isProjectLeader: false,
    isTeamMember: false,
    isStaffAdmin: false,
  },
  project_leader: {
    label: "Project Leader",
    description: "Project-level access - Only their involved projects",
    canCreateUsers: false,
    canManageRoles: "none",
    canAssignTasks: "project",
    canViewProjects: "involved",
    canManageUsers: "project",
    isSuperAdmin: false,
    isAdmin: false,
    isProjectLeader: true,
    isTeamMember: false,
    isStaffAdmin: false,
  },
  team_member: {
    label: "Team Member",
    description: "Limited access - Only their own tasks and involved projects",
    canCreateUsers: false,
    canManageRoles: "none",
    canAssignTasks: "none",
    canViewProjects: "involved",
    canManageUsers: "none",
    isSuperAdmin: false,
    isAdmin: false,
    isProjectLeader: false,
    isTeamMember: true,
    isStaffAdmin: false,
  },
  staff_admin: {
    label: "Staff Admin",
    description: "Administrative staff - Can manage users in their department",
    canCreateUsers: true,
    canManageRoles: "limited",
    canAssignTasks: "department",
    canViewProjects: "department",
    canManageUsers: "department",
    isSuperAdmin: false,
    isAdmin: false,
    isProjectLeader: false,
    isTeamMember: false,
    isStaffAdmin: true,
  },
}

export interface Project {
  id: string
  name: string
  description: string
  department: Department
  status: "active" | "inactive" | "archived"
  projectLeader: string
  teamMembers: string[]
  startDate: string
  endDate?: string
  budget?: number
  createdAt: string
  updatedAt: string
}

export const LECTURER_TYPES: Record<LecturerType, { label: string; color: string }> = {
  senior: { label: "Senior Lecturer", color: "bg-chart-1/20 text-chart-1" },
  junior: { label: "Junior Lecturer", color: "bg-chart-2/20 text-chart-2" },
  temporary: { label: "Temporary Lecturer", color: "bg-chart-3/20 text-chart-3" },
  demonstrator: { label: "Demonstrator", color: "bg-chart-4/20 text-chart-4" },
}

export type AssignmentStatus = "pending" | "accepted" | "delegated" | "in_progress" | "completed" | "rejected"

export type DelegationType = "full" | "partial" | "supervision"

export interface TaskAssignment {
  id: string
  taskId: string
  userId: string
  userName: string
  userRole: UserRole
  userDepartment: Department
  lecturerType?: LecturerType
  status: AssignmentStatus
  assignedBy: string | null
  assignedByName: string
  assignedByRole: UserRole
  assignedAt: string
  acknowledgedAt?: string
  completedAt?: string | null
  parentAssignmentId?: string | null
  delegationType?: DelegationType
  delegationNote?: string
  canDelegate: boolean
  individualProgress: number
  chainDepth: number
  childAssignments?: TaskAssignment[]
  isCreator?: boolean  // Flag to identify task creator in assignment chain
}

export interface TaskDelay {
  id: string
  taskId: string
  requestedBy: string
  requestedByName: string
  originalDueDate: string
  requestedDueDate: string
  reason: string
  additionalNotes?: string
  status: "pending" | "approved" | "rejected"
  reviewedBy?: string
  reviewedByName?: string
  reviewedAt?: string
  reviewNote?: string
  createdAt: string
}

export interface Subtask {
  id: string
  title: string
  completed: boolean
  assignedTo?: string
  assigned_to?: string
  dueDate?: string
  completionComment?: string
  completedAt?: string
}

export interface Task {
  id: string
  title: string
  description: string
  category: string
  status: "pending" | "in-progress" | "review" | "completed" | "overdue"
  priority: "low" | "medium" | "high" | "urgent"
  dueDate: string
  assignedTo: string[]
  questions: Question[]
  subtasks?: Subtask[]
  comments?: Comment[]
  attachments?: Attachment[]
  labels?: string[]
  createdAt: string
  updatedAt: string
  createdBy: string
  department?: Department
  academicYear?: string
  batchYear?: string
  semester?: "1" | "2"
  subjectCode?: string
  subjectName?: string
  delayRequest?: TaskDelay
  isDelayed: boolean
  delayCount: number
}

export interface Comment {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  createdAt: string
  reactions?: Reaction[]
  mentions?: string[]
}

export interface Reaction {
  emoji: string
  users: string[]
}

export interface Attachment {
  id: string
  name: string
  url: string
  type: string
  size: number
  uploadedBy: string
  uploadedAt: string
}

export interface Question {
  id: string
  text: string
  type: "text" | "number" | "select" | "file"
  required: boolean
  answer?: string | number
}

export type QuestionType = "text" | "number" | "percentage" | "yes_no" | "select" | "date" | "file"

export interface TemplateQuestion {
  id: string
  text: string
  type: QuestionType
  options?: string[]
  required: boolean
  order: number
}

export interface ProgressTemplate {
  id: string
  name: string
  description: string
  categoryId: string
  categoryName: string
  department: Department | "all"
  questions: TemplateQuestion[]
  isActive: boolean
  usageCount: number
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type ProgressChecklist = ProgressTemplate
export type ProgressChecklistQuestion = TemplateQuestion

export interface DepartmentInfo {
  id: string
  name: string
  code: Department
  fullName: string
  lecturerCount: number
  color: string
}

export interface Category {
  id: string
  name: string
  description: string
  color: string
  taskCount: number
}

export interface Channel {
  id: string
  name: string
  type: "department" | "project" | "announcement" | "direct"
  members: string[]
  unreadCount: number
  lastMessage?: Message
  createdAt: string
  department?: Department
}

export interface Message {
  id: string
  channelId: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  attachments?: Attachment[]
  reactions?: Reaction[]
  mentions?: string[]
  replyTo?: string
  createdAt: string
  editedAt?: string
}

export interface Activity {
  id: string
  type:
    | "task_created"
    | "task_updated"
    | "task_completed"
    | "comment_added"
    | "file_uploaded"
    | "user_mentioned"
    | "deadline_approaching"
    | "status_changed"
  userId: string
  userName: string
  userAvatar?: string
  taskId?: string
  taskTitle?: string
  description: string
  metadata?: Record<string, any>
  createdAt: string
  department?: Department
}

export interface Notification {
  id: string
  type: "mention" | "assignment" | "deadline" | "comment" | "update" | "system"
  title: string
  message: string
  read: boolean
  actionUrl?: string
  createdAt: string
}

export interface KanbanColumn {
  id: string
  title: string
  color: string
  taskIds: string[]
}

export interface TaskTemplate {
  id: string
  name: string
  description: string
  subtasks: { title: string; dueOffset: number }[]
  createdAt: string
  createdBy: string
  categoryId: string
}

export interface TaskCategory {
  id: string
  name: string
  description: string
  icon: string
  color: string
  requiresAcademicContext: boolean
  isActive: boolean
  checklistCount: number
  taskCount: number
  createdAt: string
  templates?: TaskTemplate[]
}
