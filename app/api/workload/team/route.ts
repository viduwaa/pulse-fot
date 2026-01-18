import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export interface TeamMemberWorkload {
  id: string
  name: string
  firstName: string
  lastName: string
  avatarUrl: string | null
  departmentId: string
  departmentName: string
  departmentCode: string
  tasksAssigned: number
  tasksCompleted: number
  tasksInProgress: number
  tasksOverdue: number
  tasksPending: number
  workloadScore: number
  hoursLogged: number
  trend: 'up' | 'down' | 'stable'
}

export interface TeamWorkloadResponse {
  teamMembers: TeamMemberWorkload[]
  totalMembers: number
  departments: { id: string; name: string; code: string }[]
}

// GET /api/workload/team - Get team member workload data
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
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

    const canAccessWorkload = ['super_admin', 'admin', 'project_leader'].includes(profile.role)
    if (!canAccessWorkload) {
      return NextResponse.json(
        { error: 'Access denied. Workload view requires admin privileges.' },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const departmentId = searchParams.get('department_id')

    let deptFilter: string | null = null
    if (profile.role === 'super_admin') {
      deptFilter = departmentId || null
    } else {
      deptFilter = profile.department_id
    }

    let usersQuery = supabaseAdmin
      .from('users')
      .select(`
        id,
        first_name,
        last_name,
        avatar_url,
        department_id,
        departments!users_department_id_fkey(id, name, code)
      `)
      .not('role', 'eq', 'super_admin')

    if (deptFilter) {
      usersQuery = usersQuery.eq('department_id', deptFilter)
    }

    const { data: users, error: usersError } = await usersQuery

    if (usersError) {
      console.error('Users fetch error:', usersError)
      return NextResponse.json({ error: usersError.message }, { status: 500 })
    }

    // Get subtasks for workload
    const { data: subtasks, error: subtasksError } = await supabaseAdmin
      .from('subtasks')
      .select('id, assigned_to, is_completed, due_date, task_id')

    if (subtasksError) {
      console.error('Subtasks fetch error:', subtasksError)
      return NextResponse.json({ error: subtasksError.message }, { status: 500 })
    }

    let tasksQuery = supabaseAdmin
      .from('tasks')
      .select('id, department_id')
      .is('deleted_at', null)

    if (deptFilter) {
      tasksQuery = tasksQuery.eq('department_id', deptFilter)
    }

    const { data: allTasks } = await tasksQuery

    const taskIdSet = new Set(allTasks?.map((t) => t.id) || [])

    const userWorkloadMap = new Map<string, {
      assigned: number
      completed: number
      inProgress: number
      overdue: number
      pending: number
    }>()

    const now = new Date()

    subtasks?.forEach((s) => {
      if (!taskIdSet.has(s.task_id)) return
      if (!s.assigned_to) return

      const current = userWorkloadMap.get(s.assigned_to) || {
        assigned: 0,
        completed: 0,
        inProgress: 0,
        overdue: 0,
        pending: 0,
      }

      current.assigned++
      
      if (s.is_completed) {
        current.completed++
      } else {
        if (s.due_date && new Date(s.due_date) < now) {
          current.overdue++
        } else {
          current.pending++
        }
      }

      userWorkloadMap.set(s.assigned_to, current)
    })

    const teamMembers: TeamMemberWorkload[] = (users || []).map((u) => {
      const dept = u.departments as unknown as { id: string; name: string; code: string } | null
      const workload = userWorkloadMap.get(u.id) || {
        assigned: 0,
        completed: 0,
        inProgress: 0,
        overdue: 0,
        pending: 0,
      }

      const activeTasks = workload.inProgress + workload.pending + workload.overdue
      const workloadScore = Math.min(100, Math.round((activeTasks / 8) * 100))

      let trend: 'up' | 'down' | 'stable' = 'stable'
      if (workload.overdue > 0) trend = 'up'
      else if (workload.completed > workload.assigned / 2) trend = 'down'

      return {
        id: u.id,
        name: `${u.first_name} ${u.last_name}`.trim(),
        firstName: u.first_name || '',
        lastName: u.last_name || '',
        avatarUrl: u.avatar_url,
        departmentId: u.department_id || '',
        departmentName: dept?.name || 'Unassigned',
        departmentCode: dept?.code || '',
        tasksAssigned: workload.assigned,
        tasksCompleted: workload.completed,
        tasksInProgress: workload.inProgress,
        tasksOverdue: workload.overdue,
        tasksPending: workload.pending,
        workloadScore,
        hoursLogged: 0,
        trend,
      }
    })

    teamMembers.sort((a, b) => b.workloadScore - a.workloadScore)

    const { data: departments } = await supabaseAdmin
      .from('departments')
      .select('id, name, code')
      .order('name')

    const response: TeamWorkloadResponse = {
      teamMembers,
      totalMembers: teamMembers.length,
      departments: (departments || []) as { id: string; name: string; code: string }[],
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Workload team API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
