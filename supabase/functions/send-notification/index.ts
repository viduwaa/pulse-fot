// Supabase Edge Function: send-notification
// Sends email notifications via Brevo API
// Triggered by database webhooks or cron jobs

import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const BREVO_API_KEY = Deno.env.get("BREVO_API_KEY") || ""
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || ""
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") || "noreply@pulse-fot.edu.lk"
const FROM_NAME = Deno.env.get("FROM_NAME") || "PULSE - Faculty of Technology"
const APP_URL = Deno.env.get("APP_URL") || "https://pulse-fot.vercel.app"

interface NotificationPayload {
  notificationId?: string
  userId?: string
  type?: string
  title?: string
  message?: string
  taskId?: string
  action?: 'process_pending' | 'send_single'
}

interface BrevoEmailPayload {
  sender: { name: string; email: string }
  to: { email: string; name: string }[]
  subject: string
  htmlContent: string
}

async function sendBrevoEmail(payload: BrevoEmailPayload): Promise<boolean> {
  if (!BREVO_API_KEY) {
    console.error("BREVO_API_KEY not configured")
    return false
  }
  
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const error = await response.text()
      console.error("Brevo API error:", error)
      return false
    }

    console.log("Email sent successfully to:", payload.to[0]?.email)
    return true
  } catch (error) {
    console.error("Failed to send email:", error)
    return false
  }
}

function getNotificationIcon(type: string): string {
  switch (type) {
    case 'assignment': return '📋'
    case 'task_completed': return '✅'
    case 'deadline': return '⏰'
    case 'task_overdue': return '🚨'
    case 'comment': return '💬'
    case 'mention': return '👋'
    default: return '🔔'
  }
}

function getNotificationColor(type: string): string {
  switch (type) {
    case 'assignment': return '#6366f1'  // Indigo
    case 'task_completed': return '#10b981'  // Green
    case 'deadline': return '#f59e0b'  // Amber
    case 'task_overdue': return '#ef4444'  // Red
    case 'comment': return '#3b82f6'  // Blue
    case 'mention': return '#8b5cf6'  // Purple
    default: return '#6366f1'  // Default indigo
  }
}

function generateEmailHtml(type: string, title: string, message: string, actionUrl?: string): string {
  const icon = getNotificationIcon(type)
  const color = getNotificationColor(type)
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #f4f4f5; margin: 0; padding: 20px; line-height: 1.6;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.07);">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, ${color} 0%, ${color}dd 100%); padding: 32px; text-align: center;">
      <div style="font-size: 48px; margin-bottom: 12px;">${icon}</div>
      <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 600;">${title}</h1>
    </div>
    
    <!-- Content -->
    <div style="padding: 32px;">
      <p style="font-size: 16px; color: #374151; margin: 0 0 24px 0;">${message}</p>
      
      ${actionUrl ? `
      <div style="text-align: center; margin: 32px 0;">
        <a href="${actionUrl}" style="display: inline-block; background: ${color}; color: #ffffff; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">View Details →</a>
      </div>
      ` : ''}
      
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
      
      <p style="font-size: 13px; color: #9ca3af; margin: 0;">This notification was sent from your PULSE dashboard. You can manage your notification preferences in your profile settings.</p>
    </div>
    
    <!-- Footer -->
    <div style="padding: 24px 32px; background: #f9fafb; text-align: center;">
      <p style="font-size: 14px; font-weight: 600; color: #374151; margin: 0 0 4px 0;">🎯 PULSE</p>
      <p style="font-size: 12px; color: #6b7280; margin: 0;">University Work Progress Tracking System</p>
      <p style="font-size: 11px; color: #9ca3af; margin: 8px 0 0 0;">Faculty of Technology, University of Rajarata</p>
    </div>
  </div>
</body>
</html>
  `
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    })
  }

  try {
    const payload: NotificationPayload = await req.json()
    
    // Create Supabase client with service role
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

    // Action: Process all pending notifications that haven't been emailed
    if (payload.action === 'process_pending') {
      const { data: pendingNotifications, error: fetchError } = await supabase
        .from('notifications')
        .select(`
          id,
          type,
          title,
          message,
          action_url,
          user:users!notifications_user_id_fkey(id, email, full_name)
        `)
        .eq('email_sent', false)
        .order('created_at', { ascending: true })
        .limit(50)

      if (fetchError) {
        console.error("Failed to fetch pending notifications:", fetchError)
        return new Response(JSON.stringify({ error: fetchError.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        })
      }

      let successCount = 0
      let failCount = 0

      for (const notification of pendingNotifications || []) {
        const user = notification.user as { id: string; email: string; full_name: string } | null
        
        if (!user?.email) {
          console.log(`Skipping notification ${notification.id}: No user email`)
          continue
        }

        // Check user preferences
        const { data: prefs } = await supabase
          .from('notification_preferences')
          .select('email_enabled')
          .eq('user_id', user.id)
          .single()

        if (prefs?.email_enabled === false) {
          // Mark as sent but skipped
          await supabase
            .from('notifications')
            .update({ email_sent: true, email_sent_at: new Date().toISOString() })
            .eq('id', notification.id)
          continue
        }

        const actionUrl = notification.action_url 
          ? `${APP_URL}${notification.action_url}` 
          : undefined

        const emailPayload: BrevoEmailPayload = {
          sender: { name: FROM_NAME, email: FROM_EMAIL },
          to: [{ email: user.email, name: user.full_name || "User" }],
          subject: notification.title,
          htmlContent: generateEmailHtml(
            notification.type,
            notification.title,
            notification.message,
            actionUrl
          ),
        }

        const sent = await sendBrevoEmail(emailPayload)

        if (sent) {
          await supabase
            .from('notifications')
            .update({ email_sent: true, email_sent_at: new Date().toISOString() })
            .eq('id', notification.id)
          successCount++
        } else {
          failCount++
        }
      }

      return new Response(JSON.stringify({
        success: true,
        processed: pendingNotifications?.length || 0,
        sent: successCount,
        failed: failCount,
      }), {
        headers: { "Content-Type": "application/json" },
      })
    }

    // Action: Send single notification by ID
    if (payload.notificationId) {
      const { data: notification, error: notifError } = await supabase
        .from('notifications')
        .select(`
          id,
          type,
          title,
          message,
          action_url,
          user:users!notifications_user_id_fkey(id, email, full_name)
        `)
        .eq('id', payload.notificationId)
        .single()

      if (notifError || !notification) {
        return new Response(JSON.stringify({ error: "Notification not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        })
      }

      const user = notification.user as { id: string; email: string; full_name: string } | null
      
      if (!user?.email) {
        return new Response(JSON.stringify({ error: "User email not found" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        })
      }

      const actionUrl = notification.action_url 
        ? `${APP_URL}${notification.action_url}` 
        : undefined

      const emailPayload: BrevoEmailPayload = {
        sender: { name: FROM_NAME, email: FROM_EMAIL },
        to: [{ email: user.email, name: user.full_name || "User" }],
        subject: notification.title,
        htmlContent: generateEmailHtml(
          notification.type,
          notification.title,
          notification.message,
          actionUrl
        ),
      }

      const sent = await sendBrevoEmail(emailPayload)

      if (sent) {
        await supabase
          .from('notifications')
          .update({ email_sent: true, email_sent_at: new Date().toISOString() })
          .eq('id', payload.notificationId)
      }

      return new Response(JSON.stringify({
        success: sent,
        recipient: user.email,
      }), {
        headers: { "Content-Type": "application/json" },
      })
    }

    // Action: Direct notification (create + send)
    if (payload.userId && payload.title && payload.message) {
      const { data: user } = await supabase
        .from('users')
        .select('id, email, full_name')
        .eq('id', payload.userId)
        .single()

      if (!user?.email) {
        return new Response(JSON.stringify({ error: "User not found" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        })
      }

      const actionUrl = payload.taskId 
        ? `${APP_URL}/dashboard/tasks/${payload.taskId}` 
        : undefined

      const emailPayload: BrevoEmailPayload = {
        sender: { name: FROM_NAME, email: FROM_EMAIL },
        to: [{ email: user.email, name: user.full_name || "User" }],
        subject: payload.title,
        htmlContent: generateEmailHtml(
          payload.type || 'general',
          payload.title,
          payload.message,
          actionUrl
        ),
      }

      const sent = await sendBrevoEmail(emailPayload)

      return new Response(JSON.stringify({
        success: sent,
        recipient: user.email,
      }), {
        headers: { "Content-Type": "application/json" },
      })
    }

    return new Response(JSON.stringify({ error: "Invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })

  } catch (error) {
    console.error("Edge function error:", error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
})
