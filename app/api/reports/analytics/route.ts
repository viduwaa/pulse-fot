import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

interface AnalyticsResponse {
  overallSummary: {
    totalMainTasks: number
    completedMainTasks: number
    overdueMainTasks: number
    totalSubtasks: number
    completedSubtasks: number
    overdueSubtasks: number
    taskCompletionRate: number
    subtaskCompletionRate: number
    avgSubtasksPerTask: number
  }
  categoryDistribution: {
    categoryId: string
    categoryName: string
    categoryColor: string
    totalTasks: number
    completedTasks: number
    overdueTasks: number
    completionRate: number
    totalSubtasks: number
    completedSubtasks: number
  }[]
  priorityDistribution: {
    priority: string
    totalCount: number
    completedCount: number
    pendingCount: number
    overdueCount: number
    completionRate: number
  }[]
  userSubtaskStats: {
    userId: string
    fullName: string
    avatarUrl: string | null
    role: string
    departmentCode: string
    totalAssignedSubtasks: number
    completedSubtasks: number
    pendingSubtasks: number
    overdueSubtasks: number
    completionRate: number
  }[]
  subtaskDueSummary: {
    dueCategory: string
    count: number
    description: string
  }[]
  departmentPerformance: {
    departmentId: string
    departmentCode: string
    departmentName: string
    totalTasks: number
    completedTasks: number
    overdueTasks: number
    taskCompletionRate: number
    totalSubtasks: number
    completedSubtasks: number
    subtaskCompletionRate: number
    teamMemberCount: number
  }[]
}

// GET /api/reports/analytics - Get comprehensive analytics using database views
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
    let departmentId = searchParams.get('department_id')

    // Role-based filtering
    // Admin and staff_admin can only see their own department
    // Project leader sees only tasks they are assigned to
    let projectLeaderTaskIds: string[] | null = null
    
    if (profile.role === 'project_leader') {
      // Get tasks where the project leader is assigned
      const { data: assignedTasks } = await supabaseAdmin
        .from('task_assignees')
        .select('task_id')
        .eq('user_id', user.id)
      
      projectLeaderTaskIds = assignedTasks?.map(t => t.task_id) || []
      departmentId = null // Don't filter by department for project leaders
    } else if (['admin', 'staff_admin'].includes(profile.role)) {
      departmentId = profile.department_id
    }

    // Build department filter condition
    const hasDeptFilter = Boolean(departmentId)
    const hasTaskFilter = projectLeaderTaskIds !== null

    // Fetch from views (using admin client to bypass RLS for aggregated views)
    // Note: These views should be created in Supabase first

    // 1. Overall Summary - apply department or task filter
    let tasksQuery = supabaseAdmin.from('tasks').select('id, status, due_date')
    if (hasTaskFilter) {
      // Filter by project leader's assigned tasks
      if (projectLeaderTaskIds!.length > 0) {
        tasksQuery = tasksQuery.in('id', projectLeaderTaskIds!)
      } else {
        // No assigned tasks, return empty data
        tasksQuery = tasksQuery.eq('id', '00000000-0000-0000-0000-000000000000')
      }
    } else if (hasDeptFilter) {
      tasksQuery = tasksQuery.eq('department_id', departmentId!)
    }
    const { data: tasksData } = await tasksQuery
    
    // Get task IDs for subtask filtering (use projectLeaderTaskIds if available, otherwise from query)
    const taskIds = hasTaskFilter ? (projectLeaderTaskIds || []) : (tasksData?.map(t => t.id) || [])
    
    // Fetch subtasks only for filtered tasks
    const { data: subtasksData } = taskIds.length > 0
      ? await supabaseAdmin.from('subtasks').select('id, is_completed, due_date').in('task_id', taskIds)
      : { data: [] }

    const now = new Date()
    const totalMainTasks = tasksData?.length || 0
    const completedMainTasks = tasksData?.filter(t => t.status === 'completed').length || 0
    const overdueMainTasks = tasksData?.filter(t => t.status !== 'completed' && new Date(t.due_date) < now).length || 0
    const totalSubtasks = subtasksData?.length || 0
    const completedSubtasks = subtasksData?.filter(s => s.is_completed).length || 0
    const overdueSubtasks = subtasksData?.filter(s => !s.is_completed && s.due_date && new Date(s.due_date) < now).length || 0

    const overallSummary = {
      totalMainTasks,
      completedMainTasks,
      overdueMainTasks,
      totalSubtasks,
      completedSubtasks,
      overdueSubtasks,
      taskCompletionRate: totalMainTasks > 0 ? Math.round((completedMainTasks / totalMainTasks) * 100 * 10) / 10 : 0,
      subtaskCompletionRate: totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100 * 10) / 10 : 0,
      avgSubtasksPerTask: totalMainTasks > 0 ? Math.round((totalSubtasks / totalMainTasks) * 10) / 10 : 0,
    }

    // 2. Category Distribution - use task_categories table
    const { data: categoriesRaw } = await (supabaseAdmin as unknown as { from: (table: string) => { select: (cols: string) => Promise<{ data: { id: string; name: string; color: string | null }[] | null }> } }).from('task_categories').select('id, name, color')
    const categories = categoriesRaw || []

    const categoryDistribution = await Promise.all(
      categories.map(async (cat: { id: string; name: string; color: string | null }) => {
        let catTasksQuery = supabaseAdmin.from('tasks').select('id, status, due_date').eq('category_id', cat.id)
        if (hasTaskFilter) {
          if (projectLeaderTaskIds!.length > 0) {
            catTasksQuery = catTasksQuery.in('id', projectLeaderTaskIds!)
          } else {
            catTasksQuery = catTasksQuery.eq('id', '00000000-0000-0000-0000-000000000000')
          }
        } else if (hasDeptFilter) {
          catTasksQuery = catTasksQuery.eq('department_id', departmentId!)
        }
        const { data: catTasks } = await catTasksQuery

        const catTaskIds = (catTasks || []).map(t => t.id)
        const { data: catSubtasks } = catTaskIds.length > 0 
          ? await supabaseAdmin
              .from('subtasks')
              .select('id, is_completed, task_id')
              .in('task_id', catTaskIds)
          : { data: [] }

        const total = catTasks?.length || 0
        const completed = catTasks?.filter(t => t.status === 'completed').length || 0
        const overdue = catTasks?.filter(t => t.status !== 'completed' && new Date(t.due_date) < now).length || 0

        return {
          categoryId: cat.id,
          categoryName: cat.name,
          categoryColor: cat.color || '#6b7280',
          totalTasks: total,
          completedTasks: completed,
          overdueTasks: overdue,
          completionRate: total > 0 ? Math.round((completed / total) * 100 * 10) / 10 : 0,
          totalSubtasks: catSubtasks?.length || 0,
          completedSubtasks: catSubtasks?.filter(s => s.is_completed).length || 0,
        }
      })
    )

    // 3. Priority Distribution
    const priorities = ['urgent', 'high', 'medium', 'low']
    const priorityDistribution = priorities.map(priority => {
      const priorityTasks = tasksData?.filter(t => (t as unknown as { priority: string }).priority === priority) || []
      // Since we don't have priority in the select, we need to fetch it separately
      return {
        priority,
        totalCount: 0,
        completedCount: 0,
        pendingCount: 0,
        overdueCount: 0,
        completionRate: 0,
      }
    })

    // Fetch priority data properly with department or task filter
    let priorityQuery = supabaseAdmin.from('tasks').select('priority, status, due_date')
    if (hasTaskFilter) {
      if (projectLeaderTaskIds!.length > 0) {
        priorityQuery = priorityQuery.in('id', projectLeaderTaskIds!)
      } else {
        priorityQuery = priorityQuery.eq('id', '00000000-0000-0000-0000-000000000000')
      }
    } else if (hasDeptFilter) {
      priorityQuery = priorityQuery.eq('department_id', departmentId!)
    }
    const { data: priorityData } = await priorityQuery

    const priorityStats = priorities.map(priority => {
      const tasks = priorityData?.filter(t => t.priority === priority) || []
      const total = tasks.length
      const completed = tasks.filter(t => t.status === 'completed').length
      const pending = tasks.filter(t => t.status !== 'completed').length
      const overdue = tasks.filter(t => t.status !== 'completed' && new Date(t.due_date) < now).length

      return {
        priority,
        totalCount: total,
        completedCount: completed,
        pendingCount: pending,
        overdueCount: overdue,
        completionRate: total > 0 ? Math.round((completed / total) * 100 * 10) / 10 : 0,
      }
    })

    // 4. User Subtask Stats - filter by department or by users with subtasks in project leader's tasks
    let userStatsUserIds: string[] | null = null
    
    if (hasTaskFilter) {
      // For project leaders, get users who have subtasks in their assigned tasks
      const { data: subtaskUsers } = taskIds.length > 0
        ? await supabaseAdmin
            .from('subtasks')
            .select('assigned_to')
            .in('task_id', taskIds)
            .not('assigned_to', 'is', null)
        : { data: [] }
      
      userStatsUserIds = [...new Set((subtaskUsers || []).map(s => s.assigned_to))] as string[]
    }
    
    let usersQuery = supabaseAdmin.from('users').select(`
        id,
        first_name,
        last_name,
        avatar_url,
        role,
        department:departments(code)
      `).limit(20)
    
    if (hasTaskFilter && userStatsUserIds !== null) {
      if (userStatsUserIds.length > 0) {
        usersQuery = usersQuery.in('id', userStatsUserIds)
      } else {
        // No users with subtasks, return empty
        usersQuery = usersQuery.eq('id', '00000000-0000-0000-0000-000000000000')
      }
    } else if (hasDeptFilter) {
      usersQuery = usersQuery.eq('department_id', departmentId!)
    }
    const { data: users } = await usersQuery

    const userSubtaskStats = await Promise.all(
      (users || []).map(async (u) => {
        // For project leaders, only count subtasks within their assigned tasks
        let subtasksQuery = supabaseAdmin
          .from('subtasks')
          .select('id, is_completed, due_date')
          .eq('assigned_to', u.id)
        
        if (hasTaskFilter && taskIds.length > 0) {
          subtasksQuery = subtasksQuery.in('task_id', taskIds)
        }
        
        const { data: userSubtasks } = await subtasksQuery

        const total = userSubtasks?.length || 0
        const completed = userSubtasks?.filter(s => s.is_completed).length || 0
        const pending = userSubtasks?.filter(s => !s.is_completed).length || 0
        const overdue = userSubtasks?.filter(s => !s.is_completed && s.due_date && new Date(s.due_date) < now).length || 0

        return {
          userId: u.id,
          fullName: `${u.first_name} ${u.last_name}`,
          avatarUrl: u.avatar_url,
          role: u.role,
          departmentCode: (u.department as { code: string } | null)?.code || 'N/A',
          totalAssignedSubtasks: total,
          completedSubtasks: completed,
          pendingSubtasks: pending,
          overdueSubtasks: overdue,
          completionRate: total > 0 ? Math.round((completed / total) * 100 * 10) / 10 : 0,
        }
      })
    )

    // Sort by completed subtasks descending
    userSubtaskStats.sort((a, b) => b.completedSubtasks - a.completedSubtasks)

    // 5. Subtask Due Summary
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
    const monthFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)

    const pendingSubtasks = subtasksData?.filter(s => !s.is_completed) || []
    
    const subtaskDueSummary = [
      {
        dueCategory: 'overdue',
        count: pendingSubtasks.filter(s => s.due_date && new Date(s.due_date) < today).length,
        description: 'Overdue subtasks',
      },
      {
        dueCategory: 'due_today',
        count: pendingSubtasks.filter(s => {
          if (!s.due_date) return false
          const d = new Date(s.due_date)
          d.setHours(0, 0, 0, 0)
          return d.getTime() === today.getTime()
        }).length,
        description: 'Due today',
      },
      {
        dueCategory: 'due_this_week',
        count: pendingSubtasks.filter(s => {
          if (!s.due_date) return false
          const d = new Date(s.due_date)
          return d > today && d <= weekFromNow
        }).length,
        description: 'Due this week',
      },
      {
        dueCategory: 'due_this_month',
        count: pendingSubtasks.filter(s => {
          if (!s.due_date) return false
          const d = new Date(s.due_date)
          return d > weekFromNow && d <= monthFromNow
        }).length,
        description: 'Due this month',
      },
    ]

    // 6. Department Performance - skip for project leaders as they don't need cross-department stats
    let departmentPerformance: {
      departmentId: string
      departmentCode: string
      departmentName: string
      totalTasks: number
      completedTasks: number
      overdueTasks: number
      taskCompletionRate: number
      totalSubtasks: number
      completedSubtasks: number
      subtaskCompletionRate: number
      teamMemberCount: number
    }[] = []
    
    if (!hasTaskFilter) {
      const { data: departments } = await supabaseAdmin
        .from('departments')
        .select('id, code, name')

      departmentPerformance = await Promise.all(
        (departments || []).map(async (dept) => {
          const { data: deptTasks } = await supabaseAdmin
            .from('tasks')
            .select('id, status, due_date')
            .eq('department_id', dept.id)

          const { data: deptSubtasks } = await supabaseAdmin
            .from('subtasks')
            .select('id, is_completed')
            .in('task_id', (deptTasks || []).map(t => t.id))

          const { count: teamCount } = await supabaseAdmin
            .from('users')
            .select('id', { count: 'exact', head: true })
            .eq('department_id', dept.id)

          const totalTasks = deptTasks?.length || 0
          const completedTasks = deptTasks?.filter(t => t.status === 'completed').length || 0
          const overdueTasks = deptTasks?.filter(t => t.status !== 'completed' && new Date(t.due_date) < now).length || 0
          const totalSubs = deptSubtasks?.length || 0
          const completedSubs = deptSubtasks?.filter(s => s.is_completed).length || 0

          return {
            departmentId: dept.id,
            departmentCode: dept.code,
            departmentName: dept.name,
            totalTasks,
            completedTasks,
            overdueTasks,
            taskCompletionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100 * 10) / 10 : 0,
            totalSubtasks: totalSubs,
            completedSubtasks: completedSubs,
            subtaskCompletionRate: totalSubs > 0 ? Math.round((completedSubs / totalSubs) * 100 * 10) / 10 : 0,
            teamMemberCount: teamCount || 0,
          }
        })
      )
    }

    const response: AnalyticsResponse = {
      overallSummary,
      categoryDistribution: categoryDistribution.filter(c => c.totalTasks > 0),
      priorityDistribution: priorityStats,
      userSubtaskStats: userSubtaskStats.slice(0, 10), // Top 10 users
      subtaskDueSummary,
      departmentPerformance,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Analytics fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
