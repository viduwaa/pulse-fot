"use client"

import { useRouter } from "next/navigation"
import { LoginForm } from "@/components/auth/login-form"

export default function LoginPage() {
  const router = useRouter()

  const handleLogin = (email: string, password: string) => {
    // Frontend only - simulate login and redirect
    console.log("Login attempt:", { email, password })
    router.push("/dashboard")
  }

  return <LoginForm onLogin={handleLogin} />
}
