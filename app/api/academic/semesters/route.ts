import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/academic/semesters - List semesters
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const academicYearId = searchParams.get('academic_year_id')

    let query = supabaseAdmin
      .from('semesters')
      .select(`
        *,
        academic_year:academic_years(id, label)
      `)
      .order('year_number', { ascending: true })
      .order('semester_number', { ascending: true })

    if (academicYearId) {
      query = query.eq('academic_year_id', academicYearId)
    }

    const { data: semesters, error } = await query

    if (error) {
      console.error('Semesters fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(semesters)
  } catch (error) {
    console.error('Semesters API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/academic/semesters - Update a semester status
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

    if (!profile || !['super_admin', 'staff_admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.id) {
      return NextResponse.json({ error: 'Missing semester ID' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}
    if (body.status !== undefined) updateData.status = body.status
    if (body.year_number !== undefined) updateData.year_number = body.year_number
    if (body.semester_number !== undefined) updateData.semester_number = body.semester_number

    const { data: semester, error } = await supabaseAdmin
      .from('semesters')
      .update(updateData)
      .eq('id', body.id)
      .select()
      .single()

    if (error) {
      console.error('Semester update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(semester)
  } catch (error) {
    console.error('Semester PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
