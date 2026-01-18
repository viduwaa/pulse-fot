import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

interface DepartmentPerformance {
  id: string
  name: string
  code: string
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  completionRate: number
  onTimeRate: number
  avgCompletionTimeHours: number
  activeUsers: number
  efficiencyScore: number
}

interface ReportsDepartmentsResponse {
  departments: DepartmentPerformance[]
  comparison: {
    topPerformer: string
    lowestPerformer: string
    avgCompletionRate: number
    avgEfficiency: number
  }
}

// GET /api/reports/departments - Get department performance comparison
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

    // Only super_admin can see all departments comparison
    // Admin can only see their own department
    if (!['super_admin', 'admin'].includes(profile.role)) {
      return NextResponse.json(
        { error: 'Access denied. Department reports require admin privileges.' },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const period = searchParams.get('period') || 'month'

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
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    // Get departments
    let deptQuery = supabaseAdmin.from('departments').select('id, name, code')

    // Non-super_admin can only see their own department
    if (profile.role !== 'super_admin') {
      deptQuery = deptQuery.eq('id', profile.department_id)
    }

    const { data: departments, error: deptError } = await deptQuery

    if (deptError) {
      return NextResponse.json({ error: deptError.message }, { status: 500 })
    }

    const departmentPerformance: DepartmentPerformance[] = []

    for (const dept of departments || []) {
      // Get tasks for this department
      const { data: tasks } = await supabaseAdmin
        .from('tasks')
        .select('id, status, due_date, completed_at, created_at')
        .eq('department_id', dept.id)
        .is('deleted_at', null)
        .gte('created_at', startDate.toISOString())

      const totalTasks = tasks?.length || 0
      const completedTasks =
        tasks?.filter((t) => t.status === 'completed').length || 0
      const pendingTasks =
        tasks?.filter((t) => t.status === 'pending').length || 0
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

      // Average completion time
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

      // Get active users count
      const { count: activeUsers } = await supabaseAdmin
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('department_id', dept.id)
        .eq('is_active', true)
        .is('deleted_at', null)

      // Calculate efficiency score (weighted combination)
      // 40% completion rate + 40% on-time rate + 20% inverse of avg time (faster = better)
      const timeScore = Math.max(0, 100 - avgCompletionTimeHours)
      const efficiencyScore = Math.round(
        completionRate * 0.4 + onTimeRate * 0.4 + timeScore * 0.2
      )

      departmentPerformance.push({
        id: dept.id,
        name: dept.name,
        code: dept.code,
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
        completionRate,
        onTimeRate,
        avgCompletionTimeHours,
        activeUsers: activeUsers || 0,
        efficiencyScore,
      })
    }

    // Sort by efficiency score
    departmentPerformance.sort((a, b) => b.efficiencyScore - a.efficiencyScore)

    // Calculate comparison metrics
    const avgCompletionRate =
      departmentPerformance.length > 0
        ? Math.round(
            departmentPerformance.reduce((sum, d) => sum + d.completionRate, 0) /
              departmentPerformance.length
          )
        : 0

    const avgEfficiency =
      departmentPerformance.length > 0
        ? Math.round(
            departmentPerformance.reduce(
              (sum, d) => sum + d.efficiencyScore,
              0
            ) / departmentPerformance.length
          )
        : 0

    const response: ReportsDepartmentsResponse = {
      departments: departmentPerformance,
      comparison: {
        topPerformer: departmentPerformance[0]?.name || 'N/A',
        lowestPerformer:
          departmentPerformance[departmentPerformance.length - 1]?.name || 'N/A',
        avgCompletionRate,
        avgEfficiency,
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Reports departments API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
