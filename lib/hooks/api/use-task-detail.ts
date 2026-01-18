import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// ============================================
// Types
// ============================================

interface TaskUser {
  id: string
  first_name: string
  last_name: string
  full_name: string
  avatar_url?: string
  role?: string
}

interface TaskSubtask {
  id: string
  title: string
  description?: string
  is_completed: boolean
  completed_at?: string
  completion_comment?: string
  due_date?: string
  order_index: number
  completed_by_user?: TaskUser
  assignee?: TaskUser
}

interface TaskComment {
  id: string
  content: string
  is_edited: boolean
  created_at: string
  updated_at?: string
  parent_id?: string
  user: TaskUser
}

interface TaskAssignee {
  id: string
  status: string
  individual_progress: number
  assigned_at: string
  acknowledged_at?: string
  completed_at?: string
  delegation_type?: string
  delegation_note?: string
  can_delegate: boolean
  chain_depth: number
  parent_assignment_id?: string
  assigned_by: string
  user: TaskUser
  assigned_by_user?: TaskUser
}

interface TaskAttachment {
  id: string
  created_at: string
  file: {
    id: string
    file_name: string
    original_name: string
    file_url?: string
    file_size: number
    mime_type: string
  }
  added_by_user?: TaskUser
}

interface TaskDelayRequest {
  id: string
  original_due_date: string
  requested_due_date: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  reviewed_at?: string
  review_note?: string
  created_at: string
  requested_by_user?: TaskUser
  reviewed_by_user?: TaskUser
}

interface TaskActivity {
  id: string
  action: string
  description: string
  metadata?: Record<string, unknown>
  created_at: string
  user?: TaskUser
}

export interface TaskDetail {
  id: string
  title: string
  description?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'pending' | 'in_progress' | 'in_review' | 'completed' | 'overdue' | 'cancelled'
  due_date: string
  start_date?: string
  original_due_date?: string
  completed_at?: string
  progress_percentage: number
  estimated_hours?: number
  actual_hours?: number
  is_delayed: boolean
  delay_count: number
  semester_number?: number
  labels: string[]
  created_by: string
  created_at: string
  updated_at: string
  
  // Relations
  category?: { id: string; name: string; color: string; icon: string }
  department?: { id: string; code: string; name: string }
  academic_year?: { id: string; label: string }
  subject?: { id: string; code: string; name: string }
  created_by_user?: TaskUser
  assignees: TaskAssignee[]
  subtasks: TaskSubtask[]
  comments: TaskComment[]
  attachments: TaskAttachment[]
  delay_requests: TaskDelayRequest[]
  activities: TaskActivity[]
}

// ============================================
// Fetch Functions
// ============================================

async function fetchTaskDetail(taskId: string): Promise<TaskDetail> {
  const response = await fetch(`/api/tasks/${taskId}`)
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch task')
  }
  return response.json()
}

// ============================================
// Query Hook
// ============================================

export function useTaskDetail(taskId: string | null) {
  return useQuery({
    queryKey: ['task', taskId],
    queryFn: () => fetchTaskDetail(taskId!),
    enabled: !!taskId,
    staleTime: 30 * 1000, // 30 seconds
  })
}

// ============================================
// Mutation Hooks
// ============================================

interface UpdateTaskData {
  title?: string
  description?: string
  priority?: 'low' | 'medium' | 'high' | 'urgent'
  status?: 'pending' | 'in_progress' | 'in_review' | 'completed' | 'overdue' | 'cancelled'
  due_date?: string
  progress_percentage?: number
  labels?: string[]
}

export function useUpdateTask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: UpdateTaskData }) => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update task')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (taskId: string) => {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete task')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

interface AssignTaskData {
  user_id: string
  delegation_type?: string
  can_delegate?: boolean
}

export function useAssignTask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: AssignTaskData }) => {
      const response = await fetch(`/api/tasks/${taskId}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to assign task')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

export function useUnassignTask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, userId }: { taskId: string; userId: string }) => {
      const response = await fetch(`/api/tasks/${taskId}/assignments?user_id=${userId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to unassign task')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

// ============================================
// Subtask Mutations
// ============================================

interface CreateSubtaskData {
  title: string
  description?: string
  assigned_to?: string
  due_date?: string
}

export function useCreateSubtask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: CreateSubtaskData }) => {
      const response = await fetch(`/api/tasks/${taskId}/subtasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create subtask')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

interface UpdateSubtaskData {
  subtask_id: string
  title?: string
  description?: string
  assigned_to?: string
  due_date?: string
  is_completed?: boolean
  completion_comment?: string
}

export function useUpdateSubtask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: UpdateSubtaskData }) => {
      const response = await fetch(`/api/tasks/${taskId}/subtasks`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update subtask')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

export function useDeleteSubtask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, subtaskId }: { taskId: string; subtaskId: string }) => {
      const response = await fetch(`/api/tasks/${taskId}/subtasks?subtask_id=${subtaskId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete subtask')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

// ============================================
// Comment Mutations
// ============================================

interface CreateCommentData {
  content: string
  parent_id?: string
}

export function useCreateComment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: CreateCommentData }) => {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create comment')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

interface UpdateCommentData {
  comment_id: string
  content: string
}

export function useUpdateComment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: UpdateCommentData }) => {
      const response = await fetch(`/api/tasks/${taskId}/comments`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update comment')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

export function useDeleteComment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, commentId }: { taskId: string; commentId: string }) => {
      const response = await fetch(`/api/tasks/${taskId}/comments?comment_id=${commentId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete comment')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

// ============================================
// Attachment Mutations
// ============================================

interface CreateAttachmentData {
  name: string
  url: string
}

export function useCreateAttachment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, data }: { taskId: string; data: CreateAttachmentData }) => {
      const response = await fetch(`/api/tasks/${taskId}/attachments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add attachment')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

export function useDeleteAttachment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ taskId, attachmentId }: { taskId: string; attachmentId: string }) => {
      const response = await fetch(`/api/tasks/${taskId}/attachments?attachment_id=${attachmentId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete attachment')
      }
      return response.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.taskId] })
    },
  })
}

