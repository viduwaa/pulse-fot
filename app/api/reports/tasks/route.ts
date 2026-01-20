import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

interface AssigneeDetail {
  id: string
  name: string
  email: string
  completedAt: string | null
  acknowledgedAt: string | null
  durationHours: number | null
  status: 'pending' | 'in_progress' | 'completed'
}

interface SubtaskDetail {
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

interface SubtaskProgress {
  total: number
  completed: number
  percentage: number
  subtasks: SubtaskDetail[]
}

interface TaskReportItem {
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
  assignees: AssigneeDetail[]
  subtaskProgress: SubtaskProgress
  durationHours: number | null
  daysOverdue: number
  onTimeStatus: 'on_time' | 'delayed' | 'pending' | 'overdue'
  delayCount: number
}

interface TaskReportResponse {
  tasks: TaskReportItem[]
  summary: {
    totalTasks: number
    completedTasks: number
    onTimeTasks: number
    delayedTasks: number
    avgDurationHours: number
    avgOverdueDays: number
  }
  pagination: {
    page: number
    pageSize: number
    totalPages: number
    totalCount: number
  }
}

// GET /api/reports/tasks - Get detailed task report data
export async function GET(request: NextRequest) {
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

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1', 10)
    const pageSize = parseInt(searchParams.get('pageSize') || '25', 10)
    const period = searchParams.get('period') || 'month'
    const departmentId = searchParams.get('departmentId')
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const assigneeId = searchParams.get('assigneeId')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'created_at'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Calculate date range
    const now = new Date()
    let startDate: Date
    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'quarter':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        break
      case 'all':
        startDate = new Date(0)
        break
      default: // month
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    // Apply department filter based on role
    let deptFilter: string | null = null
    if (profile.role === 'super_admin') {
      deptFilter = departmentId || null
    } else {
      deptFilter = profile.department_id
    }

    // Build query for tasks with all relations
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
        delay_count,
        department_id,
        departments!tasks_department_id_fkey(id, name, code),
        task_categories!tasks_category_id_fkey(id, name, color),
        created_by_user:users!tasks_created_by_fkey(id, first_name, last_name, email),
        task_assignees(
          id,
          status,
          completed_at,
          acknowledged_at,
          users!task_assignees_user_id_fkey(id, first_name, last_name, email)
        ),
        subtasks(
          id,
          title,
          is_completed,
          completed_at,
          assignee:users!subtasks_assigned_to_fkey(id, first_name, last_name),
          completed_by_user:users!subtasks_completed_by_fkey(id, first_name, last_name)
        )
      `, { count: 'exact' })
      .is('deleted_at', null)

    // Apply date filter (except for 'all')
    if (period !== 'all') {
      query = query.gte('created_at', startDate.toISOString())
    }

    // Apply department filter
    if (deptFilter) {
      query = query.eq('department_id', deptFilter)
    }

    // Apply status filter
    if (status && status !== 'all') {
      query = query.eq('status', status as 'pending' | 'in_progress' | 'completed' | 'overdue' | 'in_review' | 'cancelled')
    }

    // Apply priority filter
    if (priority && priority !== 'all') {
      query = query.eq('priority', priority as 'low' | 'medium' | 'high' | 'urgent')
    }

    // Apply search filter
    if (search) {
      query = query.ilike('title', `%${search}%`)
    }

    // Apply sorting
    const validSortFields = ['created_at', 'due_date', 'completed_at', 'title', 'status', 'priority']
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at'
    query = query.order(sortField, { ascending: sortOrder === 'asc' })

    // Apply pagination
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data: tasks, error: tasksError, count } = await query

    if (tasksError) {
      console.error('Task report fetch error:', tasksError)
      return NextResponse.json({ error: tasksError.message }, { status: 500 })
    }

    // Transform tasks to report format
    const taskReportItems: TaskReportItem[] = (tasks || []).map((task) => {
      const createdAt = task.created_at ? new Date(task.created_at) : new Date()
      const dueDate = task.due_date ? new Date(task.due_date) : null
      const completedAt = task.completed_at ? new Date(task.completed_at) : null

      // Calculate duration (created to completed)
      let durationHours: number | null = null
      if (completedAt) {
        durationHours = Math.round(
          ((completedAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60)) * 10
        ) / 10
      }

      // Calculate days overdue
      let daysOverdue = 0
      if (dueDate) {
        const compareDate = completedAt || now
        if (compareDate > dueDate) {
          daysOverdue = Math.ceil(
            (compareDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)
          )
        }
      }

      // Determine on-time status
      let onTimeStatus: TaskReportItem['onTimeStatus'] = 'pending'
      if (task.status === 'completed') {
        if (completedAt && dueDate) {
          onTimeStatus = completedAt <= dueDate ? 'on_time' : 'delayed'
        } else {
          onTimeStatus = 'on_time' // No due date means on time
        }
      } else if (task.status === 'overdue' || (dueDate && now > dueDate)) {
        onTimeStatus = 'overdue'
      }

      // Process assignees
      const taskAssignees = task.task_assignees as Array<{
        id: string
        status: string | null
        completed_at: string | null
        acknowledged_at: string | null
        users: { id: string; first_name: string; last_name: string; email: string } | null
      }> | null
      
      const assignees: AssigneeDetail[] = (taskAssignees || []).map((a) => {
        let assigneeDuration: number | null = null
        if (a.completed_at && a.acknowledged_at) {
          const ackDate = new Date(a.acknowledged_at)
          const compDate = new Date(a.completed_at)
          assigneeDuration = Math.round(
            ((compDate.getTime() - ackDate.getTime()) / (1000 * 60 * 60)) * 10
          ) / 10
        }

        return {
          id: a.users?.id || a.id,
          name: a.users ? `${a.users.first_name} ${a.users.last_name}`.trim() : 'Unknown',
          email: a.users?.email || '',
          completedAt: a.completed_at,
          acknowledgedAt: a.acknowledged_at,
          durationHours: assigneeDuration,
          status: (a.status as AssigneeDetail['status']) || 'pending',
        }
      })

      // Calculate subtask progress with full details
      const subtasksList = task.subtasks as Array<{
        id: string
        title: string
        is_completed: boolean | null
        completed_at: string | null
        assignee: { id: string; first_name: string; last_name: string } | null
        completed_by_user: { id: string; first_name: string; last_name: string } | null
      }> | null
      const subtasksRaw = subtasksList || []
      
      const subtaskDetails: SubtaskDetail[] = subtasksRaw.map((s) => ({
        id: s.id,
        title: s.title,
        isCompleted: s.is_completed === true,
        completedAt: s.completed_at,
        assignee: s.assignee ? {
          id: s.assignee.id,
          name: `${s.assignee.first_name} ${s.assignee.last_name}`.trim(),
        } : null,
        completedBy: s.completed_by_user ? {
          id: s.completed_by_user.id,
          name: `${s.completed_by_user.first_name} ${s.completed_by_user.last_name}`.trim(),
        } : null,
      }))

      const subtaskProgress: SubtaskProgress = {
        total: subtasksRaw.length,
        completed: subtasksRaw.filter((s) => s.is_completed === true).length,
        percentage: subtasksRaw.length > 0
          ? Math.round((subtasksRaw.filter((s) => s.is_completed === true).length / subtasksRaw.length) * 100)
          : 0,
        subtasks: subtaskDetails,
      }

      // Get category and department info
      const category = task.task_categories as { id: string; name: string; color: string } | null
      const department = task.departments as { id: string; name: string; code: string } | null
      const createdByUser = task.created_by_user as { id: string; first_name: string; last_name: string; email: string } | null

      return {
        id: task.id,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        category: category?.name || null,
        categoryColor: category?.color || null,
        department: department?.name || null,
        departmentCode: department?.code || null,
        createdAt: task.created_at || new Date().toISOString(),
        dueDate: task.due_date,
        completedAt: task.completed_at,
        createdBy: createdByUser ? {
          id: createdByUser.id,
          name: `${createdByUser.first_name} ${createdByUser.last_name}`.trim(),
          email: createdByUser.email,
        } : null,
        assignees,
        subtaskProgress,
        durationHours,
        daysOverdue,
        onTimeStatus,
        delayCount: task.delay_count || 0,
      } as TaskReportItem
    })

    // Filter by assignee if specified (post-query filter due to nested relation)
    let filteredTasks = taskReportItems
    if (assigneeId) {
      filteredTasks = taskReportItems.filter(t =>
        t.assignees.some(a => a.id === assigneeId)
      )
    }

    // Calculate summary statistics
    const completedTasks = filteredTasks.filter(t => t.status === 'completed')
    const onTimeTasks = filteredTasks.filter(t => t.onTimeStatus === 'on_time')
    const delayedTasks = filteredTasks.filter(t => t.onTimeStatus === 'delayed')

    const durationsWithValues = filteredTasks
      .filter(t => t.durationHours !== null)
      .map(t => t.durationHours!)

    const avgDurationHours = durationsWithValues.length > 0
      ? Math.round((durationsWithValues.reduce((a, b) => a + b, 0) / durationsWithValues.length) * 10) / 10
      : 0

    const overdueValues = filteredTasks
      .filter(t => t.daysOverdue > 0)
      .map(t => t.daysOverdue)

    const avgOverdueDays = overdueValues.length > 0
      ? Math.round((overdueValues.reduce((a, b) => a + b, 0) / overdueValues.length) * 10) / 10
      : 0

    const totalCount = count || 0
    const totalPages = Math.ceil(totalCount / pageSize)

    const response: TaskReportResponse = {
      tasks: filteredTasks,
      summary: {
        totalTasks: totalCount,
        completedTasks: completedTasks.length,
        onTimeTasks: onTimeTasks.length,
        delayedTasks: delayedTasks.length,
        avgDurationHours,
        avgOverdueDays,
      },
      pagination: {
        page,
        pageSize,
        totalPages,
        totalCount,
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Task report API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
