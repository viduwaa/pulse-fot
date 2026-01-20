import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

interface SavedReport {
  id: string
  name: string
  description: string | null
  report_type: string
  filters: Record<string, unknown>
  created_at: string
  updated_at: string
  is_public: boolean
}

interface CreateSavedReportBody {
  name: string
  description?: string
  report_type: string
  filters: Record<string, unknown>
  is_public?: boolean
}

// GET /api/reports/saved - List saved reports
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role, department_id')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Get user's own saved reports + public reports
    const { data: reports, error } = await supabaseAdmin
      .from('saved_reports')
      .select('*')
      .or(`created_by.eq.${user.id},is_public.eq.true`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Saved reports fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(reports || [])
  } catch (error) {
    console.error('Saved reports API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/reports/saved - Create a saved report
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    // Only admins can save reports
    if (!['super_admin', 'admin', 'project_leader'].includes(profile.role)) {
      return NextResponse.json(
        { error: 'Access denied. Saving reports requires admin privileges.' },
        { status: 403 }
      )
    }

    const body: CreateSavedReportBody = await request.json()

    if (!body.name || !body.report_type || !body.filters) {
      return NextResponse.json(
        { error: 'name, report_type, and filters are required' },
        { status: 400 }
      )
    }

    console.log('[SavedReports] Creating report:', body.name, 'for user:', user.id)

    const { data: newReport, error } = await supabaseAdmin
      .from('saved_reports')
      .insert({
        name: body.name,
        description: body.description || null,
        report_type: body.report_type,
        filters: JSON.parse(JSON.stringify(body.filters)),
        is_public: body.is_public || false,
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('[SavedReports] Create report error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log('[SavedReports] Report created successfully:', newReport.id)

    return NextResponse.json(newReport, { status: 201 })
  } catch (error) {
    console.error('Create saved report API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/reports/saved - Delete a saved report
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const reportId = searchParams.get('id')

    if (!reportId) {
      return NextResponse.json(
        { error: 'Report ID is required' },
        { status: 400 }
      )
    }

    // Check if user owns the report
    const { data: existingReport } = await supabaseAdmin
      .from('saved_reports')
      .select('id, created_by')
      .eq('id', reportId)
      .single()

    if (!existingReport) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }

    if (existingReport.created_by !== user.id) {
      // Check if super_admin
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'super_admin') {
        return NextResponse.json(
          { error: 'You can only delete your own reports' },
          { status: 403 }
        )
      }
    }

    // Hard delete (saved_reports table doesn't have deleted_at column)
    const { error } = await supabaseAdmin
      .from('saved_reports')
      .delete()
      .eq('id', reportId)

    if (error) {
      console.error('Delete saved report error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete saved report API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
