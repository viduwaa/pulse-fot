import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/users/[id]/activity - Get a specific user's activity logs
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

    // Get the target user to verify permissions
    const { data: targetUser } = await supabaseAdmin
      .from('users')
      .select('id, department_id')
      .eq('id', id)
      .single()

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Permission check: only admins can view other users' activity
    const isAdmin = ['super_admin', 'admin', 'staff_admin'].includes(profile.role)
    const isSelf = user.id === id
    
    if (!isAdmin && !isSelf) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Non-super-admins can only view activity of users in their department
    if (profile.role !== 'super_admin' && !isSelf && targetUser.department_id !== profile.department_id) {
      return NextResponse.json({ error: 'Cannot view activity of users outside your department' }, { status: 403 })
    }

    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '15', 10)
    const offset = parseInt(url.searchParams.get('offset') || '0', 10)
    const search = url.searchParams.get('search') || ''

    // Build query
    let query = supabaseAdmin
      .from('activity_logs')
      .select(`
        id,
        action,
        entity_type,
        entity_id,
        description,
        metadata,
        created_at,
        task:tasks(id, title)
      `, { count: 'exact' })
      .eq('user_id', id)
      .order('created_at', { ascending: false })

    // Add search filter if provided
    if (search) {
      query = query.or(`description.ilike.%${search}%,action.ilike.%${search}%`)
    }

    // Apply pagination
    query = query.range(offset, offset + limit - 1)

    const { data: activities, error, count } = await query

    if (error) {
      console.error('Activity fetch error:', error)
      return NextResponse.json({ error: 'Failed to fetch activity' }, { status: 500 })
    }

    return NextResponse.json({
      activities: activities || [],
      total: count || 0,
      hasMore: (count || 0) > offset + limit,
    })
  } catch (error) {
    console.error('User activity API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
