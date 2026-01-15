import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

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
        display_order,
        templates:task_templates(
          id,
          name,
          description,
          default_priority,
          estimated_hours,
          subtasks:template_subtasks(
            id,
            title,
            description,
            due_offset_days,
            order_index
          )
        )
      `)
      .eq('is_active', true)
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
