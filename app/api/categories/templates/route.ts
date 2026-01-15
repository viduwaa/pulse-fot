import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/categories/templates - List task templates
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

    const searchParams = request.nextUrl.searchParams
    const categoryId = searchParams.get('category_id')
    const departmentId = searchParams.get('department_id')

    let query = supabaseAdmin
      .from('task_templates')
      .select(`
        *,
        category:task_categories(id, name, color, icon),
        department:departments(id, code, name),
        subtasks:template_subtasks(
          id,
          title,
          description,
          due_offset_days,
          order_index
        )
      `)
      .eq('is_active', true)
      .order('name')

    if (categoryId) {
      query = query.eq('category_id', categoryId)
    }

    // Department-level filtering
    if (profile?.role === 'admin' || profile?.role === 'staff_admin') {
      // Show templates for their department OR global templates (null department_id)
      query = query.or(`department_id.eq.${profile.department_id},department_id.is.null`)
    } else if (departmentId) {
      query = query.or(`department_id.eq.${departmentId},department_id.is.null`)
    }

    const { data: templates, error } = await query

    if (error) {
      console.error('Templates fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(templates)
  } catch (error) {
    console.error('Templates API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/categories/templates - Create a new template
export async function POST(request: NextRequest) {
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

    if (!profile || !['super_admin', 'admin', 'staff_admin', 'project_leader'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.name) {
      return NextResponse.json({ error: 'Missing required field: name' }, { status: 400 })
    }

    // Create the template
    const { data: template, error: templateError } = await supabaseAdmin
      .from('task_templates')
      .insert({
        name: body.name,
        description: body.description || null,
        category_id: body.category_id || null,
        department_id: profile.role === 'super_admin' ? (body.department_id || null) : profile.department_id,
        default_priority: body.default_priority || 'medium',
        estimated_hours: body.estimated_hours || null,
        is_active: true,
        created_by: user.id,
      })
      .select()
      .single()

    if (templateError) {
      console.error('Template create error:', templateError)
      return NextResponse.json({ error: templateError.message }, { status: 500 })
    }

    // Create subtasks if provided
    if (body.subtasks && Array.isArray(body.subtasks) && body.subtasks.length > 0) {
      const subtasksToInsert = body.subtasks.map((subtask: { title: string; description?: string; due_offset_days?: number }, index: number) => ({
        template_id: template.id,
        title: subtask.title,
        description: subtask.description || null,
        due_offset_days: subtask.due_offset_days || 0,
        order_index: index,
      }))

      const { error: subtaskError } = await supabaseAdmin
        .from('template_subtasks')
        .insert(subtasksToInsert)

      if (subtaskError) {
        console.error('Template subtask create error:', subtaskError)
      }
    }

    // Fetch complete template with subtasks
    const { data: completeTemplate } = await supabaseAdmin
      .from('task_templates')
      .select(`
        *,
        category:task_categories(id, name, color, icon),
        subtasks:template_subtasks(id, title, description, due_offset_days, order_index)
      `)
      .eq('id', template.id)
      .single()

    return NextResponse.json(completeTemplate || template, { status: 201 })
  } catch (error) {
    console.error('Template POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/categories/templates - Update a template
export async function PATCH(request: NextRequest) {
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

    if (!profile || !['super_admin', 'admin', 'staff_admin', 'project_leader'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.id) {
      return NextResponse.json({ error: 'Missing template ID' }, { status: 400 })
    }

    // Check ownership for non-super_admin
    if (profile.role !== 'super_admin') {
      const { data: existingTemplate } = await supabaseAdmin
        .from('task_templates')
        .select('department_id, created_by')
        .eq('id', body.id)
        .single()

      if (existingTemplate?.department_id !== profile.department_id && existingTemplate?.created_by !== user.id) {
        return NextResponse.json({ error: 'Cannot modify templates from other departments' }, { status: 403 })
      }
    }

    const updateData: Record<string, unknown> = {}
    if (body.name !== undefined) updateData.name = body.name
    if (body.description !== undefined) updateData.description = body.description
    if (body.category_id !== undefined) updateData.category_id = body.category_id
    if (body.default_priority !== undefined) updateData.default_priority = body.default_priority
    if (body.estimated_hours !== undefined) updateData.estimated_hours = body.estimated_hours
    if (body.is_active !== undefined) updateData.is_active = body.is_active

    const { data: template, error } = await supabaseAdmin
      .from('task_templates')
      .update(updateData)
      .eq('id', body.id)
      .select()
      .single()

    if (error) {
      console.error('Template update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Update subtasks if provided (replace all)
    if (body.subtasks && Array.isArray(body.subtasks)) {
      // Delete existing subtasks
      await supabaseAdmin
        .from('template_subtasks')
        .delete()
        .eq('template_id', body.id)

      // Insert new subtasks
      if (body.subtasks.length > 0) {
        const subtasksToInsert = body.subtasks.map((subtask: { title: string; description?: string; due_offset_days?: number }, index: number) => ({
          template_id: body.id,
          title: subtask.title,
          description: subtask.description || null,
          due_offset_days: subtask.due_offset_days || 0,
          order_index: index,
        }))

        await supabaseAdmin.from('template_subtasks').insert(subtasksToInsert)
      }
    }

    return NextResponse.json(template)
  } catch (error) {
    console.error('Template PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/categories/templates - Soft delete a template
export async function DELETE(request: NextRequest) {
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

    if (!profile || !['super_admin', 'admin', 'staff_admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const searchParams = request.nextUrl.searchParams
    const templateId = searchParams.get('id')

    if (!templateId) {
      return NextResponse.json({ error: 'Missing template ID' }, { status: 400 })
    }

    // Check ownership for non-super_admin
    if (profile.role !== 'super_admin') {
      const { data: existingTemplate } = await supabaseAdmin
        .from('task_templates')
        .select('department_id')
        .eq('id', templateId)
        .single()

      if (existingTemplate?.department_id !== profile.department_id) {
        return NextResponse.json({ error: 'Cannot delete templates from other departments' }, { status: 403 })
      }
    }

    // Soft delete
    const { error } = await supabaseAdmin
      .from('task_templates')
      .update({ is_active: false })
      .eq('id', templateId)

    if (error) {
      console.error('Template delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Template DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
