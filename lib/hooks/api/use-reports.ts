import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// ============================================================================
// Types
// ============================================================================

export interface ReportStats {
  totalTasks: number
  pendingTasks: number
  inProgressTasks: number
  completedTasks: number
  overdueTasks: number
  completionRate: number
  onTimeRate: number
  avgCompletionTimeHours: number
}

export interface TrendData {
  month: string
  completed: number
  onTime: number
  delayed: number
}

export interface CategoryDistribution {
  name: string
  count: number
  percentage: number
  color: string
}

export interface PeriodComparison {
  metric: string
  current: number
  previous: number
  change: number
  changeType: 'increase' | 'decrease' | 'stable'
}

export interface Department {
  id: string
  name: string
  code: string
}

export interface ReportSummaryResponse {
  stats: ReportStats
  trends: TrendData[]
  categoryDistribution: CategoryDistribution[]
  periodComparison: PeriodComparison[]
  departments: Department[] // Available departments for super_admin filtering
}

export interface DepartmentPerformance {
  id: string
  name: string
  code: string
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  completionRate: number
  onTimeRate: number
  avgCompletionTimeHours: number
  efficiencyScore: number
}

export interface DepartmentComparisonResponse {
  departments: DepartmentPerformance[]
  comparison: {
    topPerformer: { id: string; name: string; score: number } | null
    lowestPerformer: { id: string; name: string; score: number } | null
    averageCompletionRate: number
    averageEfficiencyScore: number
  }
}

export interface SavedReport {
  id: string
  name: string
  description: string | null
  report_type: string
  filters: Record<string, unknown>
  created_at: string
  updated_at: string
  is_public: boolean
  created_by: string
}

export interface CreateSavedReportInput {
  name: string
  description?: string
  report_type: string
  filters: Record<string, unknown>
  is_public?: boolean
}

export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf'
  reportType: 'summary' | 'tasks' | 'departments' | 'users'
  filters?: {
    period?: string
    departmentId?: string
    startDate?: string
    endDate?: string
    status?: string[]
    priority?: string[]
  }
  columns?: string[]
  title?: string
}

export interface ExportResponse {
  data: Record<string, unknown>[]
  headers: string[]
  filename: string
  format: string
  title?: string
  generatedAt?: string
  generatedBy?: string
}

// ============================================================================
// Query Keys
// ============================================================================

export const reportKeys = {
  all: ['reports'] as const,
  summary: (options?: { period?: string; departmentId?: string }) =>
    [...reportKeys.all, 'summary', options] as const,
  departments: (options?: { departmentId?: string }) =>
    [...reportKeys.all, 'departments', options] as const,
  saved: () => [...reportKeys.all, 'saved'] as const,
  tasks: (options?: TaskReportOptions) =>
    [...reportKeys.all, 'tasks', options] as const,
}

// Task Report Types
export interface TaskReportAssignee {
  id: string
  name: string
  email: string
  completedAt: string | null
  acknowledgedAt: string | null
  durationHours: number | null
  status: 'pending' | 'in_progress' | 'completed'
}

export interface TaskReportSubtask {
  id: string
  title: string
  isCompleted: boolean
  completedAt: string | null
  assignee: {
    id: string
    name: string
  } | null
  completedBy: {
    id: string
    name: string
  } | null
}

export interface TaskReportSubtaskProgress {
  total: number
  completed: number
  percentage: number
  subtasks: TaskReportSubtask[]
}

export interface TaskReportItem {
  id: string
  title: string
  description: string | null
  status: string
  priority: string
  category: string | null
  categoryColor: string | null
  department: string | null
  departmentCode: string | null
  createdAt: string
  dueDate: string | null
  completedAt: string | null
  createdBy: {
    id: string
    name: string
    email: string
  } | null
  assignees: TaskReportAssignee[]
  subtaskProgress: TaskReportSubtaskProgress
  durationHours: number | null
  daysOverdue: number
  onTimeStatus: 'on_time' | 'delayed' | 'pending' | 'overdue'
  delayCount: number
}

export interface TaskReportSummary {
  totalTasks: number
  completedTasks: number
  onTimeTasks: number
  delayedTasks: number
  avgDurationHours: number
  avgOverdueDays: number
}

export interface TaskReportPagination {
  page: number
  pageSize: number
  totalPages: number
  totalCount: number
}

export interface TaskReportOptions {
  page?: number
  pageSize?: number
  period?: string
  departmentId?: string
  status?: string
  priority?: string
  assigneeId?: string
  search?: string
  sortBy?: string
  sortOrder?: string
}

export interface TaskReportResponse {
  tasks: TaskReportItem[]
  summary: TaskReportSummary
  pagination: TaskReportPagination
}

// ============================================================================
// API Functions
// ============================================================================

async function fetchReportSummary(options?: {
  period?: string
  departmentId?: string
}): Promise<ReportSummaryResponse> {
  const params = new URLSearchParams()
  if (options?.period) params.set('period', options.period)
  if (options?.departmentId) params.set('departmentId', options.departmentId)

  const url = `/api/reports/summary${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch report summary')
  }

  return response.json()
}

async function fetchTaskReport(options?: TaskReportOptions): Promise<TaskReportResponse> {
  const params = new URLSearchParams()
  if (options?.page) params.set('page', options.page.toString())
  if (options?.pageSize) params.set('pageSize', options.pageSize.toString())
  if (options?.period) params.set('period', options.period)
  if (options?.departmentId) params.set('departmentId', options.departmentId)
  if (options?.status) params.set('status', options.status)
  if (options?.priority) params.set('priority', options.priority)
  if (options?.assigneeId) params.set('assigneeId', options.assigneeId)
  if (options?.search) params.set('search', options.search)
  if (options?.sortBy) params.set('sortBy', options.sortBy)
  if (options?.sortOrder) params.set('sortOrder', options.sortOrder)

  const url = `/api/reports/tasks${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch task report')
  }

  return response.json()
}

async function fetchDepartmentComparison(options?: {
  departmentId?: string
}): Promise<DepartmentComparisonResponse> {
  const params = new URLSearchParams()
  if (options?.departmentId) params.set('departmentId', options.departmentId)

  const url = `/api/reports/departments${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch department comparison')
  }

  return response.json()
}

async function fetchSavedReports(): Promise<SavedReport[]> {
  const response = await fetch('/api/reports/saved')

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch saved reports')
  }

  return response.json()
}

async function createSavedReport(
  input: CreateSavedReportInput
): Promise<SavedReport> {
  const response = await fetch('/api/reports/saved', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to save report')
  }

  return response.json()
}

async function deleteSavedReport(id: string): Promise<void> {
  const response = await fetch(`/api/reports/saved?id=${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to delete report')
  }
}

async function exportReport(
  options: ExportOptions
): Promise<ExportResponse | Blob> {
  const response = await fetch('/api/reports/export', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to export report')
  }

  // For CSV, return as blob for download
  if (options.format === 'csv') {
    return response.blob()
  }

  // For Excel/PDF, return JSON for client-side processing
  return response.json()
}

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook to fetch report summary with stats, trends, and distributions
 */
export function useReportSummary(options?: {
  period?: string
  departmentId?: string
}) {
  return useQuery({
    queryKey: reportKeys.summary(options),
    queryFn: () => fetchReportSummary(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })
}

/**
 * Hook to fetch detailed task report with pagination and filters
 */
export function useTaskReport(options?: TaskReportOptions) {
  return useQuery({
    queryKey: reportKeys.tasks(options),
    queryFn: () => fetchTaskReport(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData, // Keep previous data while fetching new page (v5 equivalent of keepPreviousData)
  })
}

/**
 * Hook to fetch department performance comparison
 */
export function useDepartmentComparison(options?: { departmentId?: string }) {
  return useQuery({
    queryKey: reportKeys.departments(options),
    queryFn: () => fetchDepartmentComparison(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })
}

/**
 * Hook to fetch saved reports
 */
export function useSavedReports() {
  return useQuery({
    queryKey: reportKeys.saved(),
    queryFn: fetchSavedReports,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

/**
 * Hook to create a saved report
 */
export function useCreateSavedReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createSavedReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.saved() })
    },
  })
}

/**
 * Hook to delete a saved report
 */
export function useDeleteSavedReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteSavedReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: reportKeys.saved() })
    },
  })
}

/**
 * Hook to export report data
 */
export function useExportReport() {
  return useMutation({
    mutationFn: exportReport,
    onSuccess: (data, variables) => {
      // Handle CSV download
      if (variables.format === 'csv' && data instanceof Blob) {
        const url = URL.createObjectURL(data)
        const link = document.createElement('a')
        link.href = url
        link.download = `${variables.title || variables.reportType}_report.csv`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
      }
    },
  })
}

// ============================================================================
// Analytics Types
// ============================================================================

export interface AnalyticsOverallSummary {
  totalMainTasks: number
  completedMainTasks: number
  overdueMainTasks: number
  totalSubtasks: number
  completedSubtasks: number
  overdueSubtasks: number
  taskCompletionRate: number
  subtaskCompletionRate: number
  avgSubtasksPerTask: number
}

export interface AnalyticsCategoryDistribution {
  categoryId: string
  categoryName: string
  categoryColor: string
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  completionRate: number
  totalSubtasks: number
  completedSubtasks: number
}

export interface AnalyticsPriorityDistribution {
  priority: string
  totalCount: number
  completedCount: number
  pendingCount: number
  overdueCount: number
  completionRate: number
}

export interface AnalyticsUserSubtaskStats {
  userId: string
  fullName: string
  avatarUrl: string | null
  role: string
  departmentCode: string
  totalAssignedSubtasks: number
  completedSubtasks: number
  pendingSubtasks: number
  overdueSubtasks: number
  completionRate: number
}

export interface AnalyticsSubtaskDueSummary {
  dueCategory: string
  count: number
  description: string
}

export interface AnalyticsDepartmentPerformance {
  departmentId: string
  departmentCode: string
  departmentName: string
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  taskCompletionRate: number
  totalSubtasks: number
  completedSubtasks: number
  subtaskCompletionRate: number
  teamMemberCount: number
}

export interface AnalyticsResponse {
  overallSummary: AnalyticsOverallSummary
  categoryDistribution: AnalyticsCategoryDistribution[]
  priorityDistribution: AnalyticsPriorityDistribution[]
  userSubtaskStats: AnalyticsUserSubtaskStats[]
  subtaskDueSummary: AnalyticsSubtaskDueSummary[]
  departmentPerformance: AnalyticsDepartmentPerformance[]
}

// ============================================================================
// Analytics API & Hook
// ============================================================================

async function fetchAnalytics(options?: {
  departmentId?: string
}): Promise<AnalyticsResponse> {
  const params = new URLSearchParams()
  if (options?.departmentId) params.set('department_id', options.departmentId)

  const url = `/api/reports/analytics${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch analytics')
  }

  return response.json()
}

/**
 * Hook to fetch comprehensive analytics data
 */
export function useAnalytics(options?: { departmentId?: string }) {
  return useQuery({
    queryKey: [...reportKeys.all, 'analytics', options],
    queryFn: () => fetchAnalytics(options),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// ============================================================================
// User Report Types
// ============================================================================

export interface UserReportSearchResult {
  id: string
  name: string
  email: string
  avatar: string | null
  department: string
  role: string
}

export interface UserReportUser {
  id: string
  name: string
  email: string
  avatar: string | null
  department: string
  departmentId: string
  role: string
}

export interface UserReportStats {
  totalTasks: number
  completed: number
  pending: number
  inProgress: number
  overdue: number
  delayed: number
  onTimeRate: number
}

export interface UserReportTask {
  id: string
  title: string
  status: string
  priority: string
  category: string | null
  dueDate: string | null
  completedAt: string | null
  onTimeStatus: 'on_time' | 'delayed' | 'pending' | 'overdue'
}

export interface UserReportResponse {
  user: UserReportUser
  stats: UserReportStats
  tasks: UserReportTask[]
}

export interface UserSearchResponse {
  users: UserReportSearchResult[]
}

// ============================================================================
// User Report API & Hooks
// ============================================================================

async function fetchUserSearch(search: string): Promise<UserSearchResponse> {
  const params = new URLSearchParams()
  params.set('search', search)

  const url = `/api/reports/users?${params.toString()}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to search users')
  }

  return response.json()
}

async function fetchUserReport(userId: string): Promise<UserReportResponse> {
  const params = new URLSearchParams()
  params.set('userId', userId)

  const url = `/api/reports/users?${params.toString()}`
  const response = await fetch(url)

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch user report')
  }

  return response.json()
}

/**
 * Hook to search users for user reports (with debounce support)
 * Enable when search string is at least 2 characters
 */
export function useUserReportSearch(search: string) {
  return useQuery({
    queryKey: [...reportKeys.all, 'user-search', search],
    queryFn: () => fetchUserSearch(search),
    enabled: search.length >= 2,
    staleTime: 1000 * 60 * 2, // 2 minutes
    placeholderData: (previousData) => previousData,
  })
}

/**
 * Hook to fetch detailed user report data
 * Enable when userId is provided
 */
export function useUserReport(userId: string | null) {
  return useQuery({
    queryKey: [...reportKeys.all, 'user-report', userId],
    queryFn: () => fetchUserReport(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
    refetchOnWindowFocus: false,
  })
}
