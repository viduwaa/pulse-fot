// Department-related type definitions

export type DepartmentCode = "ITT" | "MTT" | "BPT" | "FDT" | "EET"

export interface Department {
  id: string
  code: DepartmentCode
  name: string
  fullName: string
  description?: string
  color: string
  headId?: string
  headName?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface DepartmentStats {
  totalUsers: number
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  activeProjects: number
}

export interface DepartmentWithStats extends Department {
  stats: DepartmentStats
}

export const DEPARTMENTS: { code: DepartmentCode; name: string; fullName: string; color: string }[] = [
  { code: "ITT", name: "ITT", fullName: "Information Technology", color: "#3B82F6" },
  { code: "MTT", name: "MTT", fullName: "Materials Technology", color: "#8B5CF6" },
  { code: "BPT", name: "BPT", fullName: "Bio Process Technology", color: "#10B981" },
  { code: "FDT", name: "FDT", fullName: "Food Technology", color: "#F59E0B" },
  { code: "EET", name: "EET", fullName: "Electrical & Electronic Technology", color: "#EF4444" },
]

export function getDepartmentInfo(code: DepartmentCode) {
  return DEPARTMENTS.find((d) => d.code === code)
}
