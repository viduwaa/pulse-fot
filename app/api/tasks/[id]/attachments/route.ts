import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// POST /api/tasks/[id]/attachments - Add external link as attachment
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

    const body = await request.json()
    const { name, url } = body

    if (!name || !url) {
      return NextResponse.json({ error: 'Name and URL are required' }, { status: 400 })
    }

    // Validate URL format
    try {
      new URL(url)
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 })
    }

    // Verify task exists
    const { data: task, error: taskError } = await supabaseAdmin
      .from('tasks')
      .select('id')
      .eq('id', taskId)
      .single()

    if (taskError || !task) {
      console.error('Task not found:', taskId, taskError)
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // The auth user.id is the same as the user ID in the database
    const userId = user.id

    console.log('Creating attachment:', { taskId, userId, name, url })

    // First, create a file_uploads entry for the external link
    const { data: fileUpload, error: fileError } = await supabaseAdmin
      .from('file_uploads')
      .insert({
        uploaded_by: userId,
        file_name: name,
        original_name: name,
        file_path: url, // Store URL in file_path for external links
        file_url: url,
        file_size: 0, // External links have no file size
        mime_type: 'text/uri-list', // MIME type for URL lists
        entity_type: 'task',
        entity_id: taskId,
        is_public: true,
      })
      .select('id')
      .single()

    if (fileError) {
      console.error('File upload error:', fileError.message, fileError.code, fileError.details)
      return NextResponse.json({ error: 'Failed to create file record' }, { status: 500 })
    }

    // Then create the task_attachment link
    const { data: attachment, error: attachError } = await supabaseAdmin
      .from('task_attachments')
      .insert({
        task_id: taskId,
        file_id: fileUpload.id,
        added_by: userId,
      })
      .select('id')
      .single()

    if (attachError) {
      console.error('Attachment error:', attachError)
      // Cleanup the file upload if attachment fails
      await supabaseAdmin.from('file_uploads').delete().eq('id', fileUpload.id)
      return NextResponse.json({ error: 'Failed to create attachment' }, { status: 500 })
    }

    return NextResponse.json({ 
      message: 'Attachment added successfully',
      attachment: { id: attachment.id }
    })
  } catch (error) {
    console.error('Add attachment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/tasks/[id]/attachments - Remove attachment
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

    const url = new URL(request.url)
    const attachmentId = url.searchParams.get('attachment_id')

    if (!attachmentId) {
      return NextResponse.json({ error: 'Attachment ID is required' }, { status: 400 })
    }

    // Get the attachment to find the file_id
    const { data: attachment, error: attachError } = await supabaseAdmin
      .from('task_attachments')
      .select('file_id')
      .eq('id', attachmentId)
      .eq('task_id', taskId)
      .single()

    if (attachError || !attachment) {
      return NextResponse.json({ error: 'Attachment not found' }, { status: 404 })
    }

    // Delete the attachment
    const { error: deleteAttachError } = await supabaseAdmin
      .from('task_attachments')
      .delete()
      .eq('id', attachmentId)

    if (deleteAttachError) {
      console.error('Delete attachment error:', deleteAttachError)
      return NextResponse.json({ error: 'Failed to delete attachment' }, { status: 500 })
    }

    // Delete the associated file upload
    const { error: deleteFileError } = await supabaseAdmin
      .from('file_uploads')
      .delete()
      .eq('id', attachment.file_id)

    if (deleteFileError) {
      console.error('Delete file error:', deleteFileError)
      // Non-fatal - attachment is already deleted
    }

    return NextResponse.json({ message: 'Attachment deleted successfully' })
  } catch (error) {
    console.error('Delete attachment error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
