"use client"

import type React from "react"
import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Zap, Loader2, Eye, EyeOff, CheckCircle2, AlertCircle, Shield, Lock, ArrowRight, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface PasswordRequirement {
  label: string
  met: boolean
}

function ResetPasswordContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState("")

  // Get token and email from URL
  const token = searchParams.get('token')
  const email = searchParams.get('email')

  // Check if we have required params
  const hasValidParams = !!token && !!email

  const passwordRequirements: PasswordRequirement[] = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "Contains uppercase letter", met: /[A-Z]/.test(password) },
    { label: "Contains lowercase letter", met: /[a-z]/.test(password) },
    { label: "Contains a number", met: /\d/.test(password) },
    { label: "Contains special character", met: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ]

  const allRequirementsMet = passwordRequirements.every((req) => req.met)
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!allRequirementsMet) {
      setError("Please meet all password requirements")
      return
    }

    if (!passwordsMatch) {
      setError("Passwords do not match")
      return
    }

    if (!token || !email) {
      setError("Invalid reset link. Please request a new one.")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to reset password')
        setIsLoading(false)
        return
      }

      setIsSuccess(true)
    } catch {
      setError('Failed to reset password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Success State
  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-background via-background to-primary/5">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-chart-2/10 rounded-full blur-3xl" />
        </div>

        <div className="relative w-full max-w-md space-y-8 animate-slide-up">
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-pulse" />
              <div className="relative w-20 h-20 rounded-full bg-linear-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/25">
                <CheckCircle2 className="w-10 h-10 text-white" />
              </div>
            </div>
          </div>

          <div className="space-y-3 text-center">
            <h2 className="text-3xl font-bold tracking-tight font-display">
              Password Reset Successful
            </h2>
            <p className="text-muted-foreground text-lg">
              Your password has been successfully updated. You can now sign in with your new credentials.
            </p>
          </div>

          <Button
            className="w-full h-12 text-base font-semibold"
            onClick={() => router.push('/login')}
          >
            Continue to Sign In
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>

          <div className="p-4 rounded-xl bg-muted/50 backdrop-blur border border-border/50">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div className="text-sm text-muted-foreground">
                <p className="font-medium text-foreground mb-1">Security tip</p>
                <p>For your security, we recommend signing out from all other devices after changing your password.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Invalid Link State (missing token or email)
  if (!hasValidParams) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-background via-background to-destructive/5">
        <div className="w-full max-w-md space-y-8 text-center animate-slide-up">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-destructive" />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-bold tracking-tight font-display">Invalid Reset Link</h2>
            <p className="text-muted-foreground">
              This password reset link is invalid or has been used. Please request a new one.
            </p>
          </div>

          <div className="space-y-3">
            <Button asChild className="w-full h-12">
              <Link href="/forgot-password">Request New Link</Link>
            </Button>
            <Button asChild variant="ghost" className="w-full">
              <Link href="/login">Back to Login</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Form State - Valid Link
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-background via-background to-primary/5">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-chart-2/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md space-y-8 animate-slide-up">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
            <Zap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display">Pulse</h1>
            <p className="text-xs text-muted-foreground">Faculty of Technology</p>
          </div>
        </div>

        {/* Header */}
        <div className="space-y-3 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Lock className="w-4 h-4" />
            Secure Password Reset
          </div>
          <h2 className="text-2xl font-bold tracking-tight font-display">Create New Password</h2>

          {/* Show user email */}
          {email && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 border border-border/50 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">Resetting password for</span>
              <span className="font-medium text-foreground">{decodeURIComponent(email)}</span>
            </div>
          )}

          <p className="text-muted-foreground">
            Choose a strong password that you haven't used before
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* New Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">New Password</Label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 pl-10 pr-10 bg-muted/50 border-border/50 focus:bg-background focus:border-primary/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Password Requirements */}
            <div className="p-4 rounded-xl bg-muted/30 border border-border/30 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" />
                Password Requirements
              </p>
              <div className="grid grid-cols-1 gap-2">
                {passwordRequirements.map((req, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center gap-2.5 text-sm transition-all duration-200",
                      req.met ? "text-green-600 dark:text-green-500" : "text-muted-foreground"
                    )}
                  >
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center transition-all duration-200",
                        req.met ? "bg-green-500 text-white" : "bg-muted-foreground/20"
                      )}
                    >
                      {req.met && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <span className={cn(req.met && "font-medium")}>{req.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={cn(
                    "h-12 pl-10 pr-10 bg-muted/50 border-border/50 focus:bg-background transition-all",
                    confirmPassword.length > 0 && (
                      passwordsMatch ? "border-green-500/50" : "border-destructive/50"
                    )
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {confirmPassword.length > 0 && (
                <p className={cn(
                  "text-xs flex items-center gap-1.5",
                  passwordsMatch ? "text-green-600 dark:text-green-500" : "text-destructive"
                )}>
                  {passwordsMatch ? (
                    <><CheckCircle2 className="w-3.5 h-3.5" /> Passwords match</>
                  ) : (
                    <><AlertCircle className="w-3.5 h-3.5" /> Passwords do not match</>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold"
            disabled={isLoading || !allRequirementsMet || !passwordsMatch}
          >
            {isLoading ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Resetting Password...</>
            ) : (
              <>Reset Password <ArrowRight className="w-5 h-5 ml-2" /></>
            )}
          </Button>
        </form>

        <div className="text-center">
          <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            Remember your password? <span className="text-primary font-medium">Sign in</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export function ResetPasswordForm() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  )
}
