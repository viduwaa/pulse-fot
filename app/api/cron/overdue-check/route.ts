import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

/**
 * Cron job to mark overdue tasks
 * 
 * Configure in vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/overdue-check",
 *     "schedule": "0 * * * *"
 *   }]
 * }
 */
export async function GET(request: Request) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const now = new Date().toISOString()

    // Mark tasks as overdue
    const { data: updatedTasks, error } = await supabaseAdmin
      .from('tasks')
      .update({ status: 'overdue' })
      .in('status', ['pending', 'in_progress'])
      .lt('due_date', now)
      .is('deleted_at', null)
      .select('id')

    if (error) {
      console.error('Failed to update overdue tasks:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log activity for each overdue task
    // Note: In production, you might want to batch this or use a trigger
    const overdueCount = updatedTasks?.length || 0

    console.log(`Marked ${overdueCount} tasks as overdue`)

    return NextResponse.json({
      success: true,
      overdueCount,
      taskIds: updatedTasks?.map(t => t.id) || [],
    })
  } catch (error) {
    console.error('Overdue check cron error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
