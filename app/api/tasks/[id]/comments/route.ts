import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// POST /api/tasks/[id]/comments - Create comment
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
      .select('id')
      .eq('id', taskId)
      .is('deleted_at', null)
      .single()

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    const body = await request.json()

    if (!body.content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const { data: comment, error } = await supabaseAdmin
      .from('task_comments')
      .insert({
        task_id: taskId,
        user_id: user.id,
        content: body.content.trim(),
        parent_id: body.parent_id || null,
      })
      .select(`
        id,
        content,
        is_edited,
        created_at,
        updated_at,
        parent_id,
        user:users!task_comments_user_id_fkey(id, first_name, last_name, full_name, avatar_url)
      `)
      .single()

    if (error) {
      console.error('Comment create error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Handle @mentions - extract usernames from content
    const mentionRegex = /@(\w+)/g
    const mentions = body.content.match(mentionRegex)
    if (mentions && mentions.length > 0) {
      // Find mentioned users and create notifications
      const userNames = mentions.map((m: string) => m.slice(1))
      const { data: mentionedUsers } = await supabaseAdmin
        .from('users')
        .select('id')
        .in('first_name', userNames)

      if (mentionedUsers && mentionedUsers.length > 0) {
        // Insert mention records
        const mentionRecords = mentionedUsers.map(u => ({
          comment_id: comment.id,
          user_id: u.id,
        }))
        await supabaseAdmin.from('comment_mentions').insert(mentionRecords)

        // Create notifications for mentioned users
        const notifications = mentionedUsers.map(u => ({
          user_id: u.id,
          type: 'mention' as const,
          title: 'You were mentioned',
          message: `${comment.user.full_name} mentioned you in a comment`,
          entity_type: 'task',
          entity_id: taskId,
        }))
        await supabaseAdmin.from('notifications').insert(notifications)
      }
    }

    // Log activity
    await supabaseAdmin.from('activity_logs').insert({
      user_id: user.id,
      action: 'comment_added',
      entity_type: 'task',
      entity_id: taskId,
      description: 'added a comment',
      metadata: { comment_id: comment.id },
    })

    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    console.error('Comment create API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/tasks/[id]/comments - Update comment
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
    const commentId = body.comment_id

    if (!commentId) {
      return NextResponse.json({ error: 'comment_id is required' }, { status: 400 })
    }

    if (!body.content?.trim()) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    // Verify comment exists and user owns it
    const { data: existingComment } = await supabaseAdmin
      .from('task_comments')
      .select('id, user_id, task_id')
      .eq('id', commentId)
      .eq('task_id', taskId)
      .single()

    if (!existingComment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    if (existingComment.user_id !== user.id) {
      return NextResponse.json({ error: 'You can only edit your own comments' }, { status: 403 })
    }

    const { data: updatedComment, error } = await supabaseAdmin
      .from('task_comments')
      .update({
        content: body.content.trim(),
        is_edited: true,
        edited_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', commentId)
      .select(`
        id,
        content,
        is_edited,
        created_at,
        updated_at,
        parent_id,
        user:users!task_comments_user_id_fkey(id, first_name, last_name, full_name, avatar_url)
      `)
      .single()

    if (error) {
      console.error('Comment update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(updatedComment)
  } catch (error) {
    console.error('Comment update API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/tasks/[id]/comments - Delete comment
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
      .select('role')
      .eq('id', user.id)
      .single()

    const commentId = request.nextUrl.searchParams.get('comment_id')

    if (!commentId) {
      return NextResponse.json({ error: 'comment_id query param is required' }, { status: 400 })
    }

    // Verify comment exists
    const { data: existingComment } = await supabaseAdmin
      .from('task_comments')
      .select('id, user_id, task_id')
      .eq('id', commentId)
      .eq('task_id', taskId)
      .single()

    if (!existingComment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    // Only owner or admin can delete
    const canDelete = existingComment.user_id === user.id || 
      profile?.role === 'super_admin' || 
      profile?.role === 'admin'

    if (!canDelete) {
      return NextResponse.json({ error: 'You can only delete your own comments' }, { status: 403 })
    }

    // Soft delete
    const { error } = await supabaseAdmin
      .from('task_comments')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', commentId)

    if (error) {
      console.error('Comment delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Comment delete API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
