import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/categories - List all active task categories with templates
export async function GET() {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch categories with their templates and template subtasks
    const { data: categories, error } = await supabase
      .from('task_categories')
      .select(`
        id,
        name,
        code,
        description,
        color,
        icon,
        requires_academic_context,
        is_system,
        is_active,
        display_order,
        task_count,
        checklist_count,
        created_at,
        templates:task_templates(
          id,
          name,
          description,
          default_priority,
          estimated_hours,
          created_at,
          created_by,
          subtasks:template_subtasks(
            id,
            title,
            description,
            due_offset_days,
            order_index
          )
        )
      `)
      .order('display_order')

    if (error) {
      console.error('Categories fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(categories)
  } catch (error) {
    console.error('Categories API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/categories - Create a new category
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check user role - only super_admin and admin can create categories
    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !['super_admin', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden: Only admins can create categories' }, { status: 403 })
    }

    const body = await request.json()

    // Validation
    if (!body.name || !body.code) {
      return NextResponse.json({ error: 'Name and code are required' }, { status: 400 })
    }

    // Check for duplicate code
    const { data: existing } = await supabaseAdmin
      .from('task_categories')
      .select('id')
      .eq('code', body.code)
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Category code already exists' }, { status: 409 })
    }

    // Get max display_order for new category
    const { data: maxOrder } = await supabaseAdmin
      .from('task_categories')
      .select('display_order')
      .order('display_order', { ascending: false })
      .limit(1)
      .single()

    const newCategory = {
      name: body.name,
      code: body.code,
      description: body.description || null,
      color: body.color || 'primary',
      icon: body.icon || 'clipboard',
      requires_academic_context: body.requires_academic_context ?? false,
      is_system: false,
      is_active: true,
      display_order: (maxOrder?.display_order ?? 0) + 1,
      created_by: user.id,
    }

    const { data: category, error } = await supabaseAdmin
      .from('task_categories')
      .insert(newCategory)
      .select()
      .single()

    if (error) {
      console.error('Category create error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    console.error('Category POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/categories - Update an existing category
export async function PATCH(request: NextRequest) {
  try {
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

    if (!profile || !['super_admin', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden: Only admins can update categories' }, { status: 403 })
    }

    const body = await request.json()

    if (!body.id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 })
    }

    // Check if category exists and is not a system category
    const { data: existingCategory } = await supabaseAdmin
      .from('task_categories')
      .select('id, is_system')
      .eq('id', body.id)
      .single()

    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    // System categories can only have is_active toggled by super_admin
    if (existingCategory.is_system && profile.role !== 'super_admin') {
      // Only allow toggling is_active
      if (Object.keys(body).some(k => k !== 'id' && k !== 'is_active')) {
        return NextResponse.json({ error: 'Cannot modify system category' }, { status: 403 })
      }
    }

    const updateData: Record<string, unknown> = {}
    if (body.name !== undefined) updateData.name = body.name
    if (body.description !== undefined) updateData.description = body.description
    if (body.color !== undefined) updateData.color = body.color
    if (body.icon !== undefined) updateData.icon = body.icon
    if (body.requires_academic_context !== undefined) updateData.requires_academic_context = body.requires_academic_context
    if (body.is_active !== undefined) updateData.is_active = body.is_active
    if (body.display_order !== undefined) updateData.display_order = body.display_order

    const { data: category, error } = await supabaseAdmin
      .from('task_categories')
      .update(updateData)
      .eq('id', body.id)
      .select()
      .single()

    if (error) {
      console.error('Category update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(category)
  } catch (error) {
    console.error('Category PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/categories - Delete a category (permanently removes from database)
export async function DELETE(request: NextRequest) {
  try {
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

    if (!profile || !['super_admin', 'admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden: Only admins can delete categories' }, { status: 403 })
    }

    const searchParams = request.nextUrl.searchParams
    const categoryId = searchParams.get('id')

    if (!categoryId) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 })
    }

    // Check if category exists and can be deleted
    const { data: category } = await supabaseAdmin
      .from('task_categories')
      .select('id, is_system, task_count')
      .eq('id', categoryId)
      .single()

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    if (category.is_system) {
      return NextResponse.json({ error: 'Cannot delete system category' }, { status: 403 })
    }

    if ((category.task_count ?? 0) > 0) {
      return NextResponse.json({ 
        error: `Cannot delete category with ${category.task_count} active tasks. Reassign tasks first.` 
      }, { status: 400 })
    }

    // Hard delete - completely remove the category
    const { error } = await supabaseAdmin
      .from('task_categories')
      .delete()
      .eq('id', categoryId)

    if (error) {
      console.error('Category delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Category DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
