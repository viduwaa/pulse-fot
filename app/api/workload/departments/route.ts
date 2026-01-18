import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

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

// GET /api/workload/departments - Get department-level workload data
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

    // Get all departments
    const { data: departments, error: deptError } = await supabaseAdmin
      .from('departments')
      .select('id, name, code')
      .order('name')

    if (deptError) {
      console.error('Departments fetch error:', deptError)
      return NextResponse.json({ error: deptError.message }, { status: 500 })
    }

    // Get all tasks grouped by department
    const { data: tasks, error: tasksError } = await supabaseAdmin
      .from('tasks')
      .select('id, status, department_id')
      .is('deleted_at', null)

    if (tasksError) {
      console.error('Tasks fetch error:', tasksError)
      return NextResponse.json({ error: tasksError.message }, { status: 500 })
    }

    // Get member counts per department
    const { data: users, error: usersError } = await supabaseAdmin
      .from('users')
      .select('department_id')
      .not('role', 'eq', 'super_admin')

    if (usersError) {
      console.error('Users fetch error:', usersError)
      return NextResponse.json({ error: usersError.message }, { status: 500 })
    }

    // Build department stats
    const deptTaskMap = new Map<string, {
      total: number
      completed: number
      inProgress: number
      overdue: number
      pending: number
    }>()

    const deptMemberCount = new Map<string, number>()

    // Count tasks per department
    tasks?.forEach((t) => {
      if (!t.department_id) return
      const current = deptTaskMap.get(t.department_id) || {
        total: 0,
        completed: 0,
        inProgress: 0,
        overdue: 0,
        pending: 0,
      }

      current.total++
      if (t.status === 'completed') current.completed++
      else if (t.status === 'in_progress') current.inProgress++
      else if (t.status === 'overdue') current.overdue++
      else if (t.status === 'pending') current.pending++

      deptTaskMap.set(t.department_id, current)
    })

    // Count members per department
    users?.forEach((u) => {
      if (!u.department_id) return
      const count = deptMemberCount.get(u.department_id) || 0
      deptMemberCount.set(u.department_id, count + 1)
    })

    // Build response
    const departmentWorkloads: DepartmentWorkload[] = (departments || []).map((d) => {
      const stats = deptTaskMap.get(d.id) || {
        total: 0,
        completed: 0,
        inProgress: 0,
        overdue: 0,
        pending: 0,
      }
      const memberCount = deptMemberCount.get(d.id) || 0
      const activeTasks = stats.inProgress + stats.pending + stats.overdue

      // Calculate workload percentage based on active tasks per member
      // Assuming 5 active tasks per member = 100% workload
      const workloadPercentage = memberCount > 0
        ? Math.min(100, Math.round((activeTasks / (memberCount * 5)) * 100))
        : 0

      const completionRate = stats.total > 0
        ? Math.round((stats.completed / stats.total) * 100)
        : 0

      return {
        id: d.id,
        name: d.name,
        code: d.code,
        totalTasks: stats.total,
        completedTasks: stats.completed,
        inProgressTasks: stats.inProgress,
        overdueTasks: stats.overdue,
        pendingTasks: stats.pending,
        workloadPercentage,
        completionRate,
        memberCount,
      }
    })

    // Filter for non-super_admin users to only see their department
    let filteredDepartments = departmentWorkloads
    if (profile.role !== 'super_admin') {
      filteredDepartments = departmentWorkloads.filter(
        (d) => d.id === profile.department_id
      )
    }

    // Sort by workload percentage descending
    filteredDepartments.sort((a, b) => b.workloadPercentage - a.workloadPercentage)

    const response: DepartmentWorkloadResponse = {
      departments: filteredDepartments,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Workload departments API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
