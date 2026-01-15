import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/users - List users with status filtering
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

    // Parse query params
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') // 'active', 'pending', or 'all'
    const departmentId = searchParams.get('department_id')

    // Build query with supabaseAdmin to see all users (including inactive)
    let query = supabaseAdmin
      .from('users')
      .select(`
        id,
        first_name,
        last_name,
        full_name,
        email,
        avatar_url,
        role,
        lecturer_type,
        department_id,
        is_active,
        created_at,
        department:departments!users_department_id_fkey(id, code, name)
      `)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })

    // Apply status filter
    if (status === 'active') {
      query = query.eq('is_active', true)
    } else if (status === 'pending') {
      query = query.eq('is_active', false)
    }

    // Role-based filtering
    if (profile.role === 'admin' || profile.role === 'staff_admin') {
      // Admins can only see users in their department
      query = query.eq('department_id', profile.department_id)
    } else if (departmentId && profile.role === 'super_admin') {
      // Super admins can filter by department if specified
      query = query.eq('department_id', departmentId)
    }

    const { data: users, error } = await query

    if (error) {
      console.error('Users fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(users)
  } catch (error) {
    console.error('Users API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/users - Update user status (Approve/Deactivate)
export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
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

    const body = await request.json()
    const { userId, isActive } = body

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    // Check if the target user is in the same department (if not super_admin)
    if (profile.role !== 'super_admin') {
      const { data: targetUser } = await supabaseAdmin
        .from('users')
        .select('department_id')
        .eq('id', userId)
        .single()
      
      if (!targetUser || targetUser.department_id !== profile.department_id) {
        return NextResponse.json({ error: 'Unauthorized to manage users in other departments' }, { status: 403 })
      }
    }

    // Update user status using supabaseAdmin to bypass RLS
    const { data: updatedUser, error: updateError } = await supabaseAdmin
      .from('users')
      .update({ is_active: isActive })
      .eq('id', userId)
      .select()
      .single()

    if (updateError) {
      console.error('User update error:', updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('User PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
