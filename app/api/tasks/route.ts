import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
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

    // Build query based on role
    let query = supabase
      .from('tasks')
      .select(`
        *,
        category:task_categories(id, name, color),
        department:departments(id, code, name),
        assignees:task_assignees(
          user:users(id, first_name, last_name, avatar_url)
        )
      `)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // Role-based filtering
    if (profile.role === 'admin' || profile.role === 'staff_admin') {
      // Department-level access
      query = query.eq('department_id', profile.department_id)
    } else if (profile.role === 'project_leader' || profile.role === 'team_member') {
      // Only assigned tasks
      query = query.contains('task_assignees.user_id', [user.id])
    }
    // super_admin sees all

    // Apply filters from query params
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') as Database['public']['Enums']['task_status'] | null
    const priority = searchParams.get('priority') as Database['public']['Enums']['task_priority'] | null
    const departmentId = searchParams.get('department_id')

    if (status) query = query.eq('status', status)
    if (priority) query = query.eq('priority', priority)
    if (departmentId && profile.role === 'super_admin') {
      query = query.eq('department_id', departmentId)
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

// POST /api/tasks - Create a new task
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
    const canCreate = ['super_admin', 'admin', 'project_leader'].includes(profile?.role || '')
    if (!canCreate) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    // Validate required fields
    if (!body.title || !body.due_date || !body.department_id) {
      return NextResponse.json(
        { error: 'Missing required fields: title, due_date, department_id' },
        { status: 400 }
      )
    }

    // Create task
    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        title: body.title,
        description: body.description,
        priority: body.priority || 'medium',
        status: body.status || 'pending',
        category_id: body.category_id,
        department_id: body.department_id,
        due_date: body.due_date,
        start_date: body.start_date,
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('Task create error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // TODO: Handle assignees and send notifications

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error('Task create API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
