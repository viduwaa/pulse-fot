"use client"

import { useState } from "react"
import {
  LayoutDashboard,
  ListTodo,
  Users,
  FolderOpen,
  BarChart3,
  Settings,
  ChevronDown,
  LogOut,
  Bell,
  Kanban,
  PieChart,
  Plus,
  Zap,
  type Shield,
  Briefcase,
  Users2,
  Crown,
  UserCircle,
  ClipboardList,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import type { ViewType, UserRole, Department } from "@/lib/types"
import { ROLE_INFO } from "@/lib/types"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"

interface SidebarProps {
  currentView: ViewType
  onNavigate: (view: ViewType) => void
  userRole: UserRole
  onRoleChange: (role: UserRole) => void
  userDepartment?: Department
}

const superadminNavItems = [
  { id: "admin-dashboard" as ViewType, label: "Dashboard", icon: LayoutDashboard },
  { id: "kanban" as ViewType, label: "Board", icon: Kanban },
  { id: "tasks" as ViewType, label: "Tasks", icon: ListTodo, count: 12 },
  { id: "workload" as ViewType, label: "Workload", icon: PieChart },
  { id: "users" as ViewType, label: "User Management", icon: Users },
  { id: "categories" as ViewType, label: "Categories", icon: FolderOpen },
  { id: "reports" as ViewType, label: "Reports", icon: BarChart3 },
]

const departmentHeadNavItems = [
  { id: "admin-dashboard" as ViewType, label: "Dashboard", icon: LayoutDashboard },
  { id: "kanban" as ViewType, label: "Board", icon: Kanban },
  { id: "tasks" as ViewType, label: "Tasks", icon: ListTodo, count: 8 },
  { id: "workload" as ViewType, label: "Workload", icon: PieChart },
  { id: "users" as ViewType, label: "Dept. Users", icon: Users },
  { id: "reports" as ViewType, label: "Reports", icon: BarChart3 },
]

const projectLeaderNavItems = [
  { id: "admin-dashboard" as ViewType, label: "My Projects", icon: Briefcase },
  { id: "kanban" as ViewType, label: "Board", icon: Kanban },
  { id: "tasks" as ViewType, label: "Project Tasks", icon: ListTodo, count: 6 },
  { id: "users" as ViewType, label: "Team Members", icon: Users2 },
  { id: "reports" as ViewType, label: "Project Report", icon: BarChart3 },
]

const teamMemberNavItems = [
  { id: "admin-dashboard" as ViewType, label: "My Dashboard", icon: LayoutDashboard },
  { id: "kanban" as ViewType, label: "My Board", icon: Kanban },
  { id: "tasks" as ViewType, label: "My Tasks", icon: ListTodo, count: 8 },
  { id: "reports" as ViewType, label: "My Analytics", icon: BarChart3 },
]

const staffAdminNavItems = [
  { id: "users" as ViewType, label: "Users", icon: Users },
  { id: "settings" as ViewType, label: "System Settings", icon: Settings },
]

const commonSystemItems = [{ id: "profile" as ViewType, label: "User Profile", icon: UserCircle }]

const adminSystemItems = [{ id: "settings" as ViewType, label: "System Settings", icon: Settings }]

const roleIcons: Record<UserRole, typeof Shield> = {
  super_admin: Crown,
  admin: Users,
  project_leader: Briefcase,
  team_member: Users2,
  staff_admin: ClipboardList,
}

const roleColors: Record<UserRole, string> = {
  super_admin: "bg-primary text-primary-foreground",
  admin: "bg-chart-2 text-white",
  project_leader: "bg-chart-3 text-white",
  team_member: "bg-secondary text-secondary-foreground",
  staff_admin: "bg-amber-500 text-white",
}

export function Sidebar({ currentView, onNavigate, userRole, onRoleChange, userDepartment = "IT" }: SidebarProps) {
  const router = useRouter()
  const roleInfo = ROLE_INFO[userRole]
  const isSuperAdmin = roleInfo.isSuperAdmin
  const isAdmin = roleInfo.isAdmin
  const isProjectLeader = roleInfo.isProjectLeader
  const isTeamMember = roleInfo.isTeamMember
  const isStaffAdmin = roleInfo.isStaffAdmin

  const navItems = isSuperAdmin
    ? superadminNavItems
    : isAdmin
      ? departmentHeadNavItems
      : isProjectLeader
        ? projectLeaderNavItems
        : isStaffAdmin
          ? staffAdminNavItems
          : teamMemberNavItems

  const systemItems = isStaffAdmin
    ? [{ id: "profile" as ViewType, label: "User Profile", icon: UserCircle }]
    : isSuperAdmin || isAdmin
      ? [...commonSystemItems, ...adminSystemItems]
      : commonSystemItems

  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false)

  const handleLogout = () => {
    router.push("/login")
  }

  const RoleIcon = roleIcons[userRole]

  return (
    <>
      <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border">
        {/* Logo/Brand */}
        <div className="h-16 flex items-center px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-sidebar-foreground font-[family-name:var(--font-display)]">
                Pulse
              </h1>
              <p className="text-[11px] text-sidebar-muted">Faculty of Technology</p>
            </div>
          </div>
        </div>

        {/* Quick Actions - Hide for Staff Admin */}
        {(isAdmin || isStaffAdmin) && (
          <div className="px-3 py-3 border-b border-sidebar-border">
            <Button
              className="w-full justify-start bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
              onClick={() => setIsCreateTaskOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          </div>
        )}

        <div className="px-3 py-3 border-b border-sidebar-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <span className="flex items-center gap-2">
                  <Badge className={cn("text-xs gap-1", roleColors[userRole])}>
                    <RoleIcon className="w-3 h-3" />
                    {roleInfo.label}
                  </Badge>
                </span>
                <ChevronDown className="w-4 h-4 text-sidebar-muted" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Switch Role View </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onRoleChange("super_admin")} className="gap-2">
                <Crown className="w-4 h-4" />
                Super Admin
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onRoleChange("admin")} className="gap-2">
                <Users className="w-4 h-4" />
                Admin
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onRoleChange("project_leader")} className="gap-2">
                <Briefcase className="w-4 h-4" />
                Project Leader
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onRoleChange("team_member")} className="gap-2">
                <Users2 className="w-4 h-4" />
                Team Member
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onRoleChange("staff_admin")} className="gap-2">
                <ClipboardList className="w-4 h-4" />
                Staff Admin
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
          <div className="mb-4">
            <p className="px-3 text-[10px] font-semibold text-sidebar-muted uppercase tracking-[0.15em] mb-2">
              {isSuperAdmin
                ? "Operations"
                : isAdmin
                  ? "Department"
                  : isProjectLeader
                    ? "Projects"
                    : isStaffAdmin
                      ? "Administration"
                      : "Workspace"}
            </p>
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive =
                currentView === item.id ||
                (item.id === "admin-dashboard" && currentView === "task-detail" && isAdmin) ||
                (item.id === "admin-dashboard" && currentView === "task-detail" && isTeamMember)

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className={cn("w-4 h-4", isActive && "text-primary")} />
                  {item.label}
                  {"count" in item && item.count && (
                    <Badge variant="secondary" className="ml-auto text-[10px] bg-primary/20 text-primary border-0">
                      {item.count}
                    </Badge>
                  )}
                </button>
              )
            })}
          </div>

          <div>
            <p className="px-3 text-[10px] font-semibold text-sidebar-muted uppercase tracking-[0.15em] mb-2">System</p>
            {systemItems.map((item) => {
              const Icon = item.icon
              const isActive = currentView === item.id

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className={cn("w-4 h-4", isActive && "text-primary")} />
                  {item.label}
                </button>
              )
            })}
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-3 border-t border-sidebar-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-sidebar-accent transition-colors">
                <Avatar className="w-9 h-9 border-2 border-sidebar-border">
                  <AvatarImage src="/professor-avatar.png" />
                  <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">DS</AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left">
                  <p className="text-sm font-medium text-sidebar-foreground">Dr. Silva</p>
                  <p className="text-[11px] text-sidebar-muted">IT Department</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onNavigate("notifications")
                  }}
                  className="relative p-1 hover:bg-sidebar-accent rounded"
                >
                  <Bell className="w-4 h-4 text-sidebar-muted" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full animate-pulse-ring" />
                </button>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onNavigate("profile")}>Profile Settings</DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNavigate("notifications")}>
                Notifications
                <Badge variant="destructive" className="ml-auto text-xs">
                  7
                </Badge>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      <CreateTaskModal
        open={isCreateTaskOpen}
        onOpenChange={setIsCreateTaskOpen}
        currentUserRole={userRole}
        currentUserDepartment={userDepartment}
      />
    </>
  )
}
