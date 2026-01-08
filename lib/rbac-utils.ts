import type { UserRole, Department, Project } from "./types"
import { ROLE_INFO } from "./types"

/**
 * Check if user has permission to perform an action
 */
export function hasPermission(
  userRole: UserRole,
  userDepartment: Department,
  action: string,
  context?: { department?: Department; projectId?: string; targetUserId?: string },
): boolean {
  const roleInfo = ROLE_INFO[userRole]

  switch (action) {
    // User management permissions
    case "create_user":
      return roleInfo.canCreateUsers || roleInfo.isStaffAdmin

    case "manage_roles":
      if (roleInfo.canManageRoles === "all") return true
      if (roleInfo.canManageRoles === "limited") {
        // Can manage users in their department
        return context?.department === userDepartment
      }
      if (roleInfo.isStaffAdmin && context?.department === userDepartment) return true
      return false

    case "delete_user":
      // Super admins can delete anyone
      if (roleInfo.isSuperAdmin) return true
      // Admins can delete department users
      if (roleInfo.isAdmin && context?.department === userDepartment) return true
      return false

    case "view_all_users":
      return roleInfo.isSuperAdmin

    case "view_department_users":
      return roleInfo.isAdmin && context?.department === userDepartment

    // Task permissions
    case "assign_task_all":
      return roleInfo.canAssignTasks === "all"

    case "assign_task_department":
      return (
        (roleInfo.canAssignTasks === "all" || roleInfo.canAssignTasks === "department") &&
        context?.department === userDepartment
      )

    case "assign_task_project":
      return roleInfo.canAssignTasks === "project" || roleInfo.canAssignTasks === "all"

    case "create_task":
      return roleInfo.canAssignTasks !== "none"

    // Project permissions
    case "view_all_projects":
      return roleInfo.canViewProjects === "all"

    case "view_department_projects":
      return (
        (roleInfo.canViewProjects === "all" || roleInfo.canViewProjects === "department") &&
        context?.department === userDepartment
      )

    case "view_project":
      if (roleInfo.canViewProjects === "all") return true
      if (roleInfo.canViewProjects === "department") return context?.department === userDepartment
      // For involved projects, would need to check if user is in project.teamMembers
      return roleInfo.canViewProjects === "involved"

    case "manage_project":
      return roleInfo.isProjectLeader || roleInfo.isAdmin || roleInfo.isSuperAdmin

    case "delete_project":
      return roleInfo.isSuperAdmin

    // Dashboard access
    case "access_admin_dashboard":
      return roleInfo.isAdmin

    case "access_project_dashboard":
      return roleInfo.isProjectLeader

    case "access_team_dashboard":
      return roleInfo.isTeamMember

    default:
      return false
  }
}

/**
 * Get filtered list of projects based on user role
 */
export function filterProjectsByRole(
  projects: Project[],
  userRole: UserRole,
  userDepartment: Department,
  userTeamMemberships: string[],
): Project[] {
  const roleInfo = ROLE_INFO[userRole]

  if (roleInfo.isSuperAdmin) {
    return projects
  }

  if (roleInfo.isAdmin && roleInfo.canViewProjects === "department") {
    return projects.filter((p) => p.department === userDepartment)
  }

  if (roleInfo.isProjectLeader || roleInfo.isTeamMember) {
    return projects.filter((p) => userTeamMemberships.includes(p.id))
  }

  return []
}

/**
 * Check if user can perform action on another user
 */
export function canManageUser(
  actorRole: UserRole,
  actorDepartment: Department,
  targetRole: UserRole,
  targetDepartment: Department,
): boolean {
  const actorRoleInfo = ROLE_INFO[actorRole]
  const targetRoleInfo = ROLE_INFO[targetRole]

  // Super admin can manage anyone except they cannot remove other super admins
  if (actorRoleInfo.isSuperAdmin) {
    if (targetRoleInfo.isSuperAdmin && actorRole !== targetRole) {
      return false // Can't remove another super admin
    }
    return true
  }

  // Admin can manage department users and lower roles
  if (actorRoleInfo.isAdmin && targetDepartment === actorDepartment) {
    // Admin cannot manage other admins or super admins
    if (targetRoleInfo.isAdmin || targetRoleInfo.isSuperAdmin) {
      return false
    }
    return true
  }

  // Project leaders can manage team members in their project
  if (actorRoleInfo.isProjectLeader) {
    return targetRoleInfo.isTeamMember
  }

  return false
}

/**
 * Get available roles that a user can assign
 */
export function getAssignableRoles(userRole: UserRole): UserRole[] {
  const roleInfo = ROLE_INFO[userRole]

  if (roleInfo.isSuperAdmin) {
    return ["super_admin", "admin", "project_leader", "team_member"]
  }

  if (roleInfo.isAdmin) {
    return ["project_leader", "team_member"]
  }

  return []
}

/**
 * Determine which dashboard to show based on role
 */
export function getDefaultDashboard(userRole: UserRole): "admin" | "project" | "team" {
  const roleInfo = ROLE_INFO[userRole]

  if (roleInfo.isAdmin || roleInfo.isSuperAdmin) {
    return "admin"
  }

  if (roleInfo.isProjectLeader) {
    return "project"
  }

  return "team"
}
