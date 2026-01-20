// Types for Reports View components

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

export interface ReportFilters {
  period: 'week' | 'month' | 'quarter' | 'year'
  departmentId: string | null
}

export interface ExportFormat {
  type: 'csv' | 'excel' | 'pdf'
  reportType: 'summary' | 'tasks' | 'departments'
}

// Chart.js color palette
export const CHART_COLORS = {
  blue: '#3b82f6',
  emerald: '#10b981',
  amber: '#f59e0b',
  purple: '#8b5cf6',
  red: '#ef4444',
  cyan: '#06b6d4',
  pink: '#ec4899',
  indigo: '#6366f1',
} as const

export const CATEGORY_COLORS: Record<string, string> = {
  'Paper Marking': CHART_COLORS.blue,
  'Research': CHART_COLORS.emerald,
  'Administrative': CHART_COLORS.amber,
  'Academic': CHART_COLORS.purple,
  'Teaching': CHART_COLORS.cyan,
  'Supervision': CHART_COLORS.pink,
  'Other': CHART_COLORS.indigo,
}

// Get color for a category with fallback
export function getCategoryColor(category: string, index: number = 0): string {
  if (CATEGORY_COLORS[category]) {
    return CATEGORY_COLORS[category]
  }
  const colors = Object.values(CHART_COLORS)
  return colors[index % colors.length]
}

// ============================================================================
// Task Report Types
// ============================================================================

export interface TaskReportAssignee {
  id: string
  name: string
  email: string
  completedAt: string | null
  acknowledgedAt: string | null
  durationHours: number | null
  status: 'pending' | 'in_progress' | 'completed'
}

export interface TaskReportSubtaskProgress {
  total: number
  completed: number
  percentage: number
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

export interface TaskReportFilters {
  period: 'week' | 'month' | 'quarter' | 'year' | 'all'
  departmentId?: string
  status?: string
  priority?: string
  assigneeId?: string
  search?: string
  sortBy?: 'created_at' | 'due_date' | 'completed_at' | 'title' | 'status' | 'priority'
  sortOrder?: 'asc' | 'desc'
}
