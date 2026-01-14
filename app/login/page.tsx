"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { createClient } from "@/lib/supabase/client"

export default function LoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (email: string, password: string) => {
    setError(null)
    setIsLoading(true)

    const supabase = createClient()

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      setError(authError.message)
      setIsLoading(false)
      return
    }

    if (data.user) {
      // Successfully logged in - redirect to dashboard
      router.push("/dashboard")
      router.refresh() // Refresh server components to pick up auth state
    }

    setIsLoading(false)
  }

  return <LoginForm onLogin={handleLogin} error={error} isLoading={isLoading} />
}
