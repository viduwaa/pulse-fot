"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { Sidebar } from "@/components/dashboard/shared/sidebar"
import { ROLE_INFO } from "@/lib/types"
import { Loader2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

// Role-based route access rules
const ROUTE_ACCESS: Record<string, string[]> = {
    '/dashboard/workload': ['super_admin', 'admin', 'project_leader'],
    '/dashboard/users': ['super_admin', 'admin', 'staff_admin', 'project_leader'],
    '/dashboard/categories': ['super_admin', 'admin', 'staff_admin'],
    '/dashboard/settings': ['super_admin', 'staff_admin', 'admin'],
    '/dashboard/teams': ['super_admin'],
}

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { profile, isLoading, isAuthenticated, error } = useAuth()
    const router = useRouter()
    const pathname = usePathname()

    const [mounted, setMounted] = useState(false)
    useEffect(() => {
        setMounted(true)
    }, [])

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!isLoading && !isAuthenticated && mounted) {
            router.push('/login')
        }
    }, [isLoading, isAuthenticated, mounted, router])

    // Check route access
    useEffect(() => {
        if (profile && pathname) {
            const userRole = profile.role

            // Check if current path requires specific roles
            for (const [route, allowedRoles] of Object.entries(ROUTE_ACCESS)) {
                if (pathname.startsWith(route) && !allowedRoles.includes(userRole)) {
                    router.push('/dashboard')
                    return
                }
            }
        }
    }, [profile, pathname, router])

    if (!mounted || isLoading) {
        return (
            <div className="flex h-screen bg-background">
                {/* Sidebar Skeleton */}
                <div className="w-64 border-r border-border bg-card p-4 space-y-6">
                    <div className="flex items-center gap-3 px-2">
                        <Skeleton className="h-10 w-10 rounded-xl" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-3 w-16" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <Skeleton key={i} className="h-10 w-full rounded-lg" />
                        ))}
                    </div>
                </div>

                {/* Main Content Skeleton */}
                <div className="flex-1 p-8 flex items-center justify-center">
                    <div className="text-center space-y-4">
                        <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
                        <p className="text-muted-foreground animate-pulse">Loading dashboard...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <div className="text-center space-y-4 max-w-md px-4">
                    <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
                        <span className="text-2xl">⚠️</span>
                    </div>
                    <h1 className="text-xl font-semibold">Access Denied</h1>
                    <p className="text-muted-foreground">{error}</p>
                    <button
                        onClick={async () => {
                            // Create a new supabase client and sign out
                            const { createClient } = await import('@/lib/supabase/client')
                            const supabase = createClient()
                            await supabase.auth.signOut()
                            window.location.href = '/login'
                        }}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                    >
                        Return to Login
                    </button>
                </div>
            </div>
        )
    }

    if (!profile) return null

    return (
        <div className="flex h-screen bg-background">
            <Sidebar />
            <main className="flex-1 overflow-auto scrollbar-thin">{children}</main>
        </div>
    )
}
