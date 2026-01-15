import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/academic/years - List all academic years with nested semesters
export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: years, error } = await supabaseAdmin
      .from('academic_years')
      .select(`
        *,
        semesters (*)
      `)
      .order('start_year', { ascending: false })

    if (error) {
      console.error('Academic years fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Sort semesters by year_number and semester_number
    const sortedYears = years?.map(year => ({
      ...year,
      semesters: year.semesters?.sort((a: any, b: any) => 
        a.year_number !== b.year_number 
          ? a.year_number - b.year_number 
          : a.semester_number - b.semester_number
      )
    }))

    return NextResponse.json(sortedYears)
  } catch (error) {
    console.error('Academic years API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/academic/years - Create a new academic year + 8 semesters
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

    if (!profile || !['super_admin', 'staff_admin'].includes(profile.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    if (!body.label || !body.start_year || !body.end_year) {
      return NextResponse.json(
        { error: 'Missing required fields: label, start_year, end_year' },
        { status: 400 }
      )
    }

    // Use a transaction-like approach (manual rollback if semesters fail)
    const { data: year, error: yearError } = await supabaseAdmin
      .from('academic_years')
      .insert({
        label: body.label,
        start_year: body.start_year,
        end_year: body.end_year,
        status: body.status || 'pending',
      })
      .select()
      .single()

    if (yearError) {
      console.error('Academic year create error:', yearError)
      return NextResponse.json({ error: yearError.message }, { status: 500 })
    }

    // Automatically create 8 semesters
    const semestersToInsert = []
    for (let y = 1; y <= 4; y++) {
      for (let s = 1; s <= 2; s++) {
        semestersToInsert.push({
          academic_year_id: year.id,
          year_number: y,
          semester_number: s,
          status: 'pending' as 'pending' | 'ongoing' | 'completed'
        })
      }
    }

    const { data: semesters, error: semError } = await supabaseAdmin
      .from('semesters')
      .insert(semestersToInsert)
      .select()

    if (semError) {
      console.error('Semesters auto-creation error:', semError)
      // Attempt to rollback academic year
      await supabaseAdmin.from('academic_years').delete().eq('id', year.id)
      return NextResponse.json({ error: 'Failed to create semesters for this year' }, { status: 500 })
    }

    return NextResponse.json({ ...year, semesters }, { status: 201 })
  } catch (error) {
    console.error('Academic year POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH /api/academic/years - Update an academic year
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
      return NextResponse.json({ error: 'Missing year ID' }, { status: 400 })
    }

    const updateData: Record<string, unknown> = {}
    if (body.label !== undefined) updateData.label = body.label
    if (body.start_year !== undefined) updateData.start_year = body.start_year
    if (body.end_year !== undefined) updateData.end_year = body.end_year
    if (body.status !== undefined) updateData.status = body.status

    const { data: year, error } = await supabaseAdmin
      .from('academic_years')
      .update(updateData)
      .eq('id', body.id)
      .select(`
        *,
        semesters (*)
      `)
      .single()

    if (error) {
      console.error('Academic year update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Sort semesters
    if (year.semesters) {
      year.semesters.sort((a: any, b: any) => 
        a.year_number !== b.year_number 
          ? a.year_number - b.year_number 
          : a.semester_number - b.semester_number
      )
    }

    return NextResponse.json(year)
  } catch (error) {
    console.error('Academic year PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
