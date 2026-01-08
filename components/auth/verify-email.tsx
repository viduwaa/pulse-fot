"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { GraduationCap, Loader2, CheckCircle2, XCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "@/components/ui/input-otp"

type VerificationStatus = "pending" | "verifying" | "success" | "error"

export function VerifyEmail() {
  const [otp, setOtp] = useState("")
  const [status, setStatus] = useState<VerificationStatus>("pending")
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (countdown > 0 && !canResend) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [countdown, canResend])

  const handleVerify = async () => {
    if (otp.length !== 6) return

    setStatus("verifying")
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Simulate success/error (use "123456" for success)
    if (otp === "123456") {
      setStatus("success")
    } else {
      setStatus("error")
    }
  }

  const handleResend = async () => {
    setCanResend(false)
    setCountdown(60)
    setOtp("")
    setStatus("pending")
    // Simulate resend
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  useEffect(() => {
    if (otp.length === 6) {
      handleVerify()
    }
  }, [otp])

  if (status === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-success" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">Email verified!</h2>
            <p className="text-muted-foreground">
              Your email has been successfully verified. You can now access all features of the system.
            </p>
          </div>

          <Button asChild className="w-full h-11">
            <Link href="/dashboard">Continue to Dashboard</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-background">
      <div className="w-full max-w-md space-y-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Pulse</h1>
            <p className="text-xs text-muted-foreground">RUSL KPI System</p>
          </div>
        </div>

        <div className="space-y-2 text-center">
          <h2 className="text-2xl font-bold tracking-tight">Verify your email</h2>
          <p className="text-muted-foreground">
            We've sent a 6-digit verification code to your email. Enter the code below to verify your account.
          </p>
        </div>

        <div className="space-y-6">
          {status === "error" && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
              <XCircle className="w-4 h-4 flex-shrink-0" />
              Invalid verification code. Please try again.
            </div>
          )}

          <div className="flex justify-center">
            <InputOTP maxLength={6} value={otp} onChange={setOtp} disabled={status === "verifying"}>
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          {status === "verifying" && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">Verifying...</span>
            </div>
          )}

          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Didn't receive the code?{" "}
              {canResend ? (
                <button
                  onClick={handleResend}
                  className="text-primary hover:text-primary/80 transition-colors font-medium inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Resend code
                </button>
              ) : (
                <span className="text-muted-foreground">Resend in {countdown}s</span>
              )}
            </p>

            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors block">
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
