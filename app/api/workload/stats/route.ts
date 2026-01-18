import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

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

// GET /api/workload/stats - Get aggregate workload statistics
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile for role-based access
    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Check if user can access workload data
    const canAccessWorkload = ['super_admin', 'admin', 'project_leader'].includes(profile.role)
    if (!canAccessWorkload) {
      return NextResponse.json(
        { error: 'Access denied. Workload view requires admin privileges.' },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const departmentId = searchParams.get('department_id')

    // Apply department filter based on role
    let deptFilter: string | null = null
    if (profile.role === 'super_admin') {
      deptFilter = departmentId || null
    } else {
      deptFilter = profile.department_id
    }

    // Get current period (this week)
    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - now.getDay())
    weekStart.setHours(0, 0, 0, 0)

    // Previous week for comparison
    const prevWeekStart = new Date(weekStart)
    prevWeekStart.setDate(prevWeekStart.getDate() - 7)
    const prevWeekEnd = new Date(weekStart)

    // Build current tasks query
    let currentQuery = supabaseAdmin
      .from('tasks')
      .select('id, status, due_date')
      .is('deleted_at', null)

    if (deptFilter) {
      currentQuery = currentQuery.eq('department_id', deptFilter)
    }

    const { data: tasks, error: tasksError } = await currentQuery

    if (tasksError) {
      console.error('Tasks fetch error:', tasksError)
      return NextResponse.json({ error: tasksError.message }, { status: 500 })
    }

    // Calculate current stats
    const totalTasks = tasks?.length || 0
    const completedTasks = tasks?.filter((t) => t.status === 'completed').length || 0
    const inProgressTasks = tasks?.filter((t) => t.status === 'in_progress').length || 0
    const pendingTasks = tasks?.filter((t) => t.status === 'pending').length || 0
    const overdueTasks = tasks?.filter((t) => t.status === 'overdue').length || 0
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    // Calculate average workload (active tasks per assignee)
    // Get unique users with active task assignments
    const { data: assignees } = await supabaseAdmin
      .from('task_assignees')
      .select('user_id, task_id')

    // Filter to only count active tasks
    const activeTasks = new Set(
      tasks?.filter((t) => ['pending', 'in_progress'].includes(t.status)).map((t) => t.id) || []
    )

    const userTaskCounts = new Map<string, number>()
    assignees?.forEach((a) => {
      if (activeTasks.has(a.task_id)) {
        const count = userTaskCounts.get(a.user_id) || 0
        userTaskCounts.set(a.user_id, count + 1)
      }
    })

    const activeAssignees = userTaskCounts.size
    const totalActiveTasks = Array.from(userTaskCounts.values()).reduce((sum, c) => sum + c, 0)
    const avgTasksPerPerson = activeAssignees > 0 ? totalActiveTasks / activeAssignees : 0
    // Normalize to percentage (assuming 10 tasks = 100% workload)
    const averageWorkload = Math.min(100, Math.round((avgTasksPerPerson / 10) * 100))

    // Get previous week data for comparison
    let prevQuery = supabaseAdmin
      .from('tasks')
      .select('id, status')
      .is('deleted_at', null)
      .gte('created_at', prevWeekStart.toISOString())
      .lt('created_at', prevWeekEnd.toISOString())

    if (deptFilter) {
      prevQuery = prevQuery.eq('department_id', deptFilter)
    }

    const { data: prevTasks } = await prevQuery

    const prevTotal = prevTasks?.length || 0
    const prevCompleted = prevTasks?.filter((t) => t.status === 'completed').length || 0
    const prevOverdue = prevTasks?.filter((t) => t.status === 'overdue').length || 0

    const weekOverWeek = {
      totalChange: prevTotal > 0 ? Math.round(((totalTasks - prevTotal) / prevTotal) * 100) : 0,
      completedChange: prevCompleted > 0 ? Math.round(((completedTasks - prevCompleted) / prevCompleted) * 100) : 0,
      overdueChange: prevOverdue > 0 ? Math.round(((overdueTasks - prevOverdue) / prevOverdue) * 100) : 0,
    }

    const response: WorkloadStats = {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      pendingTasks,
      averageWorkload,
      completionRate,
      weekOverWeek,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Workload stats API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
