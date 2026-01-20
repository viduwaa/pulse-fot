import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/tasks/[id] - Get single task with full relations
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch task with all relations
    const { data: task, error } = await supabaseAdmin
      .from('tasks')
      .select(`
        *,
        category:task_categories(id, name, color, icon),
        department:departments(id, code, name),
        created_by_user:users!tasks_created_by_fkey(id, first_name, last_name, full_name, avatar_url, role, lecturer_type),
        academic_year:academic_years(id, label),
        subject:subjects(id, code, name),
        assignees:task_assignees(
          id,
          status,
          individual_progress,
          assigned_at,
          acknowledged_at,
          completed_at,
          delegation_type,
          delegation_note,
          can_delegate,
          chain_depth,
          parent_assignment_id,
          assigned_by,
          user:users!task_assignees_user_id_fkey(id, first_name, last_name, full_name, avatar_url, role, lecturer_type, department:departments!users_department_id_fkey(id, code, name)),
          assigned_by_user:users!task_assignees_assigned_by_fkey(id, first_name, last_name, full_name, role)
        ),
        subtasks(
          id,
          title,
          description,
          is_completed,
          completed_at,
          completion_comment,
          due_date,
          order_index,
          completed_by_user:users!subtasks_completed_by_fkey(id, first_name, last_name, full_name),
          assignee:users!subtasks_assigned_to_fkey(id, first_name, last_name, full_name, avatar_url)
        ),
        comments:task_comments(
          id,
          content,
          is_edited,
          created_at,
          updated_at,
          parent_id,
          deleted_at,
          user:users!task_comments_user_id_fkey(id, first_name, last_name, full_name, avatar_url)
        ),
        attachments:task_attachments(
          id,
          created_at,
          file:file_uploads(id, file_name, original_name, file_url, file_size, mime_type),
          added_by_user:users(id, first_name, last_name, full_name)
        ),
        delay_requests:task_delay_requests(
          id,
          original_due_date,
          requested_due_date,
          reason,
          status,
          reviewed_at,
          review_note,
          created_at,
          requested_by_user:users!task_delay_requests_requested_by_fkey(id, first_name, last_name, full_name),
          reviewed_by_user:users!task_delay_requests_reviewed_by_fkey(id, first_name, last_name, full_name)
        )
      `)
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (error) {
      console.error('Task fetch error:', error)
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Task not found' }, { status: 404 })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Fetch activity logs for this task
    const { data: activities } = await supabaseAdmin
      .from('activity_logs')
      .select(`
        id,
        action,
        description,
        metadata,
        created_at,
        user:users(id, first_name, last_name, full_name, avatar_url)
      `)
      .eq('entity_type', 'task')
      .eq('entity_id', id)
      .order('created_at', { ascending: false })
      .limit(50)

    // Filter out soft-deleted comments
    const filteredComments = (task.comments || []).filter((c: { deleted_at?: string | null }) => !c.deleted_at)

    return NextResponse.json({ 
      ...task, 
      comments: filteredComments,
      activities: activities || [] 
    })
  } catch (error) {
    console.error('Task detail API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/tasks/[id] - Update task
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    // Verify task exists and user has permission
    const { data: existingTask } = await supabaseAdmin
      .from('tasks')
      .select('id, department_id, created_by')
      .eq('id', id)
      .single()

    if (!existingTask) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Check if user is assigned to this task (for project leader permission)
    const { data: assignment } = await supabaseAdmin
      .from('task_assignees')
      .select('id')
      .eq('task_id', id)
      .eq('user_id', user.id)
      .single()

    const isAssignedToTask = !!assignment
    const isProjectLeaderAssigned = profile?.role === 'project_leader' && isAssignedToTask

    // Full edit permission (can change due_date, priority, assignees)
    const canEditFully = 
      profile?.role === 'super_admin' ||
      (profile?.role === 'admin' && existingTask.department_id === profile.department_id) ||
      existingTask.created_by === user.id

    // Limited edit permission (can only change description)
    const canEditLimited = isProjectLeaderAssigned

    if (!canEditFully && !canEditLimited) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Build update object with only allowed fields based on permission level
    const fullEditFields = ['title', 'description', 'priority', 'status', 'due_date', 'progress_percentage', 'labels']
    // Project leaders can edit description (assignees are handled separately via assign/unassign endpoints)
    const limitedEditFields = ['description']
    
    const allowedFields = canEditFully ? fullEditFields : limitedEditFields
    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() }
    
    // Check if project leader is trying to edit restricted fields
    if (!canEditFully) {
      const restrictedFields = fullEditFields.filter(f => !limitedEditFields.includes(f))
      const attemptedRestrictedFields = restrictedFields.filter(f => body[f] !== undefined)
      if (attemptedRestrictedFields.length > 0) {
        return NextResponse.json(
          { error: `Project leaders cannot modify: ${attemptedRestrictedFields.join(', ')}` },
          { status: 403 }
        )
      }
    }
    
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    // Track if status changed for activity log
    const statusChanged = body.status !== undefined

    const { data: updatedTask, error } = await supabaseAdmin
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Task update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity if status changed
    if (statusChanged) {
      await supabaseAdmin.from('activity_logs').insert({
        user_id: user.id,
        action: 'status_changed',
        entity_type: 'task',
        entity_id: id,
        description: `changed task status to ${body.status}`,
        metadata: { new_status: body.status },
      })
    }

    return NextResponse.json(updatedTask)
  } catch (error) {
    console.error('Task update API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/tasks/[id] - Soft delete task
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    // Verify task exists and user has permission
    const { data: existingTask } = await supabaseAdmin
      .from('tasks')
      .select('id, department_id, created_by')
      .eq('id', id)
      .single()

    if (!existingTask) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Only super_admin, admin (same dept), or creator can delete
    const canDelete = 
      profile?.role === 'super_admin' ||
      (profile?.role === 'admin' && existingTask.department_id === profile.department_id) ||
      existingTask.created_by === user.id

    if (!canDelete) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Soft delete
    const { error } = await supabaseAdmin
      .from('tasks')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)

    if (error) {
      console.error('Task delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: user.id,
      action: 'task_deleted',
      entity_type: 'task',
      entity_id: id,
      description: 'deleted the task',
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Task delete API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
