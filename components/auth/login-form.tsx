"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Eye, EyeOff, Loader2, ArrowRight, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { DEPARTMENTS } from "@/lib/types"

interface LoginFormProps {
  onLogin: (email: string, password: string) => void
  error?: string | null
  isLoading?: boolean
}

export function LoginForm({ onLogin, error: externalError, isLoading: externalLoading }: LoginFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [internalLoading, setInternalLoading] = useState(false)
  const [internalError, setInternalError] = useState("")

  // Use external states if provided
  const displayError = externalError || internalError
  const isLoading = externalLoading ?? internalLoading

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setInternalError("")
    setInternalLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 100))

    if (!email || !password) {
      setInternalError("Please enter your email and password")
      setInternalLoading(false)
      return
    }

    onLogin(email, password)
    setInternalLoading(false)
  }

  return (
    <div className="min-h-screen flex bg-sidebar">
      {/* Left Panel - Branding with geometric pattern */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
        {/* Geometric background pattern */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full">
            {/* Grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          {/* Accent glow */}
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px]" />
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[100px]" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-12 text-sidebar-foreground w-full">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
              <Zap className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight font-[family-name:var(--font-display)]">Pulse</h1>
              <p className="text-sm text-sidebar-muted">Faculty of Technology</p>
            </div>
          </div>

          {/* Hero text */}
          <div className="space-y-8 max-w-lg">
            <h2 className="text-5xl font-bold leading-[1.1] tracking-tight text-balance font-[family-name:var(--font-display)]">
              Track Work.
              <br />
              Measure KPIs.
              <br />
              <span className="text-primary">Drive Results.</span>
            </h2>
            <p className="text-lg text-sidebar-foreground/60 leading-relaxed">
              The unified platform for work progress tracking and performance analytics across all departments in
              Faculty of Technology.
            </p>
          </div>

          {/* Department tags */}
          <div className="space-y-6">
            <p className="text-xs uppercase tracking-[0.2em] text-sidebar-muted font-medium">Departments</p>
            <div className="flex flex-wrap gap-3">
              {DEPARTMENTS.map((dept) => (
                <div
                  key={dept.code}
                  className="px-4 py-2 rounded-lg bg-sidebar-accent/50 border border-sidebar-border text-sm font-medium"
                  style={{ borderLeftColor: dept.color, borderLeftWidth: "3px" }}
                >
                  <span className="text-sidebar-foreground">{dept.name}</span>
                  <span className="text-sidebar-muted ml-2 text-xs">({dept.fullName.split(" ")[0]})</span>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-10 pt-4">
              <div>
                <p className="text-3xl font-bold text-sidebar-foreground font-[family-name:var(--font-display)]">
                  150+
                </p>
                <p className="text-sm text-sidebar-muted">Lecturers</p>
              </div>
              <div className="w-px h-12 bg-sidebar-border" />
              <div>
                <p className="text-3xl font-bold text-sidebar-foreground font-[family-name:var(--font-display)]">5</p>
                <p className="text-sm text-sidebar-muted">Departments</p>
              </div>
              <div className="w-px h-12 bg-sidebar-border" />
              <div>
                <p className="text-3xl font-bold text-primary font-[family-name:var(--font-display)]">94%</p>
                <p className="text-sm text-sidebar-muted">KPI Achievement</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8 animate-slide-up">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-primary flex items-center justify-center">
              <Zap className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-[family-name:var(--font-display)]">Pulse</h1>
              <p className="text-xs text-muted-foreground">Faculty of Technology</p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">Sign in</h2>
            <p className="text-muted-foreground">Enter your credentials to access the dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {displayError && (
              <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm animate-slide-up">
                {displayError}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="yourname@tec.rjt.ac.lk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 bg-muted/50 border-border/50 focus:bg-background transition-colors"
                  autoComplete="email"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-medium">
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 bg-muted/50 border-border/50 focus:bg-background transition-colors pr-12"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  className="border-border/50"
                />
                <Label htmlFor="remember" className="text-sm font-normal cursor-pointer text-muted-foreground">
                  Keep me signed in for 30 days
                </Label>
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-base font-semibold group" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>

          <div className="pt-6 border-t border-border/50">
            <p className="text-center text-sm text-muted-foreground">
              Need help?{" "}
              <Link href="/help" className="text-primary hover:text-primary/80 transition-colors font-medium">
                Contact IT Support
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
