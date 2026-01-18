import { useQuery } from '@tanstack/react-query'

// ============================================================================
// Types
// ============================================================================

export interface WorkloadStats {
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  overdueTasks: number
  pendingTasks: number
  averageWorkload: number
  completionRate: number
  weekOverWeek: {
    totalChange: number
    completedChange: number
    overdueChange: number
  }
}

export interface TeamMemberWorkload {
  id: string
  name: string
  firstName: string
  lastName: string
  avatarUrl: string | null
  departmentId: string
  departmentName: string
  departmentCode: string
  tasksAssigned: number
  tasksCompleted: number
  tasksInProgress: number
  tasksOverdue: number
  tasksPending: number
  workloadScore: number
  hoursLogged: number
  trend: 'up' | 'down' | 'stable'
}

export interface TeamWorkloadResponse {
  teamMembers: TeamMemberWorkload[]
  totalMembers: number
  departments: { id: string; name: string; code: string }[]
}

export interface DepartmentWorkload {
  id: string
  name: string
  code: string
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  overdueTasks: number
  pendingTasks: number
  workloadPercentage: number
  completionRate: number
  memberCount: number
}

export interface DepartmentWorkloadResponse {
  departments: DepartmentWorkload[]
}

export interface DailyTrend {
  day: string
  dayOfWeek: number
  tasksAssigned: number
  tasksCompleted: number
  date: string
}

export interface TrendsResponse {
  weeklyTrends: DailyTrend[]
  totalAssigned: number
  totalCompleted: number
}

// ============================================================================
// Query Keys
// ============================================================================

export const workloadKeys = {
  all: ['workload'] as const,
  stats: (departmentId?: string) => [...workloadKeys.all, 'stats', departmentId] as const,
  team: (departmentId?: string) => [...workloadKeys.all, 'team', departmentId] as const,
  departments: () => [...workloadKeys.all, 'departments'] as const,
  trends: (departmentId?: string) => [...workloadKeys.all, 'trends', departmentId] as const,
}

// ============================================================================
// API Functions
// ============================================================================

async function fetchWorkloadStats(departmentId?: string): Promise<WorkloadStats> {
  const params = new URLSearchParams()
  if (departmentId) params.set('department_id', departmentId)

  const url = `/api/workload/stats${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch workload stats')
  }

  return response.json()
}

async function fetchTeamWorkload(departmentId?: string): Promise<TeamWorkloadResponse> {
  const params = new URLSearchParams()
  if (departmentId) params.set('department_id', departmentId)

  const url = `/api/workload/team${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch team workload')
  }

  return response.json()
}

async function fetchDepartmentWorkload(): Promise<DepartmentWorkloadResponse> {
  const response = await fetch('/api/workload/departments')

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch department workload')
  }

  return response.json()
}

async function fetchWorkloadTrends(departmentId?: string): Promise<TrendsResponse> {
  const params = new URLSearchParams()
  if (departmentId) params.set('department_id', departmentId)

  const url = `/api/workload/trends${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch workload trends')
  }

  return response.json()
}

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook to fetch aggregate workload statistics
 */
export function useWorkloadStats(departmentId?: string) {
  return useQuery({
    queryKey: workloadKeys.stats(departmentId),
    queryFn: () => fetchWorkloadStats(departmentId),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
  })
}

/**
 * Hook to fetch team member workload data
 */
export function useTeamWorkload(departmentId?: string) {
  return useQuery({
    queryKey: workloadKeys.team(departmentId),
    queryFn: () => fetchTeamWorkload(departmentId),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
  })
}

/**
 * Hook to fetch department-level workload data
 */
export function useDepartmentWorkload() {
  return useQuery({
    queryKey: workloadKeys.departments(),
    queryFn: fetchDepartmentWorkload,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
  })
}

/**
 * Hook to fetch weekly workload trends
 */
export function useWorkloadTrends(departmentId?: string) {
  return useQuery({
    queryKey: workloadKeys.trends(departmentId),
    queryFn: () => fetchWorkloadTrends(departmentId),
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false,
  })
}
