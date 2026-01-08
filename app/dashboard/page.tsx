"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/shared/sidebar"
import { AdminDashboard } from "@/components/dashboard/views/admin-dashboard"
import { ProjectLeaderDashboard } from "@/components/dashboard/views/project-leader-dashboard"
import { TeamMemberDashboard } from "@/components/dashboard/views/team-member-dashboard"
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
import type { ViewType, UserRole, Department } from "@/lib/types"
import { ROLE_INFO } from "@/lib/types"

export default function DashboardPage() {
  const [currentView, setCurrentView] = useState<ViewType>("admin-dashboard")
  const [userRole, setUserRole] = useState<UserRole>("super_admin")
  const [userDepartment] = useState<Department>("IT")
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)

  const handleNavigate = (view: ViewType | string) => {
    setCurrentView(view as ViewType)
    if (view !== "task-detail") {
      setSelectedTaskId(null)
    }
  }

  const handleTaskSelect = (taskId: string) => {
    setSelectedTaskId(taskId)
    setCurrentView("task-detail")
  }

  const handleRoleChange = (role: UserRole) => {
    setUserRole(role)
    const newRoleInfo = ROLE_INFO[role]
    if (newRoleInfo.isStaffAdmin) {
      setCurrentView("settings")
    } else {
      setCurrentView("admin-dashboard")
    }
  }

  const roleInfo = ROLE_INFO[userRole]
  const isSuperAdmin = roleInfo.isSuperAdmin
  const isAdmin = roleInfo.isAdmin
  const isProjectLeader = roleInfo.isProjectLeader
  const isTeamMember = roleInfo.isTeamMember
  const isStaffAdmin = roleInfo.isStaffAdmin

  const renderView = () => {
    if (isStaffAdmin) {
      switch (currentView) {
        case "users":
          return <UsersView currentUserRole={userRole} currentUserDepartment={userDepartment} />
        case "settings":
          return <SettingsView currentUserRole={userRole} currentUserDepartment={userDepartment} />
        case "profile":
          return <ProfileView currentUserRole={userRole} currentUserDepartment={userDepartment} />
        default:
          return <SettingsView currentUserRole={userRole} currentUserDepartment={userDepartment} />
      }
    }

    switch (currentView) {
      case "admin-dashboard":
        if (isProjectLeader) {
          return <ProjectLeaderDashboard />
        }
        if (isTeamMember) {
          return <TeamMemberDashboard />
        }
        return <AdminDashboard onTaskSelect={handleTaskSelect} onNavigate={handleNavigate} />
      case "tasks":
        return <TasksView onTaskSelect={handleTaskSelect} currentUserRole={userRole} />
      case "kanban":
        return <KanbanView onTaskSelect={handleTaskSelect} />
      case "notifications":
        return <NotificationsCenter onTaskSelect={handleTaskSelect} />
      case "workload":
        return <WorkloadView onTaskSelect={handleTaskSelect} />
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
            onBack={() => handleNavigate(isAdmin ? "tasks" : "admin-dashboard")}
          />
        )
      default:
        return <AdminDashboard onTaskSelect={handleTaskSelect} onNavigate={handleNavigate} />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        currentView={currentView}
        onNavigate={handleNavigate}
        userRole={userRole}
        onRoleChange={handleRoleChange}
        userDepartment={userDepartment}
      />
      <main className="flex-1 overflow-auto scrollbar-thin">{renderView()}</main>
    </div>
  )
}
