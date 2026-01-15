import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendEmail, passwordResetEmail } from '@/lib/email/brevo'
import crypto from 'crypto'

/**
 * POST /api/auth/forgot-password
 * Generates a password reset token and sends email with reset link
 */
export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Check if user exists
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('id, email, first_name, is_active')
      .eq('email', email.toLowerCase())
      .single()

    // Security: Always return success message to prevent email enumeration
    if (userError || !user) {
      console.log(`Password reset requested for non-existent email: ${email}`)
      return NextResponse.json({
        message: 'If an account with that email exists, you will receive a password reset link.'
      })
    }

    // Check if user is active
    if (!user.is_active) {
      console.log(`Password reset requested for inactive user: ${email}`)
      return NextResponse.json({
        message: 'If an account with that email exists, you will receive a password reset link.'
      })
    }

    // Generate secure random token
    const token = crypto.randomUUID()
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now

    // Store token hash in database
    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({
        password_reset_token: tokenHash,
        password_reset_expires: expiresAt.toISOString()
      })
      .eq('id', user.id)

    if (updateError) {
      console.error('Failed to store reset token:', updateError)
      return NextResponse.json({
        message: 'If an account with that email exists, you will receive a password reset link.'
      })
    }

    // Build reset URL with token (not hash - we send the raw token, DB stores the hash)
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`

    // Send email
    const { subject, html } = passwordResetEmail({
      recipientName: user.first_name || 'User',
      resetUrl: resetUrl,
      expiresIn: '1 hour'
    })

    const emailResult = await sendEmail({
      to: email,
      toName: user.first_name || undefined,
      subject,
      html
    })

    if (!emailResult.success) {
      console.error('Failed to send password reset email:', emailResult.error)
    }

    console.log(`Password reset token generated for: ${email}`)

    return NextResponse.json({
      message: 'If an account with that email exists, you will receive a password reset link.'
    })

  } catch (error) {
    console.error('Forgot password error:', error)
    return NextResponse.json(
      { error: 'An error occurred. Please try again later.' },
      { status: 500 }
    )
  }
}
