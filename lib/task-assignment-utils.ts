import type { UserRole, Department } from "./types"
import { ROLE_INFO } from "./types"

export interface TaskAssignmentContext {
  userId: string
  userRole: UserRole
  userDepartment: Department
  userProjectIds: string[]
  targetUserRole?: UserRole
  targetUserDepartment?: Department
  projectId?: string
}

/**
 * Determine who can be assigned a task based on role hierarchy
 */
export function getAssignableUsers(context: TaskAssignmentContext): UserRole[] {
  const roleInfo = ROLE_INFO[context.userRole]

  // Super admin can assign to anyone
  if (roleInfo.isSuperAdmin) {
    return ["super_admin", "admin", "project_leader", "team_member"]
  }

  // Admin can assign to their department and below
  if (roleInfo.isAdmin) {
    return ["project_leader", "team_member"]
  }

  // Project leader can assign to team members in their project
  if (roleInfo.isProjectLeader) {
    return ["team_member"]
  }

  // Team members cannot assign tasks
  return []
}

/**
 * Validate if a user can assign a task to another user
 */
export function canAssignTaskToUser(context: TaskAssignmentContext): boolean {
  const { userRole, userDepartment, targetUserRole, targetUserDepartment, projectId } = context

  const assignerRoleInfo = ROLE_INFO[userRole]
  const assigneeRoleInfo = ROLE_INFO[targetUserRole || "team_member"]

  // Super admin can assign to anyone
  if (assignerRoleInfo.isSuperAdmin) {
    return true
  }

  // Admin can assign within their department
  if (assignerRoleInfo.isAdmin && targetUserDepartment === userDepartment) {
    // Cannot assign to other admins or super admins
    if (assigneeRoleInfo.isAdmin || assigneeRoleInfo.isSuperAdmin) {
      return false
    }
    return true
  }

  // Project leader can assign to team members in their project
  if (assignerRoleInfo.isProjectLeader && assigneeRoleInfo.isTeamMember) {
    // In a real app, you'd check if both are in the same project
    return true
  }

  return false
}

/**
 * Filter tasks based on user role permissions
 */
export function filterTasksByRole(
  tasks: Array<{ id: string; createdBy: string; assignedTo: string[]; department?: Department }>,
  userRole: UserRole,
  userId: string,
  userDepartment: Department,
  userProjectIds: string[],
): Array<{ id: string; createdBy: string; assignedTo: string[]; department?: Department }> {
  const roleInfo = ROLE_INFO[userRole]

  // Super admin sees all tasks
  if (roleInfo.isSuperAdmin) {
    return tasks
  }

  // Admin sees all tasks in their department
  if (roleInfo.isAdmin) {
    return tasks.filter((task) => task.department === userDepartment)
  }

  // Project leader sees tasks in their projects
  if (roleInfo.isProjectLeader) {
    // In a real app, you'd check the project association
    return tasks.filter((task) => task.assignedTo.includes(userId) || task.createdBy === userId)
  }

  // Team member sees only their assigned tasks
  if (roleInfo.isTeamMember) {
    return tasks.filter((task) => task.assignedTo.includes(userId))
  }

  return []
}

/**
 * Get task assignment restrictions based on role
 */
export function getTaskAssignmentRestrictions(userRole: UserRole) {
  const roleInfo = ROLE_INFO[userRole]

  return {
    canAssignToAll: roleInfo.canAssignTasks === "all",
    canAssignToDepartment: roleInfo.canAssignTasks === "department",
    canAssignToProject: roleInfo.canAssignTasks === "project",
    canAssignToOwn: roleInfo.canAssignTasks === "own",
    cannotAssign: roleInfo.canAssignTasks === "none",
    assignableLevels: {
      super_admin: roleInfo.isSuperAdmin,
      admin: roleInfo.isAdmin || roleInfo.isSuperAdmin,
      project_leader: roleInfo.isProjectLeader || roleInfo.isAdmin || roleInfo.isSuperAdmin,
      team_member: true,
    },
  }
}

/**
 * Check if a user can update another user's task
 */
export function canUpdateTask(context: TaskAssignmentContext & { taskCreatedBy: string }): boolean {
  const { userRole, userId, taskCreatedBy, targetUserRole } = context

  const roleInfo = ROLE_INFO[userRole]

  // Super admin can update any task
  if (roleInfo.isSuperAdmin) {
    return true
  }

  // Admin can update tasks in their department
  if (roleInfo.isAdmin) {
    return true // In real app, check department ownership
  }

  // Project leader can update their own tasks or team member tasks
  if (roleInfo.isProjectLeader) {
    return userId === taskCreatedBy || ROLE_INFO[targetUserRole || "team_member"].isTeamMember
  }

  // Team member can only update their own tasks
  if (roleInfo.isTeamMember) {
    return userId === taskCreatedBy
  }

  return false
}

/**
 * Determine what operations are available for a task based on user role
 */
export function getTaskOperations(context: TaskAssignmentContext & { taskAssignedTo: string[] }) {
  const { userRole, userId, taskAssignedTo } = context
  const isAssignedToTask = taskAssignedTo.includes(userId)
  const roleInfo = ROLE_INFO[userRole]

  return {
    canView: true, // Assuming access control is already checked
    canEdit: roleInfo.isAdmin || roleInfo.isSuperAdmin || (roleInfo.isProjectLeader && isAssignedToTask),
    canUpdate: roleInfo.isAdmin || roleInfo.isSuperAdmin || isAssignedToTask,
    canDelegate: roleInfo.isProjectLeader || roleInfo.isAdmin,
    canReassign: roleInfo.isAdmin || roleInfo.isSuperAdmin,
    canComplete: isAssignedToTask || roleInfo.isAdmin,
    canComment: true,
    canAttachFiles: true,
  }
}
