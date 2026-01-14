/**
 * Email service using Resend
 * 
 * Setup:
 * 1. Create an account at https://resend.com
 * 2. Get your API key
 * 3. Add RESEND_API_KEY to your .env.local
 * 4. Verify your domain (for production)
 */

// Uncomment when you have Resend installed: pnpm add resend
// import { Resend } from 'resend'

// const resend = new Resend(process.env.RESEND_API_KEY)

interface SendEmailOptions {
  to: string | string[]
  subject: string
  html: string
  from?: string
}

interface EmailResult {
  success: boolean
  id?: string
  error?: string
}

/**
 * Send an email using Resend
 * For development, this logs to console instead of sending
 */
export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  const { to, subject, html, from = 'PULSE <noreply@pulse.example.com>' } = options

  // Development mode - just log
  if (process.env.NODE_ENV === 'development') {
    console.log('📧 Email would be sent:')
    console.log(`  To: ${Array.isArray(to) ? to.join(', ') : to}`)
    console.log(`  Subject: ${subject}`)
    console.log(`  From: ${from}`)
    return { success: true, id: 'dev-mode' }
  }

  // Production mode - use Resend
  // Uncomment when Resend is installed
  /*
  try {
    const { data, error } = await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    })

    if (error) {
      console.error('Email send error:', error)
      return { success: false, error: error.message }
    }

    return { success: true, id: data?.id }
  } catch (error) {
    console.error('Email service error:', error)
    return { success: false, error: 'Failed to send email' }
  }
  */

  return { success: true, id: 'placeholder' }
}

// ============================================
// Email Templates
// ============================================

export function taskAssignmentEmail(data: {
  recipientName: string
  taskTitle: string
  taskDescription?: string
  dueDate: string
  assignedBy: string
  taskUrl: string
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Task Assignment</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">PULSE</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0;">University Task Management</p>
      </div>
      
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
        <h2 style="color: #1f2937; margin-top: 0;">New Task Assigned</h2>
        
        <p>Hello ${data.recipientName},</p>
        
        <p>${data.assignedBy} has assigned you a new task:</p>
        
        <div style="background: white; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <h3 style="margin: 0 0 10px 0; color: #1f2937;">${data.taskTitle}</h3>
          ${data.taskDescription ? `<p style="color: #6b7280; margin: 0 0 10px 0;">${data.taskDescription}</p>` : ''}
          <p style="color: #ef4444; font-weight: 500; margin: 0;">
            📅 Due: ${data.dueDate}
          </p>
        </div>
        
        <a href="${data.taskUrl}" style="display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
          View Task
        </a>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          This is an automated notification from PULSE. Please do not reply to this email.
        </p>
      </div>
    </body>
    </html>
  `
}

export function taskReminderEmail(data: {
  recipientName: string
  taskTitle: string
  dueDate: string
  daysUntilDue: number
  taskUrl: string
}): string {
  const urgencyColor = data.daysUntilDue <= 1 ? '#ef4444' : data.daysUntilDue <= 3 ? '#f59e0b' : '#667eea'
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Task Reminder</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: ${urgencyColor}; padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">PULSE</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0;">Task Reminder</p>
      </div>
      
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
        <h2 style="color: #1f2937; margin-top: 0;">
          ⏰ ${data.daysUntilDue <= 0 ? 'Task Overdue!' : `Task Due in ${data.daysUntilDue} Day${data.daysUntilDue === 1 ? '' : 's'}`}
        </h2>
        
        <p>Hello ${data.recipientName},</p>
        
        <p>This is a reminder about your upcoming task:</p>
        
        <div style="background: white; border-left: 4px solid ${urgencyColor}; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <h3 style="margin: 0 0 10px 0; color: #1f2937;">${data.taskTitle}</h3>
          <p style="color: ${urgencyColor}; font-weight: 500; margin: 0;">
            📅 Due: ${data.dueDate}
          </p>
        </div>
        
        <a href="${data.taskUrl}" style="display: inline-block; background: ${urgencyColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500;">
          View Task
        </a>
      </div>
    </body>
    </html>
  `
}

export function passwordResetEmail(data: {
  recipientName: string
  resetUrl: string
}): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Reset Your Password</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; border-radius: 8px 8px 0 0;">
        <h1 style="color: white; margin: 0;">PULSE</h1>
      </div>
      
      <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px;">
        <h2 style="color: #1f2937; margin-top: 0;">Reset Your Password</h2>
        
        <p>Hello ${data.recipientName},</p>
        
        <p>We received a request to reset your password. Click the button below to create a new password:</p>
        
        <a href="${data.resetUrl}" style="display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; margin: 20px 0;">
          Reset Password
        </a>
        
        <p style="color: #6b7280; font-size: 14px;">
          This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
        </p>
      </div>
    </body>
    </html>
  `
}
