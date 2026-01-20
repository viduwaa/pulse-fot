import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

// POST /api/cron/kpi-snapshot - Generate daily KPI snapshots
// This should be called by a cron job (e.g., Vercel Cron) daily
export async function POST(request: Request) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const today = new Date().toISOString().split('T')[0]

    // Get all departments
    const { data: departments } = await supabaseAdmin
      .from('departments')
      .select('id, name')

    if (!departments) {
      return NextResponse.json({ error: 'No departments found' }, { status: 404 })
    }

    const snapshots = []

    // Generate snapshot for each department
    for (const dept of departments) {
      const snapshot = await generateDepartmentSnapshot(dept.id, today)
      if (snapshot) snapshots.push(snapshot)
    }

    // Generate faculty-wide snapshot (null department_id)
    const facultySnapshot = await generateFacultySnapshot(today)
    if (facultySnapshot) snapshots.push(facultySnapshot)

    // Upsert snapshots (update if exists for today, insert if not)
    for (const snapshot of snapshots) {
      const { error } = await supabaseAdmin
        .from('kpi_snapshots')
        .upsert(snapshot, {
          onConflict: 'snapshot_date,department_id',
          ignoreDuplicates: false,
        })

      if (error) {
        console.error('Error upserting snapshot:', error)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Generated ${snapshots.length} KPI snapshots for ${today}`,
      snapshots: snapshots.length,
    })
  } catch (error) {
    console.error('KPI Snapshot cron error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function generateDepartmentSnapshot(
  departmentId: string,
  snapshotDate: string
) {
  // Get task counts by status for this department
  const { data: tasks } = await supabaseAdmin
    .from('tasks')
    .select('id, status, due_date, completed_at, created_at')
    .eq('department_id', departmentId)
    .is('deleted_at', null)

  if (!tasks) return null

  const totalTasks = tasks.length
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length
  const completedTasks = tasks.filter((t) => t.status === 'completed').length
  const overdueTasks = tasks.filter((t) => t.status === 'overdue').length
  const cancelledTasks = tasks.filter((t) => t.status === 'cancelled').length

  // Calculate completion rate
  const completionRate =
    totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  // Calculate on-time completion rate
  const completedOnTime = tasks.filter(
    (t) =>
      t.status === 'completed' &&
      t.completed_at &&
      t.due_date &&
      new Date(t.completed_at) <= new Date(t.due_date)
  ).length
  const onTimeRate =
    completedTasks > 0 ? (completedOnTime / completedTasks) * 100 : 0

  // Calculate average completion time (in hours)
  const completedWithTimes = tasks.filter(
    (t) => t.status === 'completed' && t.completed_at && t.created_at
  )
  const avgCompletionTime =
    completedWithTimes.length > 0
      ? completedWithTimes.reduce((sum, t) => {
          const created = new Date(t.created_at!).getTime()
          const completed = new Date(t.completed_at!).getTime()
          return sum + (completed - created) / (1000 * 60 * 60)
        }, 0) / completedWithTimes.length
      : 0

  // Get user counts for this department
  const { count: totalUsers } = await supabaseAdmin
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('department_id', departmentId)
    .is('deleted_at', null)

  const { count: activeUsers } = await supabaseAdmin
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('department_id', departmentId)
    .eq('is_active', true)
    .is('deleted_at', null)

  const avgTasksPerUser =
    (activeUsers || 0) > 0 ? totalTasks / (activeUsers || 1) : 0

  return {
    snapshot_date: snapshotDate,
    department_id: departmentId,
    total_tasks: totalTasks,
    pending_tasks: pendingTasks,
    in_progress_tasks: inProgressTasks,
    completed_tasks: completedTasks,
    overdue_tasks: overdueTasks,
    cancelled_tasks: cancelledTasks,
    completion_rate: Math.round(completionRate * 100) / 100,
    avg_completion_time_hours: Math.round(avgCompletionTime * 100) / 100,
    on_time_completion_rate: Math.round(onTimeRate * 100) / 100,
    total_users: totalUsers || 0,
    active_users: activeUsers || 0,
    avg_tasks_per_user: Math.round(avgTasksPerUser * 100) / 100,
  }
}

async function generateFacultySnapshot(snapshotDate: string) {
  // Get all tasks across all departments
  const { data: tasks } = await supabaseAdmin
    .from('tasks')
    .select('id, status, due_date, completed_at, created_at')
    .is('deleted_at', null)

  if (!tasks) return null

  const totalTasks = tasks.length
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length
  const completedTasks = tasks.filter((t) => t.status === 'completed').length
  const overdueTasks = tasks.filter((t) => t.status === 'overdue').length
  const cancelledTasks = tasks.filter((t) => t.status === 'cancelled').length

  const completionRate =
    totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

  const completedOnTime = tasks.filter(
    (t) =>
      t.status === 'completed' &&
      t.completed_at &&
      t.due_date &&
      new Date(t.completed_at) <= new Date(t.due_date)
  ).length
  const onTimeRate =
    completedTasks > 0 ? (completedOnTime / completedTasks) * 100 : 0

  const completedWithTimes = tasks.filter(
    (t) => t.status === 'completed' && t.completed_at && t.created_at
  )
  const avgCompletionTime =
    completedWithTimes.length > 0
      ? completedWithTimes.reduce((sum, t) => {
          const created = new Date(t.created_at!).getTime()
          const completed = new Date(t.completed_at!).getTime()
          return sum + (completed - created) / (1000 * 60 * 60)
        }, 0) / completedWithTimes.length
      : 0

  const { count: totalUsers } = await supabaseAdmin
    .from('users')
    .select('*', { count: 'exact', head: true })
    .is('deleted_at', null)

  const { count: activeUsers } = await supabaseAdmin
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true)
    .is('deleted_at', null)

  const avgTasksPerUser =
    (activeUsers || 0) > 0 ? totalTasks / (activeUsers || 1) : 0

  return {
    snapshot_date: snapshotDate,
    department_id: null, // Faculty-wide
    total_tasks: totalTasks,
    pending_tasks: pendingTasks,
    in_progress_tasks: inProgressTasks,
    completed_tasks: completedTasks,
    overdue_tasks: overdueTasks,
    cancelled_tasks: cancelledTasks,
    completion_rate: Math.round(completionRate * 100) / 100,
    avg_completion_time_hours: Math.round(avgCompletionTime * 100) / 100,
    on_time_completion_rate: Math.round(onTimeRate * 100) / 100,
    total_users: totalUsers || 0,
    active_users: activeUsers || 0,
    avg_tasks_per_user: Math.round(avgTasksPerUser * 100) / 100,
  }
}

// GET endpoint to manually trigger or check status
export async function GET() {
  try {
    // Get the latest snapshot date
    const { data: latestSnapshot } = await supabaseAdmin
      .from('kpi_snapshots')
      .select('snapshot_date')
      .order('snapshot_date', { ascending: false })
      .limit(1)
      .single()

    return NextResponse.json({
      status: 'ready',
      lastSnapshot: latestSnapshot?.snapshot_date || null,
      message: 'POST to this endpoint to generate new snapshots',
    })
  } catch (error) {
    return NextResponse.json({
      status: 'ready',
      lastSnapshot: null,
      message: 'POST to this endpoint to generate new snapshots',
    })
  }
}
