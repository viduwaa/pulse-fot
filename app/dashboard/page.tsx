"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth"
import { Sidebar } from "@/components/dashboard/shared/sidebar"
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard"
import { ProjectLeaderDashboard } from "@/components/dashboard/views/project-leader-dashboard"
import { TeamMemberDashboard } from "@/components/dashboard/views/team-member-dashboard"
import { DeptAdminDashboard } from "@/components/dashboard/views/dept-admin-dashboard"
import { StaffAdminDashboard } from "@/components/dashboard/views/staff-admin-dashboard"
import { TasksView } from "@/components/dashboard/views/tasks-view"
import { UsersView } from "@/components/dashboard/views/users-view"
import { CategoriesView } from "@/components/dashboard/views/categories-view"
import { ReportsView } from "@/components/dashboard/views/reports-view"
import { SettingsView } from "@/components/dashboard/views/settings-view"
import { TaskDetailView } from "@/components/dashboard/views/task-detail-view"
import { KanbanView } from "@/components/dashboard/views/kanban-view"
import { NotificationsCenter } from "@/components/dashboard/views/notifications-center"
import { WorkloadView } from "@/components/dashboard/views/workload-view"
import { ProfileView } from "@/components/dashboard/views/profile-view"
import { useRoleStore } from "@/lib/store/use-role-store"
import { ROLE_INFO } from "@/lib/access"
import { Loader2 } from "lucide-react"

export default function DashboardPage() {
  const { profile, isLoading, isAuthenticated, error } = useAuth()
  const {
    currentView,
    selectedTaskId,
    setNavigate,
    setTaskSelect,
    setRole,
    setDepartment,
  } = useRoleStore()

  // Sync auth profile to role store (for backward compatibility with existing components)
  useEffect(() => {
    if (profile) {
      setRole(profile.role)
      setDepartment(profile.departmentCode)
    }
  }, [profile, setRole, setDepartment])

  // Hydration handling
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated && mounted) {
      window.location.href = '/login'
    }
  }, [isLoading, isAuthenticated, mounted])

  if (!mounted || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4 max-w-md px-4">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <span className="text-2xl">⚠️</span>
          </div>
          <h1 className="text-xl font-semibold">Access Denied</h1>
          <p className="text-muted-foreground">{error}</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
          >
            Return to Login
          </button>
        </div>
      </div>
    )
  }

  if (!profile) return null

  // Use profile role from database
  const userRole = profile.role
  const userDepartment = profile.departmentCode
  const roleInfo = ROLE_INFO[userRole]
  const isSuperAdmin = roleInfo.isSuperAdmin
  const isAdmin = roleInfo.isAdmin
  const isProjectLeader = roleInfo.isProjectLeader
  const isTeamMember = roleInfo.isTeamMember
  const isStaffAdmin = roleInfo.isStaffAdmin

  const renderView = () => {
    // Basic Routing for shared views
    switch (currentView) {
      case "tasks":
        return <TasksView onTaskSelect={setTaskSelect} currentUserRole={userRole} />
      case "kanban":
        return <KanbanView onTaskSelect={setTaskSelect} />
      case "notifications":
        return <NotificationsCenter onTaskSelect={setTaskSelect} />
      case "workload":
        return <WorkloadView onTaskSelect={setTaskSelect} />
      case "users":
        return <UsersView currentUserRole={userRole} currentUserDepartment={userDepartment} />
      case "categories":
        return <CategoriesView />
      case "reports":
        return <ReportsView />
      case "settings":
        return <SettingsView currentUserRole={userRole} currentUserDepartment={userDepartment} />
      case "profile":
        return <ProfileView currentUserRole={userRole} currentUserDepartment={userDepartment} />
      case "task-detail":
        return (
          <TaskDetailView
            taskId={selectedTaskId}
            onBack={() => setNavigate(isAdmin ? "tasks" : "admin-dashboard")}
          />
        )
    }

    // Role-Specific Dashboard Views
    if (currentView === "admin-dashboard" || !currentView) {
      if (isSuperAdmin) return <AdminDashboard onTaskSelect={setTaskSelect} onNavigate={setNavigate} />
      if (isAdmin) return <DeptAdminDashboard />
      if (isProjectLeader) return <ProjectLeaderDashboard />
      if (isTeamMember) return <TeamMemberDashboard />
      if (isStaffAdmin) return <StaffAdminDashboard />
    }

    // Default Fallback
    return <AdminDashboard onTaskSelect={setTaskSelect} onNavigate={setNavigate} />
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto scrollbar-thin">{renderView()}</main>
    </div>
  )
}
