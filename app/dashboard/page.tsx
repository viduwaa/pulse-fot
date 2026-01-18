"use client"

import { useAuth } from "@/lib/auth"
import { ROLE_INFO } from "@/lib/types"
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard"
import { ProjectLeaderDashboard } from "@/components/dashboard/views/project-leader-dashboard"
import { TeamMemberDashboard } from "@/components/dashboard/views/team-member-dashboard"
import { StaffAdminDashboard } from "@/components/dashboard/views/staff-admin-dashboard"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { profile } = useAuth()
  const router = useRouter()

  if (!profile) return null

  const userRole = profile.role
  const roleInfo = ROLE_INFO[userRole]

  const handleNavigate = (view: string) => {
    router.push(`/dashboard/${view}`)
  }

  const handleTaskSelect = (taskId: string) => {
    router.push(`/dashboard/tasks/${taskId}`)
  }

  // Render role-specific dashboard
  if (roleInfo.isSuperAdmin || roleInfo.isAdmin) {
    return <AdminDashboard onTaskSelect={handleTaskSelect} onNavigate={handleNavigate} />
  }
  if (roleInfo.isProjectLeader) {
    return <ProjectLeaderDashboard />
  }
  if (roleInfo.isStaffAdmin) {
    return <StaffAdminDashboard />
  }
  if (roleInfo.isTeamMember) {
    return <TeamMemberDashboard />
  }

  // Fallback
  return <AdminDashboard onTaskSelect={handleTaskSelect} onNavigate={handleNavigate} />
}
