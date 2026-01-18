"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth"
import { Sidebar } from "@/components/dashboard/shared/sidebar"
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard"
import { ProjectLeaderDashboard } from "@/components/dashboard/views/project-leader-dashboard"
import { TeamMemberDashboard } from "@/components/dashboard/views/team-member-dashboard"
import { StaffAdminDashboard } from "@/components/dashboard/views/staff-admin-dashboard"
import { TasksView } from "@/components/dashboard/views/tasks-view"
import { UsersView } from "@/components/dashboard/views/users"
import { CategoriesView } from "@/components/dashboard/views/categories-view"
import { ReportsView } from "@/components/dashboard/views/reports"
import { SettingsView } from "@/components/dashboard/views/settings-view"
import { TaskDetailView } from "@/components/dashboard/views/task-detail"
import { KanbanView } from "@/components/dashboard/views/kanban"
import { NotificationsCenter } from "@/components/dashboard/views/notifications-center"
import { ProfileView } from "@/components/dashboard/views/profile"
import { useRoleStore } from "@/lib/store/use-role-store"
import { ROLE_INFO } from "@/lib/access"
import { Loader2 } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { WorkloadView } from "@/components/dashboard/views/workload-view"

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
      <div className="flex h-screen bg-background">
        {/* Sidebar Skeleton */}
        <div className="w-64 border-r border-border bg-card p-4 space-y-6">
          <div className="flex items-center gap-3 px-2">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <div className="space-y-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-10 w-full rounded-lg" />
            ))}
          </div>
          <div className="absolute bottom-4 left-4 right-4 space-y-2">
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        </div>

        {/* Main Content Skeleton */}
        <div className="flex-1 p-8 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="h-5 w-48" />
            </div>
            <Skeleton className="h-10 w-28" />
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="border border-border/50 rounded-xl p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="w-14 h-14 rounded-2xl" />
                </div>
              </div>
            ))}
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-9 gap-6">
            <div className="col-span-5 border border-border/50 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-lg" />
                ))}
              </div>
            </div>
            <div className="col-span-4 border border-border/50 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-44" />
                </div>
              </div>
              <div className="h-[280px] flex items-center justify-center">
                <Skeleton className="w-48 h-48 rounded-full" />
              </div>
            </div>
          </div>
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
        return <ReportsView userRole={userRole} userDepartmentId={profile.departmentId} />
      case "settings":
        return <SettingsView currentUserRole={userRole} currentUserDepartment={userDepartment} />
      case "profile":
        return <ProfileView />
      case "task-detail":
        return (
          <TaskDetailView
            taskId={selectedTaskId}
            onBack={() => setNavigate(isAdmin ? "tasks" : "admin-dashboard")}
            currentUserId={profile.id}
            currentUserRole={userRole}
          />
        )
    }

    // Role-Specific Dashboard Views
    if (currentView === "admin-dashboard" || !currentView) {
      if (isSuperAdmin || isAdmin) {
        return <AdminDashboard onTaskSelect={setTaskSelect} onNavigate={setNavigate} />
      }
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
