import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendEmail, taskAssignmentEmail, taskReminderEmail } from '@/lib/email/resend'
import type { Database } from '@/lib/types/database'

type NotificationType = Database['public']['Enums']['notification_type']

interface NotificationData {
  userId: string
  type: NotificationType
  title: string
  message: string
  taskId?: string
  actorId?: string
  actionUrl?: string
}

/**
 * Create a notification record in the database
 */
export async function createNotification(data: NotificationData) {
  const { error } = await supabaseAdmin
    .from('notifications')
    .insert({
      user_id: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      task_id: data.taskId,
      actor_id: data.actorId,
      action_url: data.actionUrl,
      is_read: false,
    })

  if (error) {
    console.error('Failed to create notification:', error)
    throw error
  }
}

/**
 * Send task assignment notification (in-app + email)
 */
export async function notifyTaskAssignment(data: {
  assigneeId: string
  assigneeName: string
  assigneeEmail: string
  taskId: string
  taskTitle: string
  taskDescription?: string
  dueDate: string
  assignedByName: string
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const taskUrl = `${appUrl}/dashboard/tasks/${data.taskId}`

  // Create in-app notification
  await createNotification({
    userId: data.assigneeId,
    type: 'assignment',
    title: 'New Task Assigned',
    message: `${data.assignedByName} assigned you: "${data.taskTitle}"`,
    taskId: data.taskId,
    actionUrl: taskUrl,
  })

  // Send email notification
  await sendEmail({
    to: data.assigneeEmail,
    subject: `New Task: ${data.taskTitle}`,
    html: taskAssignmentEmail({
      recipientName: data.assigneeName,
      taskTitle: data.taskTitle,
      taskDescription: data.taskDescription,
      dueDate: data.dueDate,
      assignedBy: data.assignedByName,
      taskUrl,
    }),
  })
}

/**
 * Send task reminder notification (in-app + email)
 */
export async function notifyTaskReminder(data: {
  userId: string
  userName: string
  userEmail: string
  taskId: string
  taskTitle: string
  dueDate: string
  daysUntilDue: number
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const taskUrl = `${appUrl}/dashboard/tasks/${data.taskId}`

  const title = data.daysUntilDue <= 0 
    ? 'Task Overdue!'
    : `Task Due in ${data.daysUntilDue} Day${data.daysUntilDue === 1 ? '' : 's'}`

  // Create in-app notification
  await createNotification({
    userId: data.userId,
    type: 'deadline',
    title,
    message: `"${data.taskTitle}" is due ${data.daysUntilDue <= 0 ? 'now' : `on ${data.dueDate}`}`,
    taskId: data.taskId,
    actionUrl: taskUrl,
  })

  // Send email notification
  await sendEmail({
    to: data.userEmail,
    subject: `${title}: ${data.taskTitle}`,
    html: taskReminderEmail({
      recipientName: data.userName,
      taskTitle: data.taskTitle,
      dueDate: data.dueDate,
      daysUntilDue: data.daysUntilDue,
      taskUrl,
    }),
  })
}

/**
 * Mark notifications as read
 */
export async function markNotificationsAsRead(notificationIds: string[]) {
  const { error } = await supabaseAdmin
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .in('id', notificationIds)

  if (error) {
    console.error('Failed to mark notifications as read:', error)
    throw error
  }
}

/**
 * Get unread notification count for a user
 */
export async function getUnreadCount(userId: string): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false)

  if (error) {
    console.error('Failed to get unread count:', error)
    return 0
  }

  return count || 0
}
