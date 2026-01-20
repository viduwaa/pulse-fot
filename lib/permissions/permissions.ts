// Permission checking utilities

import type { UserRole } from "../types/user"
import type { DepartmentCode } from "../types/department"
import { ROLE_INFO } from "../types/user"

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

  // Category permissions
  | "manage_categories"
  | "manage_templates"

  // Report permissions
  | "view_system_reports"
  | "view_department_reports"
  | "view_personal_reports"

  // Settings permissions
  | "manage_system_settings"
  | "manage_department_settings"

export interface PermissionContext {
  userRole: UserRole
  userDepartment: DepartmentCode
  targetDepartment?: DepartmentCode
  targetUserId?: string
  targetUserRole?: UserRole
  taskCreatorId?: string
  isAssignedToTask?: boolean
}

/**
 * Check if user has a specific permission
 */
export function hasPermission(permission: Permission, context: PermissionContext): boolean {
  const { userRole, userDepartment, targetDepartment, targetUserRole } = context
  const roleInfo = ROLE_INFO[userRole]

  switch (permission) {
    // User permissions
    case "view_all_users":
      return roleInfo.isSuperAdmin

    case "view_department_users":
      return (
        (roleInfo.isSuperAdmin || roleInfo.isAdmin || roleInfo.isStaffAdmin) &&
        (!targetDepartment || targetDepartment === userDepartment)
      )

    case "create_user":
      if (roleInfo.isSuperAdmin) return true
      if ((roleInfo.isAdmin || roleInfo.isStaffAdmin) && targetDepartment === userDepartment) {
        // Can't create admin or super admin roles
        if (targetUserRole && (targetUserRole === "super_admin" || targetUserRole === "admin")) {
          return false
        }
        return true
      }
      return false

    case "update_user":
      if (roleInfo.isSuperAdmin) return true
      if ((roleInfo.isAdmin || roleInfo.isStaffAdmin) && targetDepartment === userDepartment) {
        // Can't update admin or super admin
        if (targetUserRole && (targetUserRole === "super_admin" || targetUserRole === "admin")) {
          return false
        }
        return true
      }
      return false

    case "delete_user":
      return roleInfo.isSuperAdmin

    case "manage_roles":
      if (roleInfo.canManageRoles === "all") return true
      if (roleInfo.canManageRoles === "limited" && targetDepartment === userDepartment) return true
      return false

    // Task permissions
    case "view_all_tasks":
      return roleInfo.isSuperAdmin

    case "view_department_tasks":
      return roleInfo.isSuperAdmin || (roleInfo.isAdmin && (!targetDepartment || targetDepartment === userDepartment))

    case "view_assigned_tasks":
      return true // All authenticated users can view their assigned tasks

    case "create_task":
      return roleInfo.canAssignTasks !== "none"

    case "update_task":
      if (roleInfo.isSuperAdmin || roleInfo.isAdmin) return true
      if (roleInfo.isProjectLeader && context.isAssignedToTask) return true
      if (roleInfo.isTeamMember && context.isAssignedToTask) return true
      return false

    case "delete_task":
      return roleInfo.isSuperAdmin || roleInfo.isAdmin

    case "assign_task":
      if (roleInfo.canAssignTasks === "all") return true
      if (roleInfo.canAssignTasks === "department" && targetDepartment === userDepartment) return true
      if (roleInfo.canAssignTasks === "project") return true
      return false

    case "delegate_task":
      return roleInfo.isProjectLeader || roleInfo.isAdmin || roleInfo.isSuperAdmin

    // Category permissions
    case "manage_categories":
      return roleInfo.isSuperAdmin

    case "manage_templates":
      return roleInfo.isSuperAdmin || roleInfo.isAdmin

    // Report permissions
    case "view_system_reports":
      return roleInfo.isSuperAdmin

    case "view_department_reports":
      return roleInfo.isSuperAdmin || roleInfo.isAdmin

    case "view_personal_reports":
      return true // All users can view their own reports

    // Settings permissions
    case "manage_system_settings":
      return roleInfo.isSuperAdmin

    case "manage_department_settings":
      return roleInfo.isSuperAdmin || roleInfo.isStaffAdmin

    default:
      return false
  }
}

/**
 * Get all permissions for a role
 */
export function getPermissionsForRole(role: UserRole): Permission[] {
  const allPermissions: Permission[] = [
    "view_all_users",
    "view_department_users",
    "create_user",
    "update_user",
    "delete_user",
    "manage_roles",
    "view_all_tasks",
    "view_department_tasks",
    "view_assigned_tasks",
    "create_task",
    "update_task",
    "delete_task",
    "assign_task",
    "delegate_task",
    "manage_categories",
    "manage_templates",
    "view_system_reports",
    "view_department_reports",
    "view_personal_reports",
    "manage_system_settings",
    "manage_department_settings",
  ]

  return allPermissions.filter((permission) =>
    hasPermission(permission, {
      userRole: role,
      userDepartment: "ITT", // Use default for checking base permissions
    }),
  )
}
