import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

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

// GET /api/workload/trends - Get weekly task trends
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

    // Get current week's start (Monday)
    const now = new Date()
    const dayOfWeek = now.getDay()
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1 // Adjust for Monday start
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - diff)
    weekStart.setHours(0, 0, 0, 0)

    console.log('[Workload Trends] Week start:', weekStart.toISOString(), 'Now:', now.toISOString())

    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const weeklyTrends: DailyTrend[] = []

    let totalAssigned = 0
    let totalCompleted = 0

    // Get data for each day of the week
    for (let i = 0; i < 7; i++) {
      const dayStart = new Date(weekStart)
      dayStart.setDate(weekStart.getDate() + i)
      const dayEnd = new Date(dayStart)
      dayEnd.setDate(dayStart.getDate() + 1)

      // Get tasks created on this day (assigned)
      let assignedQuery = supabaseAdmin
        .from('tasks')
        .select('id', { count: 'exact' })
        .is('deleted_at', null)
        .gte('created_at', dayStart.toISOString())
        .lt('created_at', dayEnd.toISOString())

      if (deptFilter) {
        assignedQuery = assignedQuery.eq('department_id', deptFilter)
      }

      const { count: assignedCount, error: assignedError } = await assignedQuery

      if (assignedError) {
        console.error('[Workload Trends] Assigned query error:', assignedError)
      }

      // Get tasks completed on this day
      // First try with completed_at, then fall back to status check with updated_at
      let completedQuery = supabaseAdmin
        .from('tasks')
        .select('id', { count: 'exact' })
        .is('deleted_at', null)
        .eq('status', 'completed')
        .gte('updated_at', dayStart.toISOString())
        .lt('updated_at', dayEnd.toISOString())

      if (deptFilter) {
        completedQuery = completedQuery.eq('department_id', deptFilter)
      }

      const { count: completedCount, error: completedError } = await completedQuery

      if (completedError) {
        console.error('[Workload Trends] Completed query error:', completedError)
      }

      const tasksAssigned = assignedCount || 0
      const tasksCompleted = completedCount || 0

      totalAssigned += tasksAssigned
      totalCompleted += tasksCompleted

      weeklyTrends.push({
        day: dayNames[i],
        dayOfWeek: i,
        tasksAssigned,
        tasksCompleted,
        date: dayStart.toISOString().split('T')[0],
      })
    }

    console.log('[Workload Trends] Results:', {
      totalAssigned,
      totalCompleted,
      weeklyTrends: weeklyTrends.map(t => `${t.day}: ${t.tasksAssigned}/${t.tasksCompleted}`)
    })

    const response: TrendsResponse = {
      weeklyTrends,
      totalAssigned,
      totalCompleted,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Workload trends API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
