'use client'

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User, Session } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'

type UserRole = Database['public']['Enums']['user_role']
type DepartmentCode = Database['public']['Enums']['department_code']

interface UserProfile {
    id: string
    email: string
    firstName: string
    lastName: string
    fullName: string
    role: UserRole
    departmentId: string
    departmentCode: DepartmentCode
    avatarUrl: string | null
    isActive: boolean
}

interface AuthContextType {
    user: User | null
    profile: UserProfile | null
    session: Session | null
    isLoading: boolean
    isAuthenticated: boolean
    error: string | null
    signOut: () => Promise<void>
    refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [session, setSession] = useState<Session | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const supabase = createClient()

    // Fetch user profile from database
    const fetchProfile = useCallback(async (userId: string): Promise<UserProfile | null> => {
        try {
            const { data, error: profileError } = await supabase
                .from('users')
                .select(`
          id,
          email,
          first_name,
          last_name,
          full_name,
          role,
          department_id,
          avatar_url,
          is_active,
          departments!users_department_id_fkey(code)
        `)
                .eq('id', userId)
                .single()

            if (profileError) {
                console.error('Profile fetch error:', profileError)
                setError('User profile not found. Contact administrator.')
                return null
            }

            if (!data.is_active) {
                setError('Account is deactivated. Contact administrator.')
                return null
            }

            return {
                id: data.id,
                email: data.email,
                firstName: data.first_name,
                lastName: data.last_name,
                fullName: data.full_name || `${data.first_name} ${data.last_name}`,
                role: data.role,
                departmentId: data.department_id,
                departmentCode: (data.departments as { code: DepartmentCode }).code,
                avatarUrl: data.avatar_url,
                isActive: data.is_active ?? true,
            }
        } catch (err) {
            console.error('Profile fetch exception:', err)
            setError('Failed to load user profile')
            return null
        }
    }, [supabase])

    const refreshProfile = useCallback(async () => {
        if (user?.id) {
            const newProfile = await fetchProfile(user.id)
            setProfile(newProfile)
        }
    }, [user?.id, fetchProfile])

    const signOut = useCallback(async () => {
        setIsLoading(true)
        try {
            // Sign out with global scope to clear all sessions (including server-side)
            await supabase.auth.signOut({ scope: 'global' })
            setUser(null)
            setProfile(null)
            setSession(null)
            setError(null)
            // Clear any persisted role data
            if (typeof window !== 'undefined') {
                localStorage.removeItem('pulse-role-storage')
                // Clear TanStack Query cache by removing its storage
                localStorage.removeItem('REACT_QUERY_OFFLINE_CACHE')
                // Redirect to login page
                window.location.href = '/login'
            }
        } catch (err) {
            console.error('Sign out error:', err)
        } finally {
            setIsLoading(false)
        }
    }, [supabase])

    // Initialize auth state
    useEffect(() => {
        let mounted = true

        const initializeAuth = async () => {
            try {
                // Get initial session
                const { data: { session: initialSession } } = await supabase.auth.getSession()

                if (!mounted) return

                if (initialSession?.user) {
                    setUser(initialSession.user)
                    setSession(initialSession)
                    const userProfile = await fetchProfile(initialSession.user.id)
                    if (mounted) {
                        setProfile(userProfile)
                    }
                }
            } catch (err) {
                console.error('Auth initialization error:', err)
            } finally {
                if (mounted) {
                    setIsLoading(false)
                }
            }
        }

        initializeAuth()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, newSession) => {
                if (!mounted) return

                console.log('Auth event:', event)

                // Handle session updates silently for token refresh and focus events
                if (event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
                    // Just update session silently, don't trigger loading
                    if (newSession) {
                        setSession(newSession)
                        setUser(newSession.user)
                    }
                    return
                }

                // Only handle actual sign in/out events
                if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
                    setSession(newSession)
                    setUser(newSession?.user ?? null)

                    if (newSession?.user) {
                        const userProfile = await fetchProfile(newSession.user.id)
                        if (mounted) {
                            setProfile(userProfile)
                        }
                    }
                } else if (event === 'SIGNED_OUT') {
                    setSession(null)
                    setUser(null)
                    setProfile(null)
                    setError(null)
                }
            }
        )

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [supabase, fetchProfile])

    const value: AuthContextType = {
        user,
        profile,
        session,
        isLoading,
        isAuthenticated: !!user && !!profile,
        error,
        signOut,
        refreshProfile,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

// Hook to require authentication - redirects if not authenticated
export function useRequireAuth() {
    const auth = useAuth()

    useEffect(() => {
        if (!auth.isLoading && !auth.isAuthenticated) {
            // Redirect to login
            if (typeof window !== 'undefined') {
                window.location.href = '/login'
            }
        }
    }, [auth.isLoading, auth.isAuthenticated])

    return auth
}

// Hook to check if user has required role
export function useRequireRole(allowedRoles: UserRole[]) {
    const auth = useRequireAuth()

    if (auth.profile && !allowedRoles.includes(auth.profile.role)) {
        // Role not permitted - could redirect to unauthorized page
        return { ...auth, authorized: false }
    }

    return { ...auth, authorized: true }
}
