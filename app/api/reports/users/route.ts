import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

interface UserReportUser {
  id: string
  name: string
  email: string
  avatar: string | null
  department: string
  departmentId: string
  role: string
}

interface UserReportStats {
  totalTasks: number
  completed: number
  pending: number
  inProgress: number
  overdue: number
  delayed: number
  onTimeRate: number
}

interface UserReportTask {
  id: string
  title: string
  status: string
  priority: string
  category: string | null
  dueDate: string | null
  completedAt: string | null
  onTimeStatus: 'on_time' | 'delayed' | 'pending' | 'overdue'
}

interface UserSearchResult {
  id: string
  name: string
  email: string
  avatar: string | null
  department: string
  role: string
}

// GET /api/reports/users - Search users or get user report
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

    // Get current user's profile
    const { data: profile } = await supabase
      .from('users')
      .select('id, role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Team members cannot access user reports
    if (profile.role === 'team_member') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search')
    const userId = searchParams.get('userId')

    // If search param is provided, return matching users
    if (search) {
      return await handleUserSearch(search, profile)
    }

    // If userId param is provided, return user report
    if (userId) {
      return await handleUserReport(userId, profile)
    }

    return NextResponse.json({ error: 'Missing search or userId parameter' }, { status: 400 })
  } catch (error) {
    console.error('User report error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Handle user search with role-based filtering
async function handleUserSearch(
  search: string,
  profile: { id: string; role: string; department_id: string }
): Promise<NextResponse> {
  let query = supabaseAdmin
    .from('users')
    .select(`
      id,
      first_name,
      last_name,
      email,
      avatar_url,
      role,
      department_id,
      departments!users_department_id_fkey(id, name)
    `)
    .eq('is_active', true)
    .or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`)
    .order('first_name', { ascending: true })
    .limit(20)

  // Role-based filtering
  if (profile.role === 'admin') {
    // Admin can only see users in their department
    query = query.eq('department_id', profile.department_id)
  } else if (profile.role === 'project_leader') {
    // Project leader can only see users they've assigned subtasks to
    // Get users from subtask assignments for tasks the project leader is assigned to
    const { data: assignedSubtasks } = await supabaseAdmin
      .from('subtasks')
      .select(`
        assigned_to,
        task:tasks!subtasks_task_id_fkey!inner(
          id,
          task_assignees!inner(user_id)
        )
      `)
      .eq('task.task_assignees.user_id', profile.id)
      .not('assigned_to', 'is', null)

    if (assignedSubtasks && assignedSubtasks.length > 0) {
      const memberIds = [...new Set(assignedSubtasks.map((s) => s.assigned_to).filter((id): id is string => id !== null))]
      // Include the project leader themselves
      memberIds.push(profile.id)
      query = query.in('id', memberIds)
    } else {
      // No subtask assignments, only show themselves
      query = query.eq('id', profile.id)
    }
  }
  // super_admin sees all users (no additional filter)

  const { data: users, error } = await query

  if (error) {
    console.error('User search error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const searchResults: UserSearchResult[] = (users || []).map(u => ({
    id: u.id,
    name: `${u.first_name} ${u.last_name}`.trim(),
    email: u.email,
    avatar: u.avatar_url,
    department: (u.departments as { id: string; name: string } | null)?.name || 'Unknown',
    role: u.role,
  }))

  return NextResponse.json({ users: searchResults })
}

// Handle user report with task statistics
async function handleUserReport(
  userId: string,
  profile: { id: string; role: string; department_id: string }
): Promise<NextResponse> {
  // First verify the requester has access to view this user
  const { data: targetUser, error: userError } = await supabaseAdmin
    .from('users')
    .select(`
      id,
      first_name,
      last_name,
      email,
      avatar_url,
      role,
      department_id,
      departments!users_department_id_fkey(id, name)
    `)
    .eq('id', userId)
    .single()

  if (userError || !targetUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Check access permissions
  if (profile.role === 'admin') {
    if (targetUser.department_id !== profile.department_id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }
  } else if (profile.role === 'project_leader') {
    // Check if target user has been assigned subtasks by this project leader
    // Or if the target user IS the project leader
    if (userId !== profile.id) {
      const { data: subtaskAssignment } = await supabaseAdmin
        .from('subtasks')
        .select(`
          id,
          task:tasks!subtasks_task_id_fkey!inner(
            id,
            task_assignees!inner(user_id)
          )
        `)
        .eq('assigned_to', userId)
        .eq('task.task_assignees.user_id', profile.id)
        .limit(1)

      if (!subtaskAssignment || subtaskAssignment.length === 0) {
        return NextResponse.json({ error: 'Access denied' }, { status: 403 })
      }
    }
  }
  // super_admin has full access

  // Fetch user's assigned tasks
  const { data: taskAssignments, error: tasksError } = await supabaseAdmin
    .from('task_assignees')
    .select(`
      id,
      status,
      completed_at,
      tasks!inner(
        id,
        title,
        status,
        priority,
        due_date,
        completed_at,
        deleted_at,
        task_categories(id, name)
      )
    `)
    .eq('user_id', userId)
    .is('tasks.deleted_at', null)

  if (tasksError) {
    console.error('Tasks fetch error:', tasksError)
    return NextResponse.json({ error: tasksError.message }, { status: 500 })
  }

  const now = new Date()
  const tasks: UserReportTask[] = []
  let completed = 0
  let pending = 0
  let inProgress = 0
  let overdue = 0
  let delayed = 0
  let onTimeCompleted = 0

  for (const assignment of taskAssignments || []) {
    const task = assignment.tasks as {
      id: string
      title: string
      status: string
      priority: string
      due_date: string | null
      completed_at: string | null
      task_categories: { id: string; name: string } | null
    }

    const dueDate = task.due_date ? new Date(task.due_date) : null
    const completedAt = task.completed_at ? new Date(task.completed_at) : null

    // Determine on-time status
    let onTimeStatus: 'on_time' | 'delayed' | 'pending' | 'overdue' = 'pending'
    
    if (task.status === 'completed') {
      completed++
      if (completedAt && dueDate) {
        if (completedAt <= dueDate) {
          onTimeStatus = 'on_time'
          onTimeCompleted++
        } else {
          onTimeStatus = 'delayed'
          delayed++
        }
      } else {
        onTimeStatus = 'on_time'
        onTimeCompleted++
      }
    } else if (task.status === 'in_progress') {
      inProgress++
      if (dueDate && now > dueDate) {
        onTimeStatus = 'overdue'
        overdue++
      }
    } else if (task.status === 'pending') {
      pending++
      if (dueDate && now > dueDate) {
        onTimeStatus = 'overdue'
        overdue++
      }
    } else if (task.status === 'overdue') {
      overdue++
      onTimeStatus = 'overdue'
    }

    tasks.push({
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      category: task.task_categories?.name || null,
      dueDate: task.due_date,
      completedAt: task.completed_at,
      onTimeStatus,
    })
  }

  const totalTasks = tasks.length
  const onTimeRate = completed > 0 ? Math.round((onTimeCompleted / completed) * 100) : 0

  const userReport: UserReportUser = {
    id: targetUser.id,
    name: `${targetUser.first_name} ${targetUser.last_name}`.trim(),
    email: targetUser.email,
    avatar: targetUser.avatar_url,
    department: (targetUser.departments as { id: string; name: string } | null)?.name || 'Unknown',
    departmentId: targetUser.department_id,
    role: targetUser.role,
  }

  const stats: UserReportStats = {
    totalTasks,
    completed,
    pending,
    inProgress,
    overdue,
    delayed,
    onTimeRate,
  }

  // Sort tasks by due date (most recent first), nulls last
  tasks.sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0
    if (!a.dueDate) return 1
    if (!b.dueDate) return -1
    return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
  })

  return NextResponse.json({
    user: userReport,
    stats,
    tasks,
  })
}
