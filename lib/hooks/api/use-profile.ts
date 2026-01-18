import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// ============================================
// Types
// ============================================

export interface UserProfile {
  id: string
  first_name: string
  last_name: string
  full_name: string
  email: string
  phone?: string
  avatar_url?: string
  role: string
  department?: {
    id: string
    code: string
    name: string
  } | null
  specialization?: string
  created_at: string
  is_active: boolean
}

export interface UserActivity {
  id: string
  action: string
  entity_type: string
  entity_id?: string
  description?: string
  metadata?: Record<string, unknown>
  created_at: string
  task?: {
    id: string
    title: string
  } | null
}

export interface ActivityResponse {
  activities: UserActivity[]
  total: number
  hasMore: boolean
}

// ============================================
// Queries
// ============================================

export function useCurrentUser() {
  return useQuery<UserProfile>({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await fetch('/api/profile')
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch profile')
      }
      return response.json()
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useUserActivity(params: { limit?: number; offset?: number; search?: string }) {
  const { limit = 15, offset = 0, search = '' } = params
  
  return useQuery<ActivityResponse>({
    queryKey: ['userActivity', limit, offset, search],
    queryFn: async () => {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : ''
      const response = await fetch(`/api/profile/activity?limit=${limit}&offset=${offset}${searchParam}`)
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to fetch activity')
      }
      return response.json()
    },
  })
}

// ============================================
// Mutations
// ============================================

interface UpdateProfileData {
  first_name?: string
  last_name?: string
  phone?: string
  specialization?: string
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateProfileData) => {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update profile')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}

interface ChangePasswordData {
  current_password: string
  new_password: string
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: ChangePasswordData) => {
      const response = await fetch('/api/profile/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to change password')
      }
      return response.json()
    },
  })
}
