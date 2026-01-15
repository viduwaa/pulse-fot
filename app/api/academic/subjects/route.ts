import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// GET /api/academic/subjects - List subjects with filters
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
    const semesterId = searchParams.get('semester_id')
    const targetYear = searchParams.get('target_year')

    let query = supabaseAdmin
      .from('subjects')
      .select(`
        *,
        department:departments(id, code, name),
        semesters:subject_semesters(semester_id, semester:semesters(id, year_number, semester_number, academic_year:academic_years(id, label))),
        batches:subject_batches(batch_id, batch:batches(id, year, current_year)),
        lecturers:subject_lecturers(id, user_id, is_coordinator, user:users(id, first_name, last_name, full_name, avatar_url))
      `)
      .eq('is_active', true)
      .order('code')

    // Department-level admins can only see their department's subjects
    if (profile?.role === 'admin' || profile?.role === 'staff_admin') {
      query = query.eq('department_id', profile.department_id)
    } else if (departmentId) {
      query = query.eq('department_id', departmentId)
    }

    if (targetYear) {
      query = query.eq('target_year', parseInt(targetYear))
    }

    const { data: subjects, error } = await query

    if (error) {
      console.error('Subjects fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Filter by semester if specified (subjects are linked via subject_semesters junction)
    if (semesterId && subjects) {
      const { data: semesterLinks } = await supabaseAdmin
        .from('subject_semesters')
        .select('subject_id')
        .eq('semester_id', semesterId)

      const linkedSubjectIds = new Set(semesterLinks?.map(l => l.subject_id) || [])
      const filteredSubjects = subjects.filter(s => linkedSubjectIds.has(s.id))
      return NextResponse.json(filteredSubjects)
    }

    return NextResponse.json(subjects)
  } catch (error) {
    console.error('Subjects API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/academic/subjects - Create a subject (or bulk import)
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
    
    // Support bulk import and nested subjects
    const subjectsToCreate = Array.isArray(body) 
      ? body 
      : (body.subjects && Array.isArray(body.subjects) ? body.subjects : [body])

    const validatedSubjects = subjectsToCreate.map((s: any) => {
      // Validate required fields
      if (!s.code || !s.name || !s.department_id || !s.credits) {
        throw new Error(`Missing required fields for subject: ${s.code || 'unknown'}`)
      }

      // Department admins can only create for their department
      if ((profile.role === 'admin' || profile.role === 'staff_admin') && 
          s.department_id !== profile.department_id) {
        throw new Error('Cannot create subjects for other departments')
      }

      return {
        code: s.code,
        name: s.name,
        description: s.description || null,
        credits: s.credits,
        type: s.type || 'compulsory',
        department_id: s.department_id,
        target_year: s.target_year || null,
        hours_per_week: s.hours_per_week || null,
        is_active: true,
      }
    })

    const { data: subjects, error } = await supabaseAdmin
      .from('subjects')
      .insert(validatedSubjects)
      .select()

    if (error) {
      console.error('Subject create error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Link subjects to semesters if provided
    if (subjects) {
      const semesterIds = body.semester_ids || (body.semester_id ? [body.semester_id] : [])
      if (semesterIds.length > 0) {
        const links = subjects.flatMap(s => 
          semesterIds.map((sid: string) => ({
            subject_id: s.id,
            semester_id: sid,
          }))
        )
        await supabaseAdmin.from('subject_semesters').insert(links)
      }
    }

    return NextResponse.json(subjects, { status: 201 })
  } catch (error) {
    console.error('Subject POST error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    }, { status: 500 })
  }
}

// PATCH /api/academic/subjects - Update a subject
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
      return NextResponse.json({ error: 'Missing subject ID' }, { status: 400 })
    }

    // Check if subject belongs to user's department (for non-super_admin)
    if (profile.role !== 'super_admin') {
      const { data: subject } = await supabaseAdmin
        .from('subjects')
        .select('department_id')
        .eq('id', body.id)
        .single()

      if (subject?.department_id !== profile.department_id) {
        return NextResponse.json({ error: 'Cannot modify subjects from other departments' }, { status: 403 })
      }
    }

    const updateData: Record<string, unknown> = {}
    if (body.code !== undefined) updateData.code = body.code
    if (body.name !== undefined) updateData.name = body.name
    if (body.description !== undefined) updateData.description = body.description
    if (body.credits !== undefined) updateData.credits = body.credits
    if (body.type !== undefined) updateData.type = body.type
    if (body.target_year !== undefined) updateData.target_year = body.target_year
    if (body.hours_per_week !== undefined) updateData.hours_per_week = body.hours_per_week
    if (body.is_active !== undefined) updateData.is_active = body.is_active

    const { data: subject, error } = await supabaseAdmin
      .from('subjects')
      .update(updateData)
      .eq('id', body.id)
      .select()
      .single()

    if (error) {
      console.error('Subject update error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Handle semester relations if provided
    if (body.semester_ids !== undefined) {
      // Delete existing links
      await supabaseAdmin.from('subject_semesters').delete().eq('subject_id', body.id)
      // Insert new links
      if (body.semester_ids.length > 0) {
        const semesterLinks = body.semester_ids.map((sid: string) => ({
          subject_id: body.id,
          semester_id: sid,
        }))
        await supabaseAdmin.from('subject_semesters').insert(semesterLinks)
      }
    }

    // Handle batch relations if provided
    if (body.batch_ids !== undefined) {
      await supabaseAdmin.from('subject_batches').delete().eq('subject_id', body.id)
      if (body.batch_ids.length > 0) {
        const batchLinks = body.batch_ids.map((bid: string) => ({
          subject_id: body.id,
          batch_id: bid,
        }))
        await supabaseAdmin.from('subject_batches').insert(batchLinks)
      }
    }

    // Handle lecturer relations if provided
    if (body.lecturers !== undefined) {
      await supabaseAdmin.from('subject_lecturers').delete().eq('subject_id', body.id)
      if (body.lecturers.length > 0) {
        const lecturerLinks = body.lecturers.map((l: { user_id: string; is_coordinator?: boolean }) => ({
          subject_id: body.id,
          user_id: l.user_id,
          is_coordinator: l.is_coordinator || false,
        }))
        await supabaseAdmin.from('subject_lecturers').insert(lecturerLinks)
      }
    }

    return NextResponse.json(subject)
  } catch (error) {
    console.error('Subject PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/academic/subjects - Soft delete a subject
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
    const subjectId = searchParams.get('id')

    if (!subjectId) {
      return NextResponse.json({ error: 'Missing subject ID' }, { status: 400 })
    }

    // Check if subject belongs to user's department (for non-super_admin)
    if (profile.role !== 'super_admin') {
      const { data: subject } = await supabaseAdmin
        .from('subjects')
        .select('department_id')
        .eq('id', subjectId)
        .single()

      if (subject?.department_id !== profile.department_id) {
        return NextResponse.json({ error: 'Cannot delete subjects from other departments' }, { status: 403 })
      }
    }

    // Soft delete by setting is_active to false
    const { error } = await supabaseAdmin
      .from('subjects')
      .update({ is_active: false })
      .eq('id', subjectId)

    if (error) {
      console.error('Subject delete error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Subject DELETE error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
