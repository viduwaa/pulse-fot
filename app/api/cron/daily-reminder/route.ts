import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { notifyTaskReminder } from '@/lib/notifications/service'

/**
 * Cron job to send daily reminders for tasks due soon
 * 
 * Configure in vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/cron/daily-reminder",
 *     "schedule": "0 8 * * *"
 *   }]
 * }
 */
export async function GET(request: Request) {
  try {
    // Verify cron secret (Vercel adds this header)
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    // Only allow from Vercel cron or with valid secret
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const threeDays = new Date(today)
    threeDays.setDate(threeDays.getDate() + 3)

    // Find tasks due in next 3 days
    const { data: tasks, error } = await supabaseAdmin
      .from('tasks')
      .select(`
        id,
        title,
        due_date,
        assignees:task_assignees(
          user:users!user_id(id, first_name, last_name, email)
        )
      `)
      .in('status', ['pending', 'in_progress'])
      .gte('due_date', today.toISOString())
      .lte('due_date', threeDays.toISOString())
      .is('deleted_at', null)

    if (error) {
      console.error('Failed to fetch tasks:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    let notificationsSent = 0

    for (const task of tasks || []) {
      const dueDate = new Date(task.due_date)
      const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

      for (const assignee of task.assignees || []) {
        const user = assignee.user
        if (!user) continue

        await notifyTaskReminder({
          userId: user.id,
          userName: `${user.first_name} ${user.last_name}`,
          userEmail: user.email,
          taskId: task.id,
          taskTitle: task.title,
          dueDate: dueDate.toLocaleDateString(),
          daysUntilDue,
        })

        notificationsSent++
      }
    }

    return NextResponse.json({
      success: true,
      tasksProcessed: tasks?.length || 0,
      notificationsSent,
    })
  } catch (error) {
    console.error('Daily reminder cron error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
