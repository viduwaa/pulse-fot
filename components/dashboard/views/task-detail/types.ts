import type { TaskAssignment, UserRole, Subtask } from "@/lib/types"

// ============ COMPONENT PROPS ============

export interface TaskDetailViewProps {
  taskId: string | null
  onBack: () => void
  currentUserId?: string
  currentUserRole?: UserRole
}

// ============ DATA TYPES ============

export interface Comment {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  createdAt: string
  reactions?: { emoji: string; count: number }[]
  isEdited?: boolean
}

export interface ActivityItem {
  id: string
  type: string
  user: string
  description: string
  timestamp: string
}

export interface Attachment {
  id: string
  name: string
  size: string
  type: string
  uploadedBy: string
  uploadedAt: string
}

export interface EditingSubtask {
  id: string
  title: string
  dueDate?: string
  assigned_to?: string
}

// ============ CONSTANTS ============

export const priorityColors: Record<string, string> = {
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  high: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  urgent: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
}

export const statusColors: Record<string, string> = {
  pending: "bg-slate-500",
  "in-progress": "bg-blue-500",
  review: "bg-amber-500",
  completed: "bg-emerald-500",
  overdue: "bg-red-500",
  delayed: "bg-red-600",
}

// ============ UTILITY FUNCTIONS ============

export function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return date.toLocaleDateString()
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function isSubtaskDelayed(subtask: Subtask | null | undefined): boolean {
  if (!subtask || !subtask.dueDate) return false
  const dueDate = new Date(subtask.dueDate)
  return dueDate < new Date()
}

export function isSubtaskNearDeadline(subtask: Subtask | null | undefined): boolean {
  if (!subtask || !subtask.dueDate) return false
  const dueDate = new Date(subtask.dueDate)
  const now = new Date()
  const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return daysUntilDue <= 3 && daysUntilDue >= 0
}

// ============ ASSIGNMENT TREE BUILDER ============

export function buildAssignmentTree(assignees: any[], task: any): TaskAssignment[] {
  const map = new Map<string, TaskAssignment>()
  const roots: TaskAssignment[] = []

  // Add task creator as the first node in the chain
  if (task.created_by_user) {
    const creatorNode: TaskAssignment = {
      id: `creator-${task.created_by}`,
      taskId: task.id,
      userId: task.created_by,
      userName: task.created_by_user.full_name || 'Unknown',
      userRole: (task.created_by_user.role as any) || "admin",
      userDepartment: (task.department?.code as any) || "ITT",
      lecturerType: task.created_by_user.lecturer_type,
      status: 'completed' as any, // Creator is always "active"
      assignedBy: null,
      assignedByName: 'System',
      assignedByRole: "super_admin",
      assignedAt: task.created_at,
      completedAt: null,
      parentAssignmentId: null,
      canDelegate: true,
      individualProgress: 100,
      chainDepth: 0,
      childAssignments: [],
      isCreator: true, // Flag to identify as creator
    }
    roots.push(creatorNode)
  }

  // First pass: Create all assignee nodes
  assignees.forEach(a => {
    map.set(a.id, {
      id: a.id,
      taskId: task.id,
      userId: a.user.id,
      userName: a.user.full_name,
      userRole: (a.user.role as any) || "team_member",
      userDepartment: a.user.department?.code || (task.department?.code as any) || "ITT",
      lecturerType: a.user.lecturer_type,
      status: a.status as any,
      assignedBy: a.assigned_by,
      assignedByName: a.assigned_by_user?.full_name || "Unknown",
      assignedByRole: a.assigned_by_user?.role || "admin",
      assignedAt: a.assigned_at,
      completedAt: a.completed_at,
      parentAssignmentId: a.parent_assignment_id,
      canDelegate: a.can_delegate,
      individualProgress: a.individual_progress,
      chainDepth: a.chain_depth,
      childAssignments: [],
      isCreator: false,
    })
  })

  // Second pass: Connect children to parents
  assignees.forEach(a => {
    const node = map.get(a.id)!
    if (a.parent_assignment_id && map.has(a.parent_assignment_id)) {
      const parent = map.get(a.parent_assignment_id)!
      parent.childAssignments!.push(node)
    } else {
      // Root assignees become children of the creator node
      if (roots.length > 0 && roots[0].isCreator) {
        roots[0].childAssignments!.push(node)
      } else {
        roots.push(node)
      }
    }
  })

  return roots
}
