import { ROLE_INFO, type UserRole, type Department } from "../types"
import type { RoleInfo } from "../types/user"

export type ViewType =
  | "admin-dashboard"
  | "tasks"
  | "users"
  | "categories"
  | "reports"
  | "settings"
  | "task-detail"
  | "kanban"
  | "notifications"
  | "workload"
  | "profile"

export type Permission =
  // User permissions
  | "view_all_users"
  | "view_department_users"
  | "create_user"
  | "update_user"
  | "delete_user"
  | "manage_roles"

  // Task permissions
  | "view_all_tasks"
  | "view_department_tasks"
  | "view_assigned_tasks"
  | "create_task"
  | "update_task"
  | "delete_task"
  | "assign_task"
  | "delegate_task"

  // Category & Project permissions
  | "manage_categories"
  | "manage_templates"
  | "view_all_projects"
  | "view_department_projects"
  | "view_project"
  | "manage_project"
  | "delete_project"

  // Report permissions
  | "view_system_reports"
  | "view_department_reports"
  | "view_personal_reports"

  // Settings permissions
  | "manage_system_settings"
  | "manage_department_settings"

  // Dashboard access
  | "access_admin_dashboard"
  | "access_department_dashboard"
  | "access_project_dashboard"
  | "access_team_dashboard"
  | "access_staff_dashboard"

export interface PermissionContext {
  userRole: UserRole
  userDepartment: Department
  targetDepartment?: Department
  targetUserId?: string
  targetUserRole?: UserRole
  projectId?: string
  isAssignedToTask?: boolean
}

/**
 * Check if user has specific permission based on their role and context
 */
export function hasPermission(permission: Permission, context: PermissionContext): boolean {
  const { userRole, userDepartment, targetDepartment, targetUserRole } = context
  const roleInfo = ROLE_INFO[userRole]

  if (!roleInfo) return false

  switch (permission) {
    // User Management
    case "view_all_users":
      return roleInfo.isSuperAdmin
    case "view_department_users":
      return (roleInfo.isAdmin || roleInfo.isStaffAdmin) && (!targetDepartment || targetDepartment === userDepartment)
    case "create_user":
      if (roleInfo.isSuperAdmin) return true
      if ((roleInfo.isAdmin || roleInfo.isStaffAdmin) && targetDepartment === userDepartment) {
        // Can't create roles higher or equal to self (except Staff Admin creating Leaders/Members)
        if (targetUserRole === "super_admin" || targetUserRole === "admin") return false
        return true
      }
      return false
    case "manage_roles":
      if (roleInfo.canManageRoles === "all") return true
      if (roleInfo.canManageRoles === "limited") return targetDepartment === userDepartment
      return false
    case "delete_user":
      if (roleInfo.isSuperAdmin) return true
      if (roleInfo.isAdmin && targetDepartment === userDepartment) {
        return targetUserRole !== "admin" && targetUserRole !== "super_admin"
      }
      return false

    // Task Management
    case "view_all_tasks":
      return roleInfo.isSuperAdmin
    case "view_department_tasks":
      return roleInfo.isSuperAdmin || (roleInfo.isAdmin && (!targetDepartment || targetDepartment === userDepartment))
    case "view_assigned_tasks":
      return true
    case "create_task":
      return roleInfo.canAssignTasks !== "none"
    case "assign_task":
      if (roleInfo.canAssignTasks === "all") return true
      if (roleInfo.canAssignTasks === "department") return targetDepartment === userDepartment
      if (roleInfo.canAssignTasks === "project") return true // Scoped in business logic to project team
      return false
    case "delegate_task":
      return roleInfo.isProjectLeader || roleInfo.isAdmin || roleInfo.isSuperAdmin

    // Project Management
    case "view_all_projects":
      return roleInfo.canViewProjects === "all"
    case "view_department_projects":
      return roleInfo.canViewProjects === "all" || (roleInfo.canViewProjects === "department" && targetDepartment === userDepartment)
    case "view_project":
      if (roleInfo.canViewProjects === "all") return true
      if (roleInfo.canViewProjects === "department") return targetDepartment === userDepartment
      return roleInfo.canViewProjects === "involved"
    case "manage_project":
      return roleInfo.isProjectLeader || roleInfo.isAdmin || roleInfo.isSuperAdmin
    case "delete_project":
      return roleInfo.isSuperAdmin

    // Dashboards
    case "access_admin_dashboard":
      return roleInfo.isSuperAdmin
    case "access_department_dashboard":
      return roleInfo.isAdmin
    case "access_project_dashboard":
      return roleInfo.isProjectLeader
    case "access_team_dashboard":
      return roleInfo.isTeamMember
    case "access_staff_dashboard":
      return roleInfo.isStaffAdmin

    default:
      return false
  }
}

/**
 * Get the default dashboard view for a role
 */
export function getDefaultView(role: UserRole): string {
  const roleInfo = ROLE_INFO[role]
  if (roleInfo.isSuperAdmin) return "admin-dashboard"
  if (roleInfo.isAdmin) return "admin-dashboard" // Will map to DeptAdminDashboard later
  if (roleInfo.isProjectLeader) return "admin-dashboard" // Will map to ProjectLeaderDashboard
  if (roleInfo.isStaffAdmin) return "users"
  return "admin-dashboard" // Will map to TeamMemberDashboard
}

export { ROLE_INFO, type UserRole, type Department, type RoleInfo }
