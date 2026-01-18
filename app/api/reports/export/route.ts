import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

type ExportFormat = 'csv' | 'excel' | 'pdf'
type ReportType = 'summary' | 'tasks' | 'departments' | 'users'

interface ExportRequestBody {
  format: ExportFormat
  reportType: ReportType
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

interface TaskRow {
  id: string
  title: string
  description: string | null
  status: string
  priority: string
  due_date: string | null
  created_at: string
  completed_at: string | null
  departments: { name: string } | null
  task_categories: { name: string } | null
  task_assignees: Array<{ users: { first_name: string; last_name: string } | null }>
}

// GET /api/reports/export - Export report data
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Only admins and project leaders can export reports
    if (!['super_admin', 'admin', 'project_leader'].includes(profile.role)) {
      return NextResponse.json(
        { error: 'Access denied. Exporting reports requires admin privileges.' },
        { status: 403 }
      )
    }

    const body: ExportRequestBody = await request.json()

    if (!body.format || !body.reportType) {
      return NextResponse.json(
        { error: 'format and reportType are required' },
        { status: 400 }
      )
    }

    // Fetch the data based on report type
    let data: Record<string, unknown>[] = []
    let headers: string[] = []

    switch (body.reportType) {
      case 'tasks':
        const { data: taskData, headers: taskHeaders } = await fetchTasksData(
          profile.role,
          profile.department_id,
          body.filters
        )
        data = taskData
        headers = taskHeaders
        break
      case 'departments':
        const { data: deptData, headers: deptHeaders } = await fetchDepartmentData(
          profile.role,
          profile.department_id
        )
        data = deptData
        headers = deptHeaders
        break
      case 'summary':
        const { data: summaryData, headers: summaryHeaders } = await fetchSummaryData(
          profile.role,
          profile.department_id,
          body.filters
        )
        data = summaryData
        headers = summaryHeaders
        break
      default:
        return NextResponse.json(
          { error: `Unknown report type: ${body.reportType}` },
          { status: 400 }
        )
    }

    // Generate export based on format
    const title = body.title || `${body.reportType}_report`
    const timestamp = new Date().toISOString().split('T')[0]
    const filename = `${title}_${timestamp}`

    switch (body.format) {
      case 'csv':
        const csvContent = generateCSV(headers, data)
        return new NextResponse(csvContent, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="${filename}.csv"`,
          },
        })

      case 'excel':
        // Return data as JSON for client-side xlsx generation
        // (xlsx library works better client-side)
        return NextResponse.json({
          data,
          headers,
          filename: `${filename}.xlsx`,
          format: 'excel',
        })

      case 'pdf':
        // Return structured data for client-side PDF generation
        // (jspdf works better client-side for complex reports)
        return NextResponse.json({
          data,
          headers,
          filename: `${filename}.pdf`,
          format: 'pdf',
          title: title.replace(/_/g, ' ').toUpperCase(),
          generatedAt: new Date().toISOString(),
          generatedBy: user.email,
        })

      default:
        return NextResponse.json(
          { error: `Unsupported format: ${body.format}` },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Export API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Generate CSV string from data
function generateCSV(
  headers: string[],
  data: Record<string, unknown>[]
): string {
  const escapeCSV = (value: unknown): string => {
    if (value === null || value === undefined) return ''
    const str = String(value)
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const headerRow = headers.map(escapeCSV).join(',')
  const dataRows = data.map((row) =>
    headers.map((header) => escapeCSV(row[header])).join(',')
  )

  return [headerRow, ...dataRows].join('\n')
}

// Fetch tasks data for export
async function fetchTasksData(
  role: string,
  departmentId: string | null,
  filters?: ExportRequestBody['filters']
): Promise<{ data: Record<string, unknown>[]; headers: string[] }> {
  let query = supabaseAdmin
    .from('tasks')
    .select(`
      id,
      title,
      description,
      status,
      priority,
      due_date,
      created_at,
      completed_at,
      departments!tasks_department_id_fkey ( name ),
      task_categories ( name ),
      task_assignees ( users!task_assignees_user_id_fkey ( first_name, last_name ) )
    `)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  // Apply role-based filtering
  if (role === 'admin' && departmentId) {
    query = query.eq('department_id', departmentId)
  }

  // Apply filters
  if (filters?.departmentId && role === 'super_admin') {
    query = query.eq('department_id', filters.departmentId)
  }
  if (filters?.status?.length) {
    query = query.in('status', filters.status as ('pending' | 'in_progress' | 'completed' | 'overdue' | 'cancelled' | 'in_review')[])
  }
  if (filters?.priority?.length) {
    query = query.in('priority', filters.priority as ('low' | 'medium' | 'high' | 'urgent')[])
  }
  if (filters?.startDate) {
    query = query.gte('created_at', filters.startDate)
  }
  if (filters?.endDate) {
    query = query.lte('created_at', filters.endDate)
  }

  const { data: tasks } = await query

  const headers = [
    'ID',
    'Title',
    'Description',
    'Status',
    'Priority',
    'Department',
    'Category',
    'Assignees',
    'Due Date',
    'Created At',
    'Completed At',
  ]

  const formattedData = (tasks || []).map((task) => ({
    ID: task.id,
    Title: task.title,
    Description: task.description || '',
    Status: task.status,
    Priority: task.priority,
    Department: task.departments?.name || 'Unassigned',
    Category: task.task_categories?.name || 'Uncategorized',
    Assignees: task.task_assignees
      ?.map((a) => `${a.users?.first_name || ''} ${a.users?.last_name || ''}`.trim())
      .filter(Boolean)
      .join(', ') || 'Unassigned',
    'Due Date': task.due_date
      ? new Date(task.due_date).toLocaleDateString()
      : 'No due date',
    'Created At': task.created_at 
      ? new Date(task.created_at).toLocaleDateString()
      : 'Unknown',
    'Completed At': task.completed_at
      ? new Date(task.completed_at).toLocaleDateString()
      : 'Not completed',
  }))

  return { data: formattedData, headers }
}

// Fetch department performance data for export
async function fetchDepartmentData(
  role: string,
  departmentId: string | null
): Promise<{ data: Record<string, unknown>[]; headers: string[] }> {
  let query = supabaseAdmin
    .from('departments')
    .select('id, name, code')

  if (role === 'admin' && departmentId) {
    query = query.eq('id', departmentId)
  }

  const { data: departments, error: deptError } = await query

  if (deptError || !departments) {
    console.error('Error fetching departments:', deptError)
    return { data: [], headers: [] }
  }

  // Get task metrics for each department
  const formattedData = await Promise.all(
    departments.map(async (dept) => {
      // Get total tasks count
      const { count: totalTasks } = await supabaseAdmin
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('department_id', dept.id)
        .is('deleted_at', null)

      // Get completed tasks count
      const { count: completedTasks } = await supabaseAdmin
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('department_id', dept.id)
        .eq('status', 'completed')
        .is('deleted_at', null)

      // Get overdue tasks count
      const { count: overdueTasks } = await supabaseAdmin
        .from('tasks')
        .select('*', { count: 'exact', head: true })
        .eq('department_id', dept.id)
        .lt('due_date', new Date().toISOString())
        .neq('status', 'completed')
        .is('deleted_at', null)

      // Get team members count
      const { count: teamMembers } = await supabaseAdmin
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('department_id', dept.id)
        .eq('is_active', true)
        .is('deleted_at', null)

      const completionRate = totalTasks
        ? Math.round(((completedTasks || 0) / totalTasks) * 100)
        : 0

      return {
        Department: dept.name,
        Code: dept.code,
        'Total Tasks': totalTasks || 0,
        'Completed Tasks': completedTasks || 0,
        'Overdue Tasks': overdueTasks || 0,
        'Completion Rate': `${completionRate}%`,
        'Team Members': teamMembers || 0,
      }
    })
  )

  const headers = [
    'Department',
    'Code',
    'Total Tasks',
    'Completed Tasks',
    'Overdue Tasks',
    'Completion Rate',
    'Team Members',
  ]

  return { data: formattedData, headers }
}

// Fetch summary data for export
async function fetchSummaryData(
  role: string,
  departmentId: string | null,
  filters?: ExportRequestBody['filters']
): Promise<{ data: Record<string, unknown>[]; headers: string[] }> {
  const now = new Date()
  let startDate: Date

  switch (filters?.period) {
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      break
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      break
    case 'quarter':
      const quarterStart = Math.floor(now.getMonth() / 3) * 3
      startDate = new Date(now.getFullYear(), quarterStart, 1)
      break
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1)
      break
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
  }

  let query = supabaseAdmin
    .from('tasks')
    .select('id, status, priority, created_at, due_date, completed_at')
    .gte('created_at', startDate.toISOString())
    .is('deleted_at', null)

  if (role === 'admin' && departmentId) {
    query = query.eq('department_id', departmentId)
  }

  const { data: tasks } = await query

  const statusCounts = (tasks || []).reduce(
    (acc, task) => {
      acc[task.status] = (acc[task.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  const priorityCounts = (tasks || []).reduce(
    (acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  const headers = ['Metric', 'Value']
  const data = [
    { Metric: 'Period', Value: filters?.period || 'month' },
    { Metric: 'Total Tasks', Value: tasks?.length || 0 },
    { Metric: 'Pending', Value: statusCounts['pending'] || 0 },
    { Metric: 'In Progress', Value: statusCounts['in_progress'] || 0 },
    { Metric: 'Completed', Value: statusCounts['completed'] || 0 },
    { Metric: 'Overdue', Value: statusCounts['overdue'] || 0 },
    { Metric: 'High Priority', Value: priorityCounts['high'] || 0 },
    { Metric: 'Medium Priority', Value: priorityCounts['medium'] || 0 },
    { Metric: 'Low Priority', Value: priorityCounts['low'] || 0 },
    {
      Metric: 'Completion Rate',
      Value: tasks?.length
        ? `${Math.round(((statusCounts['completed'] || 0) / tasks.length) * 100)}%`
        : '0%',
    },
  ]

  return { data, headers }
}
