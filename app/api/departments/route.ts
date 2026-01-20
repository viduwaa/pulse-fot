import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/departments - List all active departments
export async function GET() {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: departments, error } = await supabase
      .from('departments')
      .select(`
        id, code, name, full_name, color, icon, head_id, 
        email, phone, location, is_active,
        head:users!fk_department_head(id, first_name, last_name, full_name),
        staff:users!users_department_id_fkey(count)
      `)
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Departments fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Map departments to include staff_count from the users relation
    const transformedDepartments = departments.map((dept: any) => ({
      ...dept,
      lecturer_count: dept.staff?.[0]?.count || 0,
      staff: undefined // Remove the helper relation
    }))

    return NextResponse.json(transformedDepartments)
  } catch (error) {
    console.error('Departments API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/departments - Create a new department (super_admin only)
export async function POST(request: NextRequest) {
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

    if (!profile || profile.role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden - Super Admin only' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.code || !body.name) {
      return NextResponse.json({ error: 'Missing required fields: code, name' }, { status: 400 })
    }

    const { data: department, error } = await supabaseAdmin
      .from('departments')
      .insert({
        code: body.code,
        name: body.name,
        full_name: body.full_name,
        head_id: body.head_id || null,
        color: body.color || '#3b82f6',
        icon: body.icon || 'building',
        email: body.email,
        phone: body.phone,
        location: body.location,
        is_active: true
      })
      .select(`
        id, code, name, full_name, color, icon, head_id,
        head:users!fk_department_head(id, first_name, last_name, full_name)
      `)
      .single()

    if (error) {
      console.error('Department create error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(department, { status: 201 })
  } catch (error) {
    console.error('Department POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/departments - Update a department (super_admin only)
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

    if (!profile || profile.role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden - Super Admin only' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.id) {
      return NextResponse.json({ error: 'Missing department ID' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}
    if (body.name !== undefined) updateData.name = body.name
    if (body.full_name !== undefined) updateData.full_name = body.full_name
    if (body.color !== undefined) updateData.color = body.color
    if (body.icon !== undefined) updateData.icon = body.icon
    if (body.email !== undefined) updateData.email = body.email
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.location !== undefined) updateData.location = body.location

    // Handle head_id change and role updates
    if (body.head_id !== undefined) {
      // Get current department state to find old head
      const { data: currentDept } = await supabaseAdmin
        .from('departments')
        .select('head_id')
        .eq('id', body.id)
        .single()

      const oldHeadId = currentDept?.head_id
      const newHeadId = body.head_id

      if (newHeadId !== oldHeadId) {
        // 1. If there was an old head, revert their role if they aren't head of another dept
        if (oldHeadId) {
          // Check if they head any OTHER department
          const { data: otherDepts } = await supabaseAdmin
            .from('departments')
            .select('id')
            .eq('head_id', oldHeadId)
            .neq('id', body.id)

          if (!otherDepts || otherDepts.length === 0) {
            await supabaseAdmin
              .from('users')
              .update({ role: 'team_member' })
              .eq('id', oldHeadId)
          }
        }

        // 2. Promote new head to admin role (if they exist)
        if (newHeadId) {
          await supabaseAdmin
            .from('users')
            .update({ role: 'admin' })
            .eq('id', newHeadId)
        }

        updateData.head_id = newHeadId
      }
    }

    const { data: department, error } = await supabaseAdmin
      .from('departments')
      .update(updateData)
      .eq('id', body.id)
      .select(`
        id, code, name, full_name, color, icon, head_id,
        head:users!fk_department_head(id, first_name, last_name, full_name)
      `)
      .single()

    if (error) {
      console.error('Department update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(department)
  } catch (error) {
    console.error('Department PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/departments - Delete a department (super_admin only)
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

    if (!profile || profile.role !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden - Super Admin only' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'Missing department ID' }, { status: 400 })
    }

    // Soft delete
    const { error } = await supabaseAdmin
      .from('departments')
      .update({ is_active: false })
      .eq('id', id)

    if (error) {
      console.error('Department delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Department DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
