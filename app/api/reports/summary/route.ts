import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

interface Department {
  id: string
  name: string
  code: string
}

interface ReportsSummaryResponse {
  stats: {
    totalTasks: number
    completedTasks: number
    pendingTasks: number
    inProgressTasks: number
    overdueTasks: number
    completionRate: number
    onTimeRate: number
    avgCompletionTimeHours: number
  }
  trends: {
    month: string
    completed: number
    onTime: number
    delayed: number
  }[]
  categoryDistribution: {
    name: string
    count: number
    percentage: number
    color: string
  }[]
  periodComparison: {
    metric: string
    current: number
    previous: number
    change: number
    changeType: 'increase' | 'decrease' | 'stable'
  }[]
  departments: Department[] // Available departments for filtering
}

// GET /api/reports/summary - Get report summary with role-based filtering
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

    // Check if user can access reports
    const canAccessReports = ['super_admin', 'admin', 'project_leader'].includes(
      profile.role
    )
    if (!canAccessReports) {
      return NextResponse.json(
        { error: 'Access denied. Reports require admin privileges.' },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const period = searchParams.get('period') || 'month' // week, month, quarter, year
    const departmentId = searchParams.get('department_id')

    // Determine date range based on period
    const now = new Date()
    let startDate: Date
    let previousStartDate: Date
    let previousEndDate: Date

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        previousStartDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
        previousEndDate = startDate
        break
      case 'quarter':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        previousStartDate = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000)
        previousEndDate = startDate
        break
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        previousStartDate = new Date(now.getTime() - 730 * 24 * 60 * 60 * 1000)
        previousEndDate = startDate
        break
      default: // month
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        previousStartDate = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)
        previousEndDate = startDate
    }

    // Apply department filter based on role
    // Project leaders see only their assigned tasks
    let deptFilter: string | null = null
    let projectLeaderTaskIds: string[] | null = null
    
    if (profile.role === 'super_admin') {
      deptFilter = departmentId || null // Can filter by any or see all
    } else if (profile.role === 'admin') {
      // Admin can filter within their own department or see all if no filter specified
      // But if a specific departmentId is passed, it must match their own
      if (departmentId && departmentId !== profile.department_id) {
        // Admin trying to filter by a different department - restrict to their own
        deptFilter = profile.department_id
      } else {
        deptFilter = departmentId || profile.department_id // Default to their dept
      }
    } else if (profile.role === 'project_leader') {
      // Project leader sees only tasks they are assigned to
      const { data: assignedTasks } = await supabaseAdmin
        .from('task_assignees')
        .select('task_id')
        .eq('user_id', user.id)
      
      projectLeaderTaskIds = assignedTasks?.map(t => t.task_id) || []
      deptFilter = null // Don't filter by department
    } else {
      deptFilter = profile.department_id // Only own department
    }

    const hasTaskFilter = projectLeaderTaskIds !== null

    console.log('[Reports Summary] Role:', profile.role, 'DeptFilter:', deptFilter, 'TaskFilter:', hasTaskFilter, 'RequestedDept:', departmentId)

    // Build base query
    let tasksQuery = supabaseAdmin
      .from('tasks')
      .select(
        `
        id,
        status,
        due_date,
        completed_at,
        created_at,
        task_categories!tasks_category_id_fkey(id, name, color)
      `
      )
      .is('deleted_at', null)
      .gte('created_at', startDate.toISOString())

    if (hasTaskFilter) {
      if (projectLeaderTaskIds!.length > 0) {
        tasksQuery = tasksQuery.in('id', projectLeaderTaskIds!)
      } else {
        // No assigned tasks, use impossible ID to return empty
        tasksQuery = tasksQuery.eq('id', '00000000-0000-0000-0000-000000000000')
      }
    } else if (deptFilter) {
      tasksQuery = tasksQuery.eq('department_id', deptFilter)
    }

    const { data: tasks, error: tasksError } = await tasksQuery

    if (tasksError) {
      console.error('Tasks fetch error:', tasksError)
      return NextResponse.json({ error: tasksError.message }, { status: 500 })
    }

    // Calculate stats
    const totalTasks = tasks?.length || 0
    const completedTasks =
      tasks?.filter((t) => t.status === 'completed').length || 0
    const pendingTasks = tasks?.filter((t) => t.status === 'pending').length || 0
    const inProgressTasks =
      tasks?.filter((t) => t.status === 'in_progress').length || 0
    const overdueTasks =
      tasks?.filter((t) => t.status === 'overdue').length || 0

    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    const completedOnTime =
      tasks?.filter(
        (t) =>
          t.status === 'completed' &&
          t.completed_at &&
          t.due_date &&
          new Date(t.completed_at) <= new Date(t.due_date)
      ).length || 0
    const onTimeRate =
      completedTasks > 0
        ? Math.round((completedOnTime / completedTasks) * 100)
        : 0

    // Calculate average completion time
    const completedWithTimes =
      tasks?.filter(
        (t): t is typeof t & { completed_at: string; created_at: string } => 
          t.status === 'completed' && t.completed_at !== null && t.created_at !== null
      ) || []
    const avgCompletionTimeHours =
      completedWithTimes.length > 0
        ? Math.round(
            (completedWithTimes.reduce((sum, t) => {
              const created = new Date(t.created_at).getTime()
              const completed = new Date(t.completed_at).getTime()
              return sum + (completed - created) / (1000 * 60 * 60)
            }, 0) /
              completedWithTimes.length) *
              10
          ) / 10
        : 0

    // Get monthly trends (last 6 months)
    const trends: ReportsSummaryResponse['trends'] = []
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0)
      const monthName = monthStart.toLocaleDateString('en-US', { month: 'short' })

      let monthQuery = supabaseAdmin
        .from('tasks')
        .select('id, status, due_date, completed_at')
        .is('deleted_at', null)
        .gte('created_at', monthStart.toISOString())
        .lte('created_at', monthEnd.toISOString())

      if (hasTaskFilter) {
        if (projectLeaderTaskIds!.length > 0) {
          monthQuery = monthQuery.in('id', projectLeaderTaskIds!)
        } else {
          monthQuery = monthQuery.eq('id', '00000000-0000-0000-0000-000000000000')
        }
      } else if (deptFilter) {
        monthQuery = monthQuery.eq('department_id', deptFilter)
      }

      const { data: monthTasks } = await monthQuery

      const completed = monthTasks?.filter((t) => t.status === 'completed').length || 0
      const onTime =
        monthTasks?.filter(
          (t) =>
            t.status === 'completed' &&
            t.completed_at &&
            t.due_date &&
            new Date(t.completed_at) <= new Date(t.due_date)
        ).length || 0
      const delayed =
        monthTasks?.filter(
          (t) =>
            t.status === 'completed' &&
            t.completed_at &&
            t.due_date &&
            new Date(t.completed_at) > new Date(t.due_date)
        ).length || 0

      trends.push({ month: monthName, completed, onTime, delayed })
    }

    // Calculate category distribution
    const categoryMap = new Map<
      string,
      { name: string; count: number; color: string }
    >()
    tasks?.forEach((t) => {
      // Access the joined category data using the FK hint name
      const cat = t.task_categories as { id: string; name: string; color: string } | null
      const catName = cat?.name || 'Uncategorized'
      const catColor = cat?.color || '#6b7280'
      const existing = categoryMap.get(catName)
      if (existing) {
        existing.count++
      } else {
        categoryMap.set(catName, { name: catName, count: 1, color: catColor })
      }
    })

    const categoryDistribution: ReportsSummaryResponse['categoryDistribution'] =
      Array.from(categoryMap.values()).map((cat) => ({
        ...cat,
        percentage:
          totalTasks > 0 ? Math.round((cat.count / totalTasks) * 100) : 0,
      }))

    console.log('[Reports Summary] Total tasks:', totalTasks, 'Categories:', categoryDistribution.length, 'Distribution:', JSON.stringify(categoryDistribution))

    // Get previous period data for comparison
    let prevQuery = supabaseAdmin
      .from('tasks')
      .select('id, status, due_date, completed_at')
      .is('deleted_at', null)
      .gte('created_at', previousStartDate.toISOString())
      .lt('created_at', previousEndDate.toISOString())

    if (hasTaskFilter) {
      if (projectLeaderTaskIds!.length > 0) {
        prevQuery = prevQuery.in('id', projectLeaderTaskIds!)
      } else {
        prevQuery = prevQuery.eq('id', '00000000-0000-0000-0000-000000000000')
      }
    } else if (deptFilter) {
      prevQuery = prevQuery.eq('department_id', deptFilter)
    }

    const { data: prevTasks } = await prevQuery

    const prevTotal = prevTasks?.length || 0
    const prevCompleted =
      prevTasks?.filter((t) => t.status === 'completed').length || 0
    const prevCompletionRate =
      prevTotal > 0 ? Math.round((prevCompleted / prevTotal) * 100) : 0

    const prevOnTime =
      prevTasks?.filter(
        (t) =>
          t.status === 'completed' &&
          t.completed_at &&
          t.due_date &&
          new Date(t.completed_at) <= new Date(t.due_date)
      ).length || 0
    const prevOnTimeRate =
      prevCompleted > 0 ? Math.round((prevOnTime / prevCompleted) * 100) : 0

    const periodComparison: ReportsSummaryResponse['periodComparison'] = [
      {
        metric: 'Total Tasks',
        current: totalTasks,
        previous: prevTotal,
        change: totalTasks - prevTotal,
        changeType:
          totalTasks > prevTotal
            ? 'increase'
            : totalTasks < prevTotal
            ? 'decrease'
            : 'stable',
      },
      {
        metric: 'Completion Rate',
        current: completionRate,
        previous: prevCompletionRate,
        change: completionRate - prevCompletionRate,
        changeType:
          completionRate > prevCompletionRate
            ? 'increase'
            : completionRate < prevCompletionRate
            ? 'decrease'
            : 'stable',
      },
      {
        metric: 'On-Time Rate',
        current: onTimeRate,
        previous: prevOnTimeRate,
        change: onTimeRate - prevOnTimeRate,
        changeType:
          onTimeRate > prevOnTimeRate
            ? 'increase'
            : onTimeRate < prevOnTimeRate
            ? 'decrease'
            : 'stable',
      },
    ]

    // Fetch departments for filtering (super_admin and admin)
    let departments: Department[] = []
    if (profile.role === 'super_admin' || profile.role === 'admin') {
      const { data: deptData, error: deptError } = await supabaseAdmin
        .from('departments')
        .select('id, name, code')
        .order('name')
      
      if (deptError) {
        console.error('[Reports Summary] Error fetching departments:', deptError)
      } else {
        console.log('[Reports Summary] Fetched departments:', deptData?.length || 0)
        departments = (deptData || []) as Department[]
      }
    }

    const response: ReportsSummaryResponse = {
      stats: {
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
        completionRate,
        onTimeRate,
        avgCompletionTimeHours,
      },
      trends,
      categoryDistribution,
      periodComparison,
      departments,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Reports summary API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
