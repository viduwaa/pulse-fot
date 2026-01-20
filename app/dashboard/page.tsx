"use client"

import { useAuth } from "@/lib/auth"
import { ROLE_INFO } from "@/lib/types"
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard"
import { ProjectLeaderDashboard } from "@/components/dashboard/views/project-leader-dashboard"
import { TeamMemberDashboard } from "@/components/dashboard/views/team-member-dashboard"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function DashboardPage() {
  const { profile } = useAuth()
  const router = useRouter()

  // Redirect staff_admin directly to users page
  useEffect(() => {
    if (profile && ROLE_INFO[profile.role]?.isStaffAdmin) {
      router.replace('/dashboard/users')
    }
  }, [profile, router])

  if (!profile) return null

  const userRole = profile.role
  const roleInfo = ROLE_INFO[userRole]

  // Staff admin is redirected to users page
  if (roleInfo.isStaffAdmin) {
    return null
  }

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
    return <ProjectLeaderDashboard onTaskSelect={handleTaskSelect} onNavigate={handleNavigate} />
  }
  if (roleInfo.isTeamMember) {
    return <TeamMemberDashboard onTaskSelect={handleTaskSelect} onNavigate={handleNavigate} />
  }

  // Fallback
  return <AdminDashboard onTaskSelect={handleTaskSelect} onNavigate={handleNavigate} />
}
