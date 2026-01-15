import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/auth/confirm
 * 
 * Handles the callback from Supabase email links (password recovery, email confirmation, etc.)
 * Verifies the token and establishes a session, then redirects to the appropriate page.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const token_hash = requestUrl.searchParams.get('token_hash')
  const type = requestUrl.searchParams.get('type')
  const next = requestUrl.searchParams.get('next') || '/'
  
  // Get the base URL for redirects
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || requestUrl.origin
  
  if (!token_hash || !type) {
    // Missing parameters - redirect to login with error
    return NextResponse.redirect(
      `${baseUrl}/login?error=missing_token&message=${encodeURIComponent('Invalid or missing verification token')}`
    )
  }

  const supabase = await createClient()

  // Verify the OTP token and establish a session
  const { data, error } = await supabase.auth.verifyOtp({
    token_hash,
    type: type as 'recovery' | 'signup' | 'invite' | 'email' | 'magiclink',
  })

  if (error) {
    console.error('Token verification error:', error)
    
    // Handle specific error cases
    if (type === 'recovery') {
      return NextResponse.redirect(
        `${baseUrl}/forgot-password?error=expired&message=${encodeURIComponent('Password reset link has expired. Please request a new one.')}`
      )
    }
    
    return NextResponse.redirect(
      `${baseUrl}/login?error=verification_failed&message=${encodeURIComponent(error.message)}`
    )
  }

  // Successfully verified - redirect based on type
  if (type === 'recovery') {
    // Password recovery - redirect to reset password page
    // Include email in URL for UX (shows which account is being reset)
    const email = data?.user?.email || ''
    return NextResponse.redirect(
      `${baseUrl}/reset-password?email=${encodeURIComponent(email)}`
    )
  }

  if (type === 'signup' || type === 'email') {
    // Email confirmation - redirect to login with success message
    return NextResponse.redirect(
      `${baseUrl}/login?message=${encodeURIComponent('Email confirmed! You can now sign in.')}`
    )
  }

  // Default - redirect to the 'next' parameter or dashboard
  return NextResponse.redirect(`${baseUrl}${next}`)
}
