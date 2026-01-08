// User-related type definitions

export type UserRole =
  | "super_admin" // Dean/Developer - Full system access
  | "admin" // Department Head - Department-level access
  | "project_leader" // Senior Lecturer - Project-level access
  | "team_member" // Lecturer - Task-level access
  | "staff_admin" // Administrative Staff - User management only

export type LecturerType = "senior" | "junior" | "temporary" | "demonstrator"

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  fullName: string
  employeeId?: string
  phone?: string
  avatarUrl?: string
  role: UserRole
  lecturerType?: LecturerType
  departmentId: string
  departmentCode: string
  departmentName: string
  isActive: boolean
  isEmailVerified: boolean
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
}

export interface UserCreateInput {
  email: string
  firstName: string
  lastName: string
  role: UserRole
  lecturerType?: LecturerType
  departmentId: string
  phone?: string
  employeeId?: string
}

export interface UserUpdateInput {
  firstName?: string
  lastName?: string
  phone?: string
  avatarUrl?: string
  role?: UserRole
  lecturerType?: LecturerType
  isActive?: boolean
}

export interface RoleInfo {
  label: string
  description: string
  canCreateUsers: boolean
  canManageRoles: "all" | "limited" | "none"
  canAssignTasks: "all" | "department" | "project" | "own" | "none"
  canViewProjects: "all" | "department" | "involved" | "own" | "none"
  canManageUsers: "all" | "department" | "project" | "none"
  isSuperAdmin: boolean
  isAdmin: boolean
  isProjectLeader: boolean
  isTeamMember: boolean
  isStaffAdmin: boolean
}

export const ROLE_INFO: Record<UserRole, RoleInfo> = {
  super_admin: {
    label: "Super Admin",
    description: "Full system access - Can manage everything",
    canCreateUsers: true,
    canManageRoles: "all",
    canAssignTasks: "all",
    canViewProjects: "all",
    canManageUsers: "all",
    isSuperAdmin: true,
    isAdmin: true,
    isProjectLeader: false,
    isTeamMember: false,
    isStaffAdmin: false,
  },
  admin: {
    label: "Admin",
    description: "Department-level access - Limited to their department",
    canCreateUsers: true,
    canManageRoles: "limited",
    canAssignTasks: "department",
    canViewProjects: "department",
    canManageUsers: "department",
    isSuperAdmin: false,
    isAdmin: true,
    isProjectLeader: false,
    isTeamMember: false,
    isStaffAdmin: false,
  },
  project_leader: {
    label: "Project Leader",
    description: "Project-level access - Only their involved projects",
    canCreateUsers: false,
    canManageRoles: "none",
    canAssignTasks: "project",
    canViewProjects: "involved",
    canManageUsers: "project",
    isSuperAdmin: false,
    isAdmin: false,
    isProjectLeader: true,
    isTeamMember: false,
    isStaffAdmin: false,
  },
  team_member: {
    label: "Team Member",
    description: "Limited access - Only their own tasks and involved projects",
    canCreateUsers: false,
    canManageRoles: "none",
    canAssignTasks: "none",
    canViewProjects: "involved",
    canManageUsers: "none",
    isSuperAdmin: false,
    isAdmin: false,
    isProjectLeader: false,
    isTeamMember: true,
    isStaffAdmin: false,
  },
  staff_admin: {
    label: "Staff Admin",
    description: "Administrative staff - Can manage users in their department",
    canCreateUsers: true,
    canManageRoles: "limited",
    canAssignTasks: "department",
    canViewProjects: "department",
    canManageUsers: "department",
    isSuperAdmin: false,
    isAdmin: false,
    isProjectLeader: false,
    isTeamMember: false,
    isStaffAdmin: true,
  },
}

export const LECTURER_TYPES: Record<LecturerType, { label: string; color: string }> = {
  senior: { label: "Senior Lecturer", color: "bg-blue-100 text-blue-800" },
  junior: { label: "Junior Lecturer", color: "bg-green-100 text-green-800" },
  temporary: { label: "Temporary Lecturer", color: "bg-yellow-100 text-yellow-800" },
  demonstrator: { label: "Demonstrator", color: "bg-purple-100 text-purple-800" },
}
