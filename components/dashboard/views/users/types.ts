// User Management Types and Utilities

import type { UserRole, Department, LecturerType } from "@/lib/types"

// ============ User Data Types ============

export interface UserTask {
  id: string
  title: string
  status: "pending" | "in_progress" | "completed" | "overdue"
  dueDate?: string
}

export interface UserData {
  id: string
  name: string
  email: string
  phone?: string
  employeeId?: string
  role: UserRole
  department: Department
  lecturerType: LecturerType
  status: "active" | "inactive"
  activeTasks: number
  completedTasks: number
  overdueTasks: number
  lastActive: string
  joinedDate: string
  projectCompletionRate: number
  lateClockIns: number
  recentTasks: UserTask[]
}

export interface NewUserForm {
  name: string
  email: string
  phone: string
  address: string
  role: UserRole
  department: Department
  lecturerType: LecturerType
  employeeId: string
  joinDate: string
  qualifications: string
  specialization: string
  notes: string
  status: string
}

// ============ Utility Functions ============

export const getPerformanceColor = (rate: number) => {
  if (rate >= 85) return { bg: "bg-emerald-500/10", text: "text-emerald-600", border: "border-emerald-500" }
  if (rate >= 70) return { bg: "bg-amber-500/10", text: "text-amber-600", border: "border-amber-500" }
  return { bg: "bg-red-500/10", text: "text-red-600", border: "border-red-500" }
}

export const getLatenessColor = (count: number) => {
  if (count === 0) return { bg: "bg-emerald-500/10", text: "text-emerald-600", badge: "bg-emerald-500" }
  if (count <= 3) return { bg: "bg-amber-500/10", text: "text-amber-600", badge: "bg-amber-500" }
  return { bg: "bg-red-500/10", text: "text-red-600", badge: "bg-red-500" }
}

export const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")

// ============ Mock Data ============

export const mockUsers: UserData[] = [
  {
    id: "1",
    name: "Dr. Kamal Perera",
    email: "kamal@tec.rjt.ac.lk",
    role: "admin",
    department: "ITT",
    lecturerType: "senior",
    status: "active",
    activeTasks: 8,
    completedTasks: 15,
    overdueTasks: 1,
    lastActive: "2025-01-08T10:30:00",
    joinedDate: "2020-03-15",
    projectCompletionRate: 85,
    lateClockIns: 3,
    recentTasks: [
      { id: "t1", title: "Website Redesign Review", status: "in_progress", dueDate: "2025-01-15" },
      { id: "t2", title: "API Integration Testing", status: "pending", dueDate: "2025-01-20" },
      { id: "t3", title: "Mobile App Documentation", status: "in_progress", dueDate: "2025-01-18" },
    ],
  },
  {
    id: "2",
    name: "Dr. Nimal Silva",
    email: "nimal@tec.rjt.ac.lk",
    role: "project_leader",
    department: "ITT",
    lecturerType: "senior",
    status: "active",
    activeTasks: 5,
    completedTasks: 22,
    overdueTasks: 0,
    lastActive: "2025-01-08T09:15:00",
    joinedDate: "2019-06-20",
    projectCompletionRate: 95,
    lateClockIns: 1,
    recentTasks: [
      { id: "t4", title: "Database Migration Plan", status: "in_progress", dueDate: "2025-01-12" },
      { id: "t5", title: "Security Audit Report", status: "pending", dueDate: "2025-01-25" },
    ],
  },
  {
    id: "3",
    name: "Ms. Kumari Fernando",
    email: "kumari@tec.rjt.ac.lk",
    role: "team_member",
    department: "ITT",
    lecturerType: "junior",
    status: "active",
    activeTasks: 3,
    completedTasks: 8,
    overdueTasks: 2,
    lastActive: "2025-01-07T16:45:00",
    joinedDate: "2022-01-10",
    projectCompletionRate: 65,
    lateClockIns: 8,
    recentTasks: [
      { id: "t6", title: "Student Portal UI", status: "overdue", dueDate: "2025-01-05" },
      { id: "t7", title: "Backend Development", status: "in_progress", dueDate: "2025-01-22" },
    ],
  },
  {
    id: "4",
    name: "Mr. Saman Jayasinghe",
    email: "saman@tec.rjt.ac.lk",
    role: "team_member",
    department: "ITT",
    lecturerType: "temporary",
    status: "inactive",
    activeTasks: 0,
    completedTasks: 5,
    overdueTasks: 0,
    lastActive: "2024-12-20T14:00:00",
    joinedDate: "2023-09-01",
    projectCompletionRate: 100,
    lateClockIns: 0,
    recentTasks: [],
  },
  {
    id: "5",
    name: "Prof. Bandara Rathnayake",
    email: "bandara@tec.rjt.ac.lk",
    role: "admin",
    department: "EET",
    lecturerType: "senior",
    status: "active",
    activeTasks: 6,
    completedTasks: 18,
    overdueTasks: 0,
    lastActive: "2025-01-08T11:00:00",
    joinedDate: "2015-08-01",
    projectCompletionRate: 92,
    lateClockIns: 2,
    recentTasks: [
      { id: "t8", title: "Lab Equipment Upgrade", status: "in_progress", dueDate: "2025-01-30" },
      { id: "t9", title: "Research Initiative Planning", status: "pending", dueDate: "2025-02-05" },
      { id: "t10", title: "Industry Partnership Docs", status: "in_progress", dueDate: "2025-01-28" },
    ],
  },
  {
    id: "6",
    name: "Dr. Chamari Wijesinghe",
    email: "chamari@tec.rjt.ac.lk",
    role: "project_leader",
    department: "BPT",
    lecturerType: "senior",
    status: "active",
    activeTasks: 4,
    completedTasks: 12,
    overdueTasks: 1,
    lastActive: "2025-01-08T08:30:00",
    joinedDate: "2018-02-15",
    projectCompletionRate: 78,
    lateClockIns: 5,
    recentTasks: [
      { id: "t11", title: "Biotech Research Report", status: "overdue", dueDate: "2025-01-02" },
      { id: "t12", title: "Lab Documentation Update", status: "in_progress", dueDate: "2025-01-16" },
    ],
  },
  {
    id: "7",
    name: "Mr. Ruwan Dissanayake",
    email: "ruwan@tec.rjt.ac.lk",
    role: "team_member",
    department: "FDT",
    lecturerType: "demonstrator",
    status: "active",
    activeTasks: 2,
    completedTasks: 4,
    overdueTasks: 0,
    lastActive: "2025-01-08T07:45:00",
    joinedDate: "2024-01-15",
    projectCompletionRate: 88,
    lateClockIns: 4,
    recentTasks: [
      { id: "t13", title: "Food Safety Program", status: "in_progress", dueDate: "2025-01-20" },
    ],
  },
  {
    id: "8",
    name: "Dr. Lakmal Gunasekara",
    email: "lakmal@tec.rjt.ac.lk",
    role: "admin",
    department: "MTT",
    lecturerType: "senior",
    status: "active",
    activeTasks: 7,
    completedTasks: 20,
    overdueTasks: 0,
    lastActive: "2025-01-08T10:00:00",
    joinedDate: "2016-05-20",
    projectCompletionRate: 98,
    lateClockIns: 0,
    recentTasks: [
      { id: "t14", title: "Material Testing Report", status: "in_progress", dueDate: "2025-01-14" },
      { id: "t15", title: "Quality Control Audit", status: "pending", dueDate: "2025-01-22" },
    ],
  },
]
