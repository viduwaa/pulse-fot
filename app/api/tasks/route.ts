import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import type { Database } from '@/lib/types/database'

// GET /api/tasks - List tasks (with role-based filtering)
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile to check role
    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Use supabaseAdmin to bypass problematic RLS policies during read
    // This avoids "infinite recursion detected in policy" errors
    // We handle security manually below based on the user's role and department
    let query = supabaseAdmin
      .from('tasks')
      .select(`
        *,
        category:task_categories(id, name, color, icon),
        department:departments(id, code, name),
        created_by_user:users!tasks_created_by_fkey(id, first_name, last_name, avatar_url),
        assignees:task_assignees(
          id,
          status,
          individual_progress,
          user:users!task_assignees_user_id_fkey(id, first_name, last_name, avatar_url, role)
        ),
        subtasks(
          id,
          title,
          is_completed,
          completed_at,
          assignee:users!subtasks_assigned_to_fkey(id, first_name, last_name, avatar_url)
        )
      `)

      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // Role-based filtering
    const allDepartments = request.nextUrl.searchParams.get('all_departments') === 'true'
    
    if (profile.role === 'admin' || profile.role === 'staff_admin') {
      // Admin/Staff Admin: filter to their department UNLESS all_departments flag is set (for dashboard charts)
      if (!allDepartments) {
        query = query.eq('department_id', profile.department_id)
      }
    } else if (profile.role === 'super_admin') {
      // Super admin can see all tasks by default
    } else if (profile.role === 'project_leader') {
      // Project leaders see tasks they created OR are assigned to
      const { data: assignedTasks } = await supabaseAdmin
        .from('task_assignees')
        .select('task_id')
        .eq('user_id', user.id)
      
      const taskIds = assignedTasks?.map(t => t.task_id) || []
      
      // Filter: created by them OR assigned to them
      let orClauses = [`created_by.eq.${user.id}`]
      if (taskIds.length > 0) orClauses.push(`id.in.(${taskIds.join(',')})`)
      
      query = query.or(orClauses.join(','))
    } else if (profile.role === 'team_member') {
      // Only tasks they are assigned to
      const { data: assignedTasks } = await supabaseAdmin
        .from('task_assignees')
        .select('task_id')
        .eq('user_id', user.id)
      
      const taskIds = assignedTasks?.map(t => t.task_id) || []
      
      // Filter: assigned to them
      const idsForFilter = taskIds.length > 0 ? taskIds.join(',') : '00000000-0000-0000-0000-000000000000'
      query = query.filter('id', 'in', `(${idsForFilter})`)
    }

    // Apply filters from query params
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') as Database['public']['Enums']['task_status'] | null
    const priority = searchParams.get('priority') as Database['public']['Enums']['task_priority'] | null
    const departmentIdSource = searchParams.get('department_id')

    if (status) query = query.eq('status', status)
    if (priority) query = query.eq('priority', priority)
    
    // Apply department filter for admin roles if provided
    if (departmentIdSource && (profile.role === 'super_admin' || profile.role === 'admin' || profile.role === 'staff_admin')) {
      query = query.eq('department_id', departmentIdSource)
    }

    const { data: tasks, error } = await query

    if (error) {
      console.error('Tasks fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(tasks)
  } catch (error) {
    console.error('Tasks API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/tasks - Create a new task with subtasks and assignees
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile to check role
    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    // Only certain roles can create tasks
    const canCreate = ['super_admin', 'admin', 'staff_admin', 'project_leader'].includes(profile?.role || '')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden: You do not have permission to create tasks' }, { status: 403 })
    }

    const body = await request.json()
    
    // Validate required fields
    if (!body.title || !body.due_date || !body.department_id || !body.category_id) {
      return NextResponse.json(
        { error: 'Missing required fields: title, due_date, department_id, category_id' },
        { status: 400 }
      )
    }

    // Permission check: Admin/Staff Admin can only create tasks in their department
    if ((profile?.role === 'admin' || profile?.role === 'staff_admin') && 
        body.department_id !== profile?.department_id) {
      return NextResponse.json(
        { error: 'Forbidden: You can only create tasks for your department' },
        { status: 403 }
      )
    }

    // Use supabaseAdmin to bypass problematic RLS policies during creation
    // This avoids "infinite recursion detected in policy" errors
    // We've already performed manual permission checks above.

    // Create task
    const { data: task, error: taskError } = await supabaseAdmin
      .from('tasks')
      .insert({
        title: body.title,
        description: body.description,
        priority: body.priority || 'medium',
        status: body.status || 'pending',
        category_id: body.category_id || null,
        department_id: body.department_id || null,
        due_date: body.due_date,
        start_date: body.start_date || new Date().toISOString(),
        original_due_date: body.due_date,
        // Academic context
        academic_year_id: body.academic_year_id || null,
        semester_number: body.semester_id ? parseInt(body.semester_id) : null,
        subject_id: body.subject_id || null,
        // Metadata
        estimated_hours: body.estimated_hours || null,
        labels: body.labels || [],
        created_by: user.id,
      })
      .select()
      .single()

    if (taskError) {
      console.error('Task create error:', taskError)
      return NextResponse.json({ error: taskError.message }, { status: 500 })
    }

    // Create subtasks if provided
    if (body.subtasks && Array.isArray(body.subtasks) && body.subtasks.length > 0) {
      const subtasksToInsert = body.subtasks.map((subtask: { title: string; assignee_id?: string; due_date?: string }, index: number) => ({
        task_id: task.id,
        title: subtask.title,
        assigned_to: subtask.assignee_id || null,
        due_date: subtask.due_date || null,
        order_index: index,
      }))

      const { error: subtaskError } = await supabaseAdmin
        .from('subtasks')
        .insert(subtasksToInsert)

      if (subtaskError) {
        console.error('Subtask create error:', subtaskError)
      }
    }


    // Create assignees if provided
    if (body.assignees && Array.isArray(body.assignees) && body.assignees.length > 0) {
      const assigneesToInsert = body.assignees.map((assigneeId: string) => ({
        task_id: task.id,
        user_id: assigneeId,
        assigned_by: user.id,
        status: 'pending',
      }))

      const { error: assigneeError } = await supabaseAdmin
        .from('task_assignees')
        .insert(assigneesToInsert)

      if (assigneeError) {
        console.error('Assignee create error:', assigneeError)
      }
    }

    // Log activity for task creation
    await supabaseAdmin.from('activity_logs').insert({
      user_id: user.id,
      action: 'task_created',
      entity_type: 'task',
      entity_id: task.id,
      description: `created task "${body.title}"`,
      metadata: {
        task_title: body.title,
        department_id: body.department_id,
        category_id: body.category_id,
        delegated_to: body.delegated_to || null,
      },
    })

    // If task was delegated to a project leader for subtask management, log that too
    if (body.delegated_to) {
      const { data: delegatedUser } = await supabaseAdmin
        .from('users')
        .select('full_name')
        .eq('id', body.delegated_to)
        .single()
      
      await supabaseAdmin.from('activity_logs').insert({
        user_id: user.id,
        action: 'task_assigned',
        entity_type: 'task',
        entity_id: task.id,
        description: `delegated subtask management to ${delegatedUser?.full_name || 'a project leader'}`,
        metadata: {
          delegated_to: body.delegated_to,
          delegated_to_name: delegatedUser?.full_name || null,
          action_detail: 'task_delegated',
        },
      })
    }

    // Fetch the complete task with relations using supabaseAdmin
    const { data: completeTask } = await supabaseAdmin
      .from('tasks')
      .select(`
        *,
        category:task_categories(id, name, color, icon),
        department:departments(id, code, name),
        assignees:task_assignees(
          id,
          user:users(id, first_name, last_name, avatar_url)
        ),
        subtasks(
          id,
          title,
          is_completed,
          assignee:users(id, first_name, last_name)
        )
      `)
      .eq('id', task.id)
      .single()

    return NextResponse.json(completeTask || task, { status: 201 })
  } catch (error) {
    console.error('Task create API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
