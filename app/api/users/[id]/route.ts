import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import type { UserRole } from '@/lib/types'

// GET /api/users/[id] - Get single user details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user profile to check permissions
    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Fetch the requested user
    const { data: targetUser, error } = await supabaseAdmin
      .from('users')
      .select(`
        id,
        first_name,
        last_name,
        full_name,
        email,
        phone,
        employee_id,
        avatar_url,
        role,
        lecturer_type,
        department_id,
        is_active,
        created_at,
        department:departments!users_department_id_fkey(id, code, name)
      `)
      .eq('id', id)
      .is('deleted_at', null)
      .single()

    if (error || !targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Check permissions - admins can only see users in their department
    if ((profile.role === 'admin' || profile.role === 'staff_admin') && 
        targetUser.department_id !== profile.department_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json(targetUser)
  } catch (error) {
    console.error('User fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/users/[id] - Update user details
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const body = await request.json()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get current user profile to verify permissions
    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile || !(['super_admin', 'admin', 'staff_admin'].includes(profile.role))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get target user to check department access
    const { data: targetUser } = await supabaseAdmin
      .from('users')
      .select('id, role, department_id')
      .eq('id', id)
      .single()

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Permission checks
    const isSuperAdmin = profile.role === 'super_admin'
    const isSameDepartment = targetUser.department_id === profile.department_id

    // Non-super-admins can only modify users in their department
    if (!isSuperAdmin && !isSameDepartment) {
      return NextResponse.json({ error: 'Cannot modify users outside your department' }, { status: 403 })
    }

    // Role change restrictions
    const allowedRoles: UserRole[] = ['team_member', 'project_leader']
    if (!isSuperAdmin) {
      allowedRoles.push('admin', 'staff_admin')
    } else {
      allowedRoles.push('admin', 'staff_admin', 'super_admin')
    }

    if (body.role && !allowedRoles.includes(body.role)) {
      return NextResponse.json({ error: 'Cannot assign this role' }, { status: 403 })
    }

    // Prevent demoting super_admin unless you're super_admin
    if (targetUser.role === 'super_admin' && !isSuperAdmin) {
      return NextResponse.json({ error: 'Cannot modify super admin' }, { status: 403 })
    }

    // Build update object
    const updateData: Record<string, unknown> = {}
    if (body.firstName !== undefined) updateData.first_name = body.firstName
    if (body.lastName !== undefined) updateData.last_name = body.lastName
    if (body.phone !== undefined) updateData.phone = body.phone
    if (body.employeeId !== undefined) updateData.employee_id = body.employeeId
    if (body.role !== undefined) updateData.role = body.role
    if (body.lecturerType !== undefined) updateData.lecturer_type = body.lecturerType
    if (body.departmentId !== undefined && isSuperAdmin) updateData.department_id = body.departmentId
    if (body.isActive !== undefined) updateData.is_active = body.isActive

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No update data provided' }, { status: 400 })
    }

    // Update user
    const { data: updatedUser, error: updateError } = await supabaseAdmin
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select(`
        id,
        first_name,
        last_name,
        full_name,
        email,
        phone,
        employee_id,
        role,
        lecturer_type,
        department_id,
        is_active,
        department:departments!users_department_id_fkey(id, code, name)
      `)
      .single()

    if (updateError) {
      console.error('User update error:', updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('User update API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/users/[id] - Soft delete (deactivate) user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get current user profile to verify permissions
    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile || !(['super_admin', 'admin', 'staff_admin'].includes(profile.role))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Prevent self-deletion
    if (id === user.id) {
      return NextResponse.json({ error: 'Cannot deactivate yourself' }, { status: 400 })
    }

    // Get target user to check department access
    const { data: targetUser } = await supabaseAdmin
      .from('users')
      .select('id, role, department_id')
      .eq('id', id)
      .single()

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Permission checks
    const isSuperAdmin = profile.role === 'super_admin'
    const isSameDepartment = targetUser.department_id === profile.department_id

    // Non-super-admins can only deactivate users in their department
    if (!isSuperAdmin && !isSameDepartment) {
      return NextResponse.json({ error: 'Cannot deactivate users outside your department' }, { status: 403 })
    }

    // Prevent deactivating super_admin unless you're super_admin
    if (targetUser.role === 'super_admin' && !isSuperAdmin) {
      return NextResponse.json({ error: 'Cannot deactivate super admin' }, { status: 403 })
    }

    // Soft delete: set deleted_at and is_active = false
    const { error: deleteError } = await supabaseAdmin
      .from('users')
      .update({ 
        is_active: false,
        deleted_at: new Date().toISOString()
      })
      .eq('id', id)

    if (deleteError) {
      console.error('User deactivation error:', deleteError)
      return NextResponse.json({ error: deleteError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'User deactivated successfully' })
  } catch (error) {
    console.error('User delete API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
