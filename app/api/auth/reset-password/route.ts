import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import crypto from 'crypto'

/**
 * POST /api/auth/reset-password
 * Verifies the reset token and updates the user's password
 */
export async function POST(request: NextRequest) {
  try {
    const { token, email, password } = await request.json()

    // Validate inputs
    if (!token || !email || !password) {
      return NextResponse.json(
        { error: 'Token, email, and password are required' },
        { status: 400 }
      )
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      )
    }

    // Hash the token to compare with stored hash
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')

    // Find user by email and validate token
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('id, email, password_reset_token, password_reset_expires')
      .eq('email', email.toLowerCase())
      .single()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Invalid or expired reset link' },
        { status: 400 }
      )
    }

    // Validate token matches
    if (!user.password_reset_token || user.password_reset_token !== tokenHash) {
      return NextResponse.json(
        { error: 'Invalid or expired reset link' },
        { status: 400 }
      )
    }

    // Check if token has expired
    if (!user.password_reset_expires || new Date(user.password_reset_expires) < new Date()) {
      // Clear expired token
      await supabaseAdmin
        .from('users')
        .update({
          password_reset_token: null,
          password_reset_expires: null
        })
        .eq('id', user.id)

      return NextResponse.json(
        { error: 'Reset link has expired. Please request a new one.' },
        { status: 400 }
      )
    }

    // Update password using Supabase Auth Admin
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      user.id,
      { password: password }
    )

    if (updateError) {
      console.error('Failed to update password:', updateError)
      return NextResponse.json(
        { error: 'Failed to update password. Please try again.' },
        { status: 500 }
      )
    }

    // Clear the reset token after successful password change
    await supabaseAdmin
      .from('users')
      .update({
        password_reset_token: null,
        password_reset_expires: null,
        password_changed_at: new Date().toISOString()
      })
      .eq('id', user.id)

    console.log(`Password successfully reset for: ${email}`)

    return NextResponse.json({
      message: 'Password has been successfully reset. You can now sign in with your new password.'
    })

  } catch (error) {
    console.error('Reset password error:', error)
    return NextResponse.json(
      { error: 'An error occurred. Please try again later.' },
      { status: 500 }
    )
  }
}
