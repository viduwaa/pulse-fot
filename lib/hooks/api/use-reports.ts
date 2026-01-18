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
