import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// POST /api/tasks/[id]/assignments - Add assignee
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: taskId } = await params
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

    const body = await request.json()
    const { user_id, delegation_type = 'direct', can_delegate = false } = body

    if (!user_id) {
      return NextResponse.json({ error: 'user_id is required' }, { status: 400 })
    }

    // Verify task exists and user has permission
    const { data: task } = await supabaseAdmin
      .from('tasks')
      .select('id, department_id, created_by')
      .eq('id', taskId)
      .single()

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Check if user is a project leader assigned to this task
    let isProjectLeaderAssigned = false
    if (profile?.role === 'project_leader') {
      const { data: assignment } = await supabaseAdmin
        .from('task_assignees')
        .select('id')
        .eq('task_id', taskId)
        .eq('user_id', user.id)
        .single()
      isProjectLeaderAssigned = !!assignment
    }

    const canManageAssignees = 
      profile?.role === 'super_admin' ||
      (profile?.role === 'admin' && task.department_id === profile.department_id) ||
      task.created_by === user.id ||
      isProjectLeaderAssigned  // Project leaders can manage assignees on delegated tasks

    if (!canManageAssignees) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Check if already assigned
    const { data: existing } = await supabaseAdmin
      .from('task_assignees')
      .select('id')
      .eq('task_id', taskId)
      .eq('user_id', user_id)
      .single()

    if (existing) {
      return NextResponse.json({ error: 'User is already assigned to this task' }, { status: 400 })
    }

    const { data: assignee, error } = await supabaseAdmin
      .from('task_assignees')
      .insert({
        task_id: taskId,
        user_id,
        assigned_by: user.id,
        status: 'pending',
        delegation_type,
        can_delegate,
      })
      .select(`
        id,
        status,
        individual_progress,
        assigned_at,
        user:users!task_assignees_user_id_fkey(id, first_name, last_name, full_name, avatar_url, role)
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: user.id,
      action: 'task_updated',
      entity_type: 'task',
      entity_id: taskId,
      description: `assigned task to user`,
      metadata: { assigned_user_id: user_id },
    })

    return NextResponse.json(assignee)
  } catch (error) {
    console.error('Assignment API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/tasks/[id]/assignments - Remove assignee (unassign)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: taskId } = await params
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

    const userId = request.nextUrl.searchParams.get('user_id')
    if (!userId) {
      return NextResponse.json({ error: 'user_id query param is required' }, { status: 400 })
    }

    // Verify task exists and user has permission
    const { data: task } = await supabaseAdmin
      .from('tasks')
      .select('id, department_id, created_by')
      .eq('id', taskId)
      .single()

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Check if user is a project leader assigned to this task
    let isProjectLeaderAssigned = false
    if (profile?.role === 'project_leader') {
      const { data: assignment } = await supabaseAdmin
        .from('task_assignees')
        .select('id')
        .eq('task_id', taskId)
        .eq('user_id', user.id)
        .single()
      isProjectLeaderAssigned = !!assignment
    }

    const canManageAssignees = 
      profile?.role === 'super_admin' ||
      (profile?.role === 'admin' && task.department_id === profile.department_id) ||
      task.created_by === user.id ||
      isProjectLeaderAssigned  // Project leaders can manage assignees on delegated tasks

    if (!canManageAssignees) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { error } = await supabaseAdmin
      .from('task_assignees')
      .delete()
      .eq('task_id', taskId)
      .eq('user_id', userId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: user.id,
      action: 'task_updated',
      entity_type: 'task',
      entity_id: taskId,
      description: `removed assignee from task`,
      metadata: { removed_user_id: userId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unassign API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
