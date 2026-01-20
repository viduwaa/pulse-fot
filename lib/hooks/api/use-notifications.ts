import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth/auth-context'

export interface Notification {
  id: string
  user_id: string
  type: 'mention' | 'assignment' | 'deadline' | 'comment' | 'update' | 'system' | 'task_created' | 'task_completed' | 'task_overdue' | 'delay_request' | 'delay_approved' | 'delay_rejected'
  title: string
  message: string
  task_id?: string
  channel_id?: string
  actor_id?: string
  action_url?: string
  is_read: boolean
  read_at?: string
  email_sent: boolean
  email_sent_at?: string
  created_at: string
  // Joined data
  task?: {
    id: string
    title: string
  }
  actor?: {
    id: string
    full_name: string
    avatar_url?: string
  }
}

// Notification query keys
export const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  unreadCount: () => [...notificationKeys.all, 'unread-count'] as const,
}

// Fetch notifications for current user
async function fetchNotifications(): Promise<Notification[]> {
  const response = await fetch('/api/notifications')
  if (!response.ok) {
    throw new Error('Failed to fetch notifications')
  }
  const data = await response.json()
  // API returns { notifications, unreadCount } - extract the array
  return data.notifications || []
}

// Fetch unread count
async function fetchUnreadCount(): Promise<number> {
  const response = await fetch('/api/notifications/unread-count')
  if (!response.ok) {
    return 0
  }
  const data = await response.json()
  return data.count || 0
}

// Hook: List notifications with realtime updates
export function useNotifications() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  const query = useQuery({
    queryKey: notificationKeys.list(),
    queryFn: fetchNotifications,
    enabled: !!user,
    staleTime: 1000 * 60, // 1 minute
  })

  // Setup realtime subscription
  useEffect(() => {
    if (!user) return

    const supabase = createClient()

    const channel = supabase
      .channel('notifications-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          // Add new notification to the cache
          queryClient.setQueryData<Notification[]>(notificationKeys.list(), (old) => {
            if (!old) return [payload.new as Notification]
            return [payload.new as Notification, ...old]
          })
          // Invalidate unread count
          queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          // Update notification in cache
          queryClient.setQueryData<Notification[]>(notificationKeys.list(), (old) => {
            if (!old) return old
            return old.map((n) => 
              n.id === (payload.new as Notification).id ? (payload.new as Notification) : n
            )
          })
          queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, queryClient])

  return query
}

// Hook: Get unread notification count
export function useUnreadNotificationCount() {
  const { user } = useAuth()

  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: fetchUnreadCount,
    enabled: !!user,
    refetchInterval: 1000 * 60 * 5, // Refetch every 5 minutes
  })
}

// Mutation: Mark notification as read
export function useMarkNotificationRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
      })
      if (!response.ok) {
        throw new Error('Failed to mark notification as read')
      }
      return response.json()
    },
    onSuccess: (_, notificationId) => {
      // Update cache
      queryClient.setQueryData<Notification[]>(notificationKeys.list(), (old) => {
        if (!old) return old
        return old.map((n) => 
          n.id === notificationId ? { ...n, is_read: true, read_at: new Date().toISOString() } : n
        )
      })
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    },
  })
}

// Mutation: Mark all notifications as read
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/notifications/mark-all-read', {
        method: 'PATCH',
      })
      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read')
      }
      return response.json()
    },
    onSuccess: () => {
      // Update all in cache
      queryClient.setQueryData<Notification[]>(notificationKeys.list(), (old) => {
        if (!old) return old
        return old.map((n) => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      })
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    },
  })
}

// Mutation: Delete notification
export function useDeleteNotification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Failed to delete notification')
      }
      return response.json()
    },
    onSuccess: (_, notificationId) => {
      // Remove from cache
      queryClient.setQueryData<Notification[]>(notificationKeys.list(), (old) => {
        if (!old) return old
        return old.filter((n) => n.id !== notificationId)
      })
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    },
  })
}

// Mutation: Clear all notifications
export function useClearAllNotifications() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/notifications/clear-all', {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Failed to clear notifications')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.setQueryData<Notification[]>(notificationKeys.list(), [])
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    },
  })
}
