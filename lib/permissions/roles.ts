// Role definitions and utilities

import { ROLE_INFO, type UserRole, type RoleInfo } from "../types/user"

export { ROLE_INFO, type UserRole, type RoleInfo }

/**
 * Get role information by role key
 */
export function getRoleInfo(role: UserRole): RoleInfo {
  return ROLE_INFO[role]
}

/**
 * Get all roles that a user can assign based on their role
 */
export function getAssignableRoles(userRole: UserRole): UserRole[] {
  const roleInfo = ROLE_INFO[userRole]

  if (roleInfo.isSuperAdmin) {
    return ["super_admin", "admin", "project_leader", "team_member", "staff_admin"]
  }

  if (roleInfo.isAdmin || roleInfo.isStaffAdmin) {
    return ["project_leader", "team_member"]
  }

  return []
}

/**
 * Check if a role is higher in hierarchy than another
 */
export function isRoleHigherOrEqual(role1: UserRole, role2: UserRole): boolean {
  const hierarchy: UserRole[] = ["super_admin", "admin", "staff_admin", "project_leader", "team_member"]
  return hierarchy.indexOf(role1) <= hierarchy.indexOf(role2)
}

/**
 * Get the default dashboard view for a role
 */
export function getDefaultDashboard(role: UserRole): string {
  const roleInfo = ROLE_INFO[role]

  if (roleInfo.isSuperAdmin || roleInfo.isAdmin) return "admin-dashboard"
  if (roleInfo.isProjectLeader) return "project-dashboard"
  if (roleInfo.isStaffAdmin) return "users"
  return "team-dashboard"
}

/**
 * Get navigation items available for a role
 */
export function getNavItemsForRole(role: UserRole): string[] {
  const roleInfo = ROLE_INFO[role]

  if (roleInfo.isSuperAdmin) {
    return [
      "dashboard",
      "tasks",
      "kanban",
      "users",
      "categories",
      "reports",
      "workload",
      "notifications",
      "settings",
      "profile",
    ]
  }

  if (roleInfo.isAdmin) {
    return ["dashboard", "tasks", "kanban", "users", "reports", "workload", "notifications", "profile"]
  }

  if (roleInfo.isProjectLeader) {
    return ["dashboard", "tasks", "kanban", "calendar", "notifications", "profile"]
  }

  if (roleInfo.isStaffAdmin) {
    return ["users", "settings", "profile"]
  }

  // Team member
  return ["dashboard", "tasks", "calendar", "notifications", "profile"]
}
