import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export interface UserRecentTask {
  id: string
  title: string
  status: string
  dueDate?: string
}

export interface User {
  id: string
  first_name: string
  last_name: string
  full_name: string
  email: string
  phone?: string
  employee_id?: string
  role: string
  lecturer_type?: string
  department_id?: string
  is_active: boolean
  avatar_url?: string
  created_at?: string
  department?: {
    id: string
    code: string
    name: string
  }
  // Task statistics
  active_tasks?: number
  completed_tasks?: number
  overdue_tasks?: number
  recent_tasks?: UserRecentTask[]
}

interface UsersResponse {
  users: User[]
  total: number
  limit: number
  offset: number
}

interface UseUsersOptions {
  status?: 'active' | 'inactive' | 'pending' | 'all'
  role?: string
  departmentId?: string
  search?: string
  limit?: number
  offset?: number
}

async function fetchUsers(options: UseUsersOptions = {}): Promise<UsersResponse> {
  const params = new URLSearchParams()
  if (options.status && options.status !== 'all') params.append('status', options.status)
  if (options.role && options.role !== 'all') params.append('role', options.role)
  if (options.departmentId && options.departmentId !== 'all') params.append('department_id', options.departmentId)
  if (options.search) params.append('search', options.search)
  if (options.limit) params.append('limit', options.limit.toString())
  if (options.offset) params.append('offset', options.offset.toString())

  const url = `/api/users${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch users')
  }
  return response.json()
}

export function useUsers(options: UseUsersOptions = {}) {
  return useQuery({
    queryKey: ['users', options],
    queryFn: () => fetchUsers(options),
  })
}

// Convenience hook for active users (for dropdowns etc.)
export function useActiveUsers() {
  const query = useUsers({ status: 'active', limit: 100 })
  return {
    ...query,
    data: query.data?.users ?? [],
  }
}

// Update user mutation
interface UpdateUserData {
  firstName?: string
  lastName?: string
  phone?: string
  employeeId?: string
  role?: string
  lecturerType?: string
  departmentId?: string
  isActive?: boolean
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ userId, data }: { userId: string; data: UpdateUserData }) => {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update user')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Deactivate user mutation
export function useDeactivateUser() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (userId: string) => {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to deactivate user')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}
