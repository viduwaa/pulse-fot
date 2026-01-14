import { NextRequest, NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email/resend'

// POST /api/email - Send an email (internal use)
export async function POST(request: NextRequest) {
  try {
    // Verify internal API key or admin auth
    const authHeader = request.headers.get('authorization')
    const internalKey = process.env.INTERNAL_API_KEY

    if (!internalKey || authHeader !== `Bearer ${internalKey}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { to, subject, html, from } = await request.json()

    if (!to || !subject || !html) {
      return NextResponse.json(
        { error: 'Missing required fields: to, subject, html' },
        { status: 400 }
      )
    }

    const result = await sendEmail({ to, subject, html, from })

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, id: result.id })
  } catch (error) {
    console.error('Email API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
