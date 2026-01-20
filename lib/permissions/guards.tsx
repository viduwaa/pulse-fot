// React permission guards and hooks

"use client"

import type React from "react"

import { useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import type { UserRole } from "../types/user"
import type { DepartmentCode } from "../types/department"
import type { Permission, PermissionContext } from "./permissions"
import { hasPermission } from "./permissions"
import { getDefaultDashboard } from "./roles"

interface AuthState {
  user: {
    id: string
    role: UserRole
    department: DepartmentCode
  } | null
  isLoading: boolean
}

// This would be replaced with actual auth context in production
export function useAuth(): AuthState {
  // Placeholder - replace with actual auth implementation
  return {
    user: {
      id: "1",
      role: "super_admin",
      department: "ITT",
    },
    isLoading: false,
  }
}

/**
 * Hook to check if current user has a permission
 */
export function usePermission(permission: Permission, context?: Partial<PermissionContext>): boolean {
  const { user } = useAuth()

  if (!user) return false

  return hasPermission(permission, {
    userRole: user.role,
    userDepartment: user.department,
    ...context,
  })
}

/**
 * Hook to check multiple permissions
 */
export function usePermissions(
  permissions: Permission[],
  context?: Partial<PermissionContext>,
): Record<Permission, boolean> {
  const { user } = useAuth()

  if (!user) {
    return permissions.reduce((acc, p) => ({ ...acc, [p]: false }), {} as Record<Permission, boolean>)
  }

  return permissions.reduce(
    (acc, permission) => ({
      ...acc,
      [permission]: hasPermission(permission, {
        userRole: user.role,
        userDepartment: user.department,
        ...context,
      }),
    }),
    {} as Record<Permission, boolean>,
  )
}

interface PermissionGuardProps {
  permission: Permission
  context?: Partial<PermissionContext>
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Component to conditionally render based on permission
 */
export function PermissionGuard({ permission, context, children, fallback = null }: PermissionGuardProps) {
  const hasAccess = usePermission(permission, context)

  return hasAccess ? <>{children}</> : <>{fallback}</>
}

interface RoleGuardProps {
  allowedRoles: UserRole[]
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Component to conditionally render based on role
 */
export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const { user } = useAuth()

  if (!user || !allowedRoles.includes(user.role)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

interface ProtectedRouteProps {
  permission?: Permission
  allowedRoles?: UserRole[]
  context?: Partial<PermissionContext>
  children: ReactNode
  redirectTo?: string
}

/**
 * Component for route-level protection
 */
export function ProtectedRoute({
  permission,
  allowedRoles,
  context,
  children,
  redirectTo = "/login",
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    if (!user) {
      router.push(redirectTo)
      return
    }

    // Check role-based access
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.push(`/dashboard/${getDefaultDashboard(user.role)}`)
      return
    }

    // Check permission-based access
    if (
      permission &&
      !hasPermission(permission, {
        userRole: user.role,
        userDepartment: user.department,
        ...context,
      })
    ) {
      router.push(`/dashboard/${getDefaultDashboard(user.role)}`)
    }
  }, [user, isLoading, permission, allowedRoles, context, router, redirectTo])

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}

/**
 * Higher-order component for permission-based access
 */
export function withPermission<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  permission: Permission,
  FallbackComponent?: React.ComponentType,
) {
  return function PermissionWrapper(props: P) {
    const hasAccess = usePermission(permission)

    if (!hasAccess) {
      return FallbackComponent ? <FallbackComponent /> : null
    }

    return <WrappedComponent {...props} />
  }
}

/**
 * Higher-order component for role-based access
 */
export function withRole<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  allowedRoles: UserRole[],
  FallbackComponent?: React.ComponentType,
) {
  return function RoleWrapper(props: P) {
    const { user } = useAuth()

    if (!user || !allowedRoles.includes(user.role)) {
      return FallbackComponent ? <FallbackComponent /> : null
    }

    return <WrappedComponent {...props} />
  }
}
