/**
 * Email service using Brevo (formerly Sendinblue)
 * 
 * Setup:
 * 1. Create an account at https://brevo.com
 * 2. Get your API key from Settings > SMTP & API > API Keys
 * 3. Add BREVO_API_KEY to your .env.local
 * 4. Verify your sender email/domain (for production)
 */

import * as Brevo from '@getbrevo/brevo'

// Initialize Brevo API client
const apiInstance = new Brevo.TransactionalEmailsApi()
apiInstance.setApiKey(
  Brevo.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY || ''
)

interface SendEmailOptions {
  to: string | string[]
  toName?: string
  subject: string
  html: string
  from?: string
  fromName?: string
}

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Send an email using Brevo Transactional API
 */
export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  const {
    to,
    toName,
    subject,
    html,
    from = process.env.BREVO_SENDER_EMAIL || 'noreply@pulse.tec.rjt.ac.lk',
    fromName = 'PULSE - Faculty of Technology'
  } = options

  // Development mode - just log
  if (process.env.NODE_ENV === 'development' && !process.env.BREVO_API_KEY) {
    console.log('📧 Email would be sent (dev mode):')
    console.log(`  To: ${Array.isArray(to) ? to.join(', ') : to}`)
    console.log(`  Subject: ${subject}`)
    console.log(`  From: ${fromName} <${from}>`)
    return { success: true, messageId: 'dev-mode' }
  }

  // Validate API key
  if (!process.env.BREVO_API_KEY) {
    console.error('BREVO_API_KEY is not set')
    return { success: false, error: 'Email service not configured' }
  }

  try {
    const sendSmtpEmail = new Brevo.SendSmtpEmail()
    
    // Set sender
    sendSmtpEmail.sender = { email: from, name: fromName }
    
    // Set recipients
    const recipients = Array.isArray(to) ? to : [to]
    sendSmtpEmail.to = recipients.map((email, index) => ({
      email,
      name: index === 0 && toName ? toName : undefined
    }))
    
    // Set email content
    sendSmtpEmail.subject = subject
    sendSmtpEmail.htmlContent = html
    
    // Send the email
    const response = await apiInstance.sendTransacEmail(sendSmtpEmail)
    
    console.log('📧 Email sent successfully:', response.body)
    
    return {
      success: true,
      messageId: (response.body as { messageId?: string })?.messageId
    }
  } catch (error) {
    console.error('Brevo email error:', error)
    
    const errorMessage = error instanceof Error ? error.message : 'Failed to send email'
    return { success: false, error: errorMessage }
  }
}

// ============================================
// Email Templates - Password Reset
// ============================================

export function passwordResetEmail(data: {
  recipientName: string
  resetUrl: string
  expiresIn?: string
}): { subject: string; html: string } {
  const expiresIn = data.expiresIn || '1 hour'
  
  return {
    subject: 'Reset Your Password - PULSE',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reset Your Password</title>
</head>
<body style="font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1d23; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f4f4f5;">
  <!-- Header -->
  <div style="background: #1a1d23; padding: 32px 24px; text-align: center;">
    <h1 style="color: #14b8a6; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; font-family: 'Sora', 'DM Sans', sans-serif;">
      ⚡ PULSE
    </h1>
    <p style="color: rgba(255,255,255,0.7); margin: 8px 0 0 0; font-size: 14px;">
      Faculty of Technology
    </p>
  </div>
  
  <!-- Content -->
  <div style="background: white; padding: 40px 32px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
    <h2 style="color: #1a1d23; margin: 0 0 16px 0; font-size: 22px; font-weight: 600; font-family: 'Sora', 'DM Sans', sans-serif;">
      Reset Your Password
    </h2>
    
    <p style="color: #52525b; margin: 0 0 24px 0;">
      Hello <strong>${data.recipientName}</strong>,
    </p>
    
    <p style="color: #52525b; margin: 0 0 24px 0;">
      We received a request to reset your password for your PULSE account. Click the button below to create a new password:
    </p>
    
    <!-- CTA Button -->
    <div style="text-align: center; margin: 32px 0;">
      <a href="${data.resetUrl}" 
         style="display: inline-block; background: #14b8a6; color: #1a1d23; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
        Reset Password
      </a>
    </div>
    
    <!-- Alternative Link -->
    <p style="color: #71717a; font-size: 13px; margin: 24px 0 16px 0;">
      If the button doesn't work, copy and paste this link into your browser:
    </p>
    <p style="background: #f4f4f5; padding: 12px; border-radius: 6px; word-break: break-all; font-size: 12px; color: #14b8a6; margin: 0 0 24px 0;">
      ${data.resetUrl}
    </p>
    
    <!-- Warning -->
    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 0 6px 6px 0; margin: 24px 0;">
      <p style="color: #92400e; margin: 0; font-size: 13px;">
        <strong>⚠️ Security Notice:</strong> This link will expire in <strong>${expiresIn}</strong>. 
        If you didn't request a password reset, please ignore this email or contact IT support if you're concerned.
      </p>
    </div>
    
    <!-- Footer -->
    <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 32px 0 24px 0;">
    
    <p style="color: #a1a1aa; font-size: 12px; margin: 0; text-align: center;">
      This is an automated message from PULSE - Work Progress Tracking System.<br>
      Faculty of Technology, Rajarata University of Sri Lanka
    </p>
  </div>
</body>
</html>
    `
  }
}

// ============================================
// Other Email Templates
// ============================================

export function taskAssignmentEmail(data: {
  recipientName: string
  taskTitle: string
  taskDescription?: string
  dueDate: string
  assignedBy: string
  taskUrl: string
}): { subject: string; html: string } {
  return {
    subject: `New Task Assigned: ${data.taskTitle}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>New Task Assignment</title>
</head>
<body style="font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1d23; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f4f4f5;">
  <div style="background: #1a1d23; padding: 24px; text-align: center;">
    <h1 style="color: #14b8a6; margin: 0; font-size: 24px; font-family: 'Sora', 'DM Sans', sans-serif;">⚡ PULSE</h1>
    <p style="color: rgba(255,255,255,0.7); margin: 4px 0 0 0; font-size: 13px;">Task Management</p>
  </div>
  
  <div style="background: white; padding: 32px 24px; border-radius: 0 0 8px 8px;">
    <h2 style="color: #1a1d23; margin: 0 0 16px 0; font-size: 20px; font-family: 'Sora', 'DM Sans', sans-serif;">New Task Assigned</h2>
    
    <p style="color: #52525b;">Hello <strong>${data.recipientName}</strong>,</p>
    
    <p style="color: #52525b;">${data.assignedBy} has assigned you a new task:</p>
    
    <div style="background: #f8fafc; border-left: 4px solid #14b8a6; padding: 16px; margin: 20px 0; border-radius: 0 8px 8px 0;">
      <h3 style="margin: 0 0 8px 0; color: #1a1d23; font-family: 'Sora', 'DM Sans', sans-serif;">${data.taskTitle}</h3>
      ${data.taskDescription ? `<p style="color: #64748b; margin: 0 0 8px 0; font-size: 14px;">${data.taskDescription}</p>` : ''}
      <p style="color: #dc2626; font-weight: 600; margin: 0; font-size: 14px;">
        📅 Due: ${data.dueDate}
      </p>
    </div>
    
    <div style="text-align: center; margin: 24px 0;">
      <a href="${data.taskUrl}" style="display: inline-block; background: #14b8a6; color: #1a1d23; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
        View Task
      </a>
    </div>
  </div>
</body>
</html>
    `
  }
}

export function taskReminderEmail(data: {
  recipientName: string
  taskTitle: string
  dueDate: string
  daysUntilDue: number
  taskUrl: string
}): { subject: string; html: string } {
  const isOverdue = data.daysUntilDue <= 0
  const urgencyColor = isOverdue ? '#dc2626' : data.daysUntilDue <= 1 ? '#dc2626' : data.daysUntilDue <= 3 ? '#f59e0b' : '#14b8a6'
  
  return {
    subject: isOverdue ? `⚠️ Task Overdue: ${data.taskTitle}` : `Task Reminder: ${data.taskTitle}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Task Reminder</title>
</head>
<body style="font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1d23; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f4f4f5;">
  <div style="background: ${isOverdue ? '#dc2626' : '#1a1d23'}; padding: 24px; text-align: center;">
    <h1 style="color: ${isOverdue ? 'white' : '#14b8a6'}; margin: 0; font-size: 24px; font-family: 'Sora', 'DM Sans', sans-serif;">⚡ PULSE</h1>
    <p style="color: rgba(255,255,255,0.7); margin: 4px 0 0 0; font-size: 13px;">Task Reminder</p>
  </div>
  
  <div style="background: white; padding: 32px 24px; border-radius: 0 0 8px 8px;">
    <h2 style="color: #1a1d23; margin: 0 0 16px 0; font-size: 20px; font-family: 'Sora', 'DM Sans', sans-serif;">
      ⏰ ${isOverdue ? 'Task Overdue!' : `Task Due in ${data.daysUntilDue} Day${data.daysUntilDue === 1 ? '' : 's'}`}
    </h2>
    
    <p style="color: #52525b;">Hello <strong>${data.recipientName}</strong>,</p>
    
    <p style="color: #52525b;">This is a reminder about your ${isOverdue ? 'overdue' : 'upcoming'} task:</p>
    
    <div style="background: #f8fafc; border-left: 4px solid ${urgencyColor}; padding: 16px; margin: 20px 0; border-radius: 0 8px 8px 0;">
      <h3 style="margin: 0 0 8px 0; color: #1a1d23; font-family: 'Sora', 'DM Sans', sans-serif;">${data.taskTitle}</h3>
      <p style="color: ${urgencyColor}; font-weight: 600; margin: 0; font-size: 14px;">
        📅 Due: ${data.dueDate}
      </p>
    </div>
    
    <div style="text-align: center; margin: 24px 0;">
      <a href="${data.taskUrl}" style="display: inline-block; background: ${isOverdue ? '#dc2626' : '#14b8a6'}; color: ${isOverdue ? 'white' : '#1a1d23'}; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">
        View Task
      </a>
    </div>
  </div>
</body>
</html>
    `
  }
}

// ============================================
// Welcome Email with Credentials
// ============================================

export function welcomeCredentialsEmail(data: {
  recipientName: string
  email: string
  tempPassword: string
  role: string
  department: string
  loginUrl: string
}): { subject: string; html: string } {
  return {
    subject: 'Welcome to PULSE - Your Account Credentials',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to PULSE</title>
</head>
<body style="font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1d23; max-width: 600px; margin: 0 auto; padding: 0; background-color: #f4f4f5;">
  <!-- Header -->
  <div style="background: #1a1d23; padding: 32px 24px; text-align: center;">
    <h1 style="color: #14b8a6; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; font-family: 'Sora', 'DM Sans', sans-serif;">
      ⚡ PULSE
    </h1>
    <p style="color: rgba(255,255,255,0.7); margin: 8px 0 0 0; font-size: 14px;">
      Faculty of Technology
    </p>
  </div>
  
  <!-- Content -->
  <div style="background: white; padding: 40px 32px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
    <h2 style="color: #1a1d23; margin: 0 0 16px 0; font-size: 22px; font-weight: 600; font-family: 'Sora', 'DM Sans', sans-serif;">
      Welcome to PULSE! 🎉
    </h2>
    
    <p style="color: #52525b; margin: 0 0 24px 0;">
      Hello <strong>${data.recipientName}</strong>,
    </p>
    
    <p style="color: #52525b; margin: 0 0 24px 0;">
      Your account has been created for the PULSE Work Progress Tracking System. 
      You have been assigned the role of <strong>${data.role}</strong> in the <strong>${data.department}</strong> department.
    </p>
    
    <!-- Credentials Box -->
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin: 24px 0;">
      <h3 style="margin: 0 0 16px 0; color: #1a1d23; font-size: 16px; font-weight: 600; font-family: 'Sora', 'DM Sans', sans-serif;">
        🔐 Your Login Credentials
      </h3>
      
      <div style="margin-bottom: 12px;">
        <p style="color: #64748b; margin: 0 0 4px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Email Address</p>
        <p style="color: #1a1d23; margin: 0; font-size: 16px; font-weight: 600; font-family: 'Courier New', monospace; background: #e2e8f0; padding: 8px 12px; border-radius: 6px;">
          ${data.email}
        </p>
      </div>
      
      <div>
        <p style="color: #64748b; margin: 0 0 4px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Temporary Password</p>
        <p style="color: #1a1d23; margin: 0; font-size: 16px; font-weight: 600; font-family: 'Courier New', monospace; background: #e2e8f0; padding: 8px 12px; border-radius: 6px;">
          ${data.tempPassword}
        </p>
      </div>
    </div>
    
    <!-- CTA Button -->
    <div style="text-align: center; margin: 32px 0;">
      <a href="${data.loginUrl}" 
         style="display: inline-block; background: #14b8a6; color: #1a1d23; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
        Login to PULSE
      </a>
    </div>
    
    <!-- Security Warning -->
    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 0 6px 6px 0; margin: 24px 0;">
      <p style="color: #92400e; margin: 0; font-size: 13px;">
        <strong>⚠️ Security Notice:</strong> Please change your password immediately after your first login. 
        Do not share these credentials with anyone.
      </p>
    </div>
    
    <!-- Footer -->
    <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 32px 0 24px 0;">
    
    <p style="color: #a1a1aa; font-size: 12px; margin: 0; text-align: center;">
      This is an automated message from PULSE - Work Progress Tracking System.<br>
      Faculty of Technology, Rajarata University of Sri Lanka
    </p>
  </div>
</body>
</html>
    `
  }
}
