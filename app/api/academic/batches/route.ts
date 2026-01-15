import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/academic/batches - List batches with optional filters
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
    const departmentId = searchParams.get('department_id')
    const activeOnly = searchParams.get('active') !== 'false'

    let query = supabaseAdmin
      .from('batches')
      .select(`
        *,
        department:departments(id, code, name)
      `)
      .order('year', { ascending: false })

    if (activeOnly) {
      query = query.eq('is_active', true)
    }

    // Department-level admins see only their department's batches
    if (profile?.role === 'admin' || profile?.role === 'staff_admin') {
      query = query.eq('department_id', profile.department_id)
    } else if (departmentId) {
      query = query.eq('department_id', departmentId)
    }

    const { data: batches, error } = await query

    if (error) {
      console.error('Batches fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(batches)
  } catch (error) {
    console.error('Batches API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/academic/batches - Create a new batch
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

    if (!profile || !['super_admin', 'admin', 'staff_admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.year || !body.department_id || !body.current_year) {
      return NextResponse.json({ error: 'Missing required fields: year, department_id, current_year' }, { status: 400 })
    }

    // Department admins can only create batches for their department
    if (profile.role !== 'super_admin' && body.department_id !== profile.department_id) {
      return NextResponse.json({ error: 'Cannot create batches for other departments' }, { status: 403 })
    }

    const { data: batch, error } = await supabaseAdmin
      .from('batches')
      .insert({
        year: body.year,
        department_id: body.department_id,
        current_year: body.current_year,
        total_students: body.total_students || 0,
        is_active: body.is_active !== false,
      })
      .select()
      .single()

    if (error) {
      console.error('Batch create error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(batch, { status: 201 })
  } catch (error) {
    console.error('Batch POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/academic/batches - Update a batch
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

    if (!profile || !['super_admin', 'admin', 'staff_admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.id) {
      return NextResponse.json({ error: 'Missing batch ID' }, { status: 400 })
    }

    // Check ownership for non-super_admin
    if (profile.role !== 'super_admin') {
      const { data: batch } = await supabaseAdmin
        .from('batches')
        .select('department_id')
        .eq('id', body.id)
        .single()

      if (batch?.department_id !== profile.department_id) {
        return NextResponse.json({ error: 'Cannot modify batches from other departments' }, { status: 403 })
      }
    }

    const updateData: Record<string, unknown> = {}
    if (body.current_year !== undefined) updateData.current_year = body.current_year
    if (body.total_students !== undefined) updateData.total_students = body.total_students
    if (body.is_active !== undefined) updateData.is_active = body.is_active

    const { data: batch, error } = await supabaseAdmin
      .from('batches')
      .update(updateData)
      .eq('id', body.id)
      .select()
      .single()

    if (error) {
      console.error('Batch update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(batch)
  } catch (error) {
    console.error('Batch PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
