import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// POST /api/tasks/[id]/subtasks - Create subtask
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

    // Verify task exists
    const { data: task } = await supabaseAdmin
      .from('tasks')
      .select('id, department_id')
      .eq('id', taskId)
      .is('deleted_at', null)
      .single()

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    const body = await request.json()

    if (!body.title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Get max order_index for this task
    const { data: existingSubtasks } = await supabaseAdmin
      .from('subtasks')
      .select('order_index')
      .eq('task_id', taskId)
      .order('order_index', { ascending: false })
      .limit(1)

    const nextOrderIndex = existingSubtasks?.[0]?.order_index != null 
      ? existingSubtasks[0].order_index + 1 
      : 0

    const { data: subtask, error } = await supabaseAdmin
      .from('subtasks')
      .insert({
        task_id: taskId,
        title: body.title,
        description: body.description || null,
        assigned_to: body.assigned_to || null,
        due_date: body.due_date || null,
        order_index: nextOrderIndex,
      })
      .select(`
        id,
        title,
        description,
        is_completed,
        completed_at,
        completion_comment,
        due_date,
        order_index,
        assignee:users!subtasks_assigned_to_fkey(id, first_name, last_name, full_name, avatar_url)
      `)
      .single()

    if (error) {
      console.error('Subtask create error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: user.id,
      action: 'task_updated',
      entity_type: 'task',
      entity_id: taskId,
      description: `added subtask "${body.title}"`,
      metadata: { subtask_id: subtask.id },
    })

    return NextResponse.json(subtask, { status: 201 })
  } catch (error) {
    console.error('Subtask create API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/tasks/[id]/subtasks - Update subtask (by subtask_id in body)
export async function PATCH(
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

    const body = await request.json()
    const subtaskId = body.subtask_id

    if (!subtaskId) {
      return NextResponse.json({ error: 'subtask_id is required' }, { status: 400 })
    }

    // Verify subtask exists and belongs to this task
    const { data: existingSubtask } = await supabaseAdmin
      .from('subtasks')
      .select('id, task_id, is_completed')
      .eq('id', subtaskId)
      .eq('task_id', taskId)
      .single()

    if (!existingSubtask) {
      return NextResponse.json({ error: 'Subtask not found' }, { status: 404 })
    }

    // Build update object
    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() }
    
    if (body.title !== undefined) updateData.title = body.title
    if (body.description !== undefined) updateData.description = body.description
    if (body.assigned_to !== undefined) updateData.assigned_to = body.assigned_to
    if (body.due_date !== undefined) updateData.due_date = body.due_date

    // Handle completion
    if (body.is_completed !== undefined) {
      updateData.is_completed = body.is_completed
      if (body.is_completed) {
        updateData.completed_at = new Date().toISOString()
        updateData.completed_by = user.id
        updateData.completion_comment = body.completion_comment || null
      } else {
        updateData.completed_at = null
        updateData.completed_by = null
        updateData.completion_comment = null
      }
    }

    const { data: updatedSubtask, error } = await supabaseAdmin
      .from('subtasks')
      .update(updateData)
      .eq('id', subtaskId)
      .select(`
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
      `)
      .single()

    if (error) {
      console.error('Subtask update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity for completion
    if (body.is_completed !== undefined && body.is_completed !== existingSubtask.is_completed) {
      await supabaseAdmin.from('activity_logs').insert({
        user_id: user.id,
        action: body.is_completed ? 'task_completed' : 'task_updated',
        entity_type: 'task',
        entity_id: taskId,
        description: body.is_completed 
          ? `completed subtask "${updatedSubtask.title}"`
          : `uncompleted subtask "${updatedSubtask.title}"`,
        metadata: { subtask_id: subtaskId },
      })
    }

    return NextResponse.json(updatedSubtask)
  } catch (error) {
    console.error('Subtask update API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/tasks/[id]/subtasks - Delete subtask (by subtask_id in query)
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

    const subtaskId = request.nextUrl.searchParams.get('subtask_id')

    if (!subtaskId) {
      return NextResponse.json({ error: 'subtask_id query param is required' }, { status: 400 })
    }

    // Verify subtask exists and belongs to this task
    const { data: existingSubtask } = await supabaseAdmin
      .from('subtasks')
      .select('id, task_id, title')
      .eq('id', subtaskId)
      .eq('task_id', taskId)
      .single()

    if (!existingSubtask) {
      return NextResponse.json({ error: 'Subtask not found' }, { status: 404 })
    }

    const { error } = await supabaseAdmin
      .from('subtasks')
      .delete()
      .eq('id', subtaskId)

    if (error) {
      console.error('Subtask delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: user.id,
      action: 'task_updated',
      entity_type: 'task',
      entity_id: taskId,
      description: `deleted subtask "${existingSubtask.title}"`,
      metadata: { subtask_id: subtaskId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Subtask delete API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
