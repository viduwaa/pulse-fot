"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  ListTodo,
  Users,
  FolderOpen,
  FolderKanban,
  BarChart3,
  Settings,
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
import type { UserRole } from "@/lib/types"
import { ROLE_INFO } from "@/lib/types"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"
import { useAuth } from "@/lib/auth"
import { useTasks } from "@/lib/hooks/api/use-tasks"
import { useUnreadNotificationCount } from "@/lib/hooks/api/use-notifications"

// Map nav item IDs to URL paths
const getNavPath = (id: string) => {
  if (id === 'admin-dashboard') return '/dashboard'
  return `/dashboard/${id}`
}

const superadminNavItems = [
  { id: "admin-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "kanban", label: "Board", icon: Kanban },
  { id: "tasks", label: "Tasks", icon: ListTodo, count: 12 },
  { id: "workload", label: "Workload", icon: PieChart },
  { id: "users", label: "User Management", icon: Users },
  { id: "categories", label: "Categories", icon: FolderOpen },
  { id: "reports", label: "Reports", icon: BarChart3 },
]

const departmentHeadNavItems = [
  { id: "admin-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "kanban", label: "Board", icon: Kanban },
  { id: "tasks", label: "Tasks", icon: ListTodo, count: 8 },
  { id: "workload", label: "Workload", icon: PieChart },
  { id: "users", label: "Dept. Users", icon: Users },
  { id: "reports", label: "Reports", icon: BarChart3 },
]

const projectLeaderNavItems = [
  { id: "admin-dashboard", label: "My Projects", icon: Briefcase },
  { id: "kanban", label: "Board", icon: Kanban },
  { id: "tasks", label: "Project Tasks", icon: ListTodo, count: 6 },
  { id: "users", label: "Team Members", icon: Users },
  { id: "reports", label: "Project Report", icon: BarChart3 },
]

const teamMemberNavItems = [
  { id: "admin-dashboard", label: "My Dashboard", icon: LayoutDashboard },
  { id: "kanban", label: "My Board", icon: Kanban },
  { id: "tasks", label: "My Tasks", icon: ListTodo, count: 8 },
  { id: "reports", label: "My Analytics", icon: BarChart3 },
]

const staffAdminNavItems = [
  { id: "users", label: "Users", icon: Users },
  { id: "categories", label: "Categories", icon: FolderKanban },
  { id: "settings", label: "System Settings", icon: Settings },
]

const commonSystemItems = [{ id: "profile", label: "User Profile", icon: UserCircle }]

const adminSystemItems = [{ id: "settings", label: "System Settings", icon: Settings }]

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

export function Sidebar() {
  const { profile, signOut } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const userRole = profile?.role || 'team_member'

  const roleInfo = ROLE_INFO[userRole]
  const isSuperAdmin = roleInfo.isSuperAdmin
  const isAdmin = roleInfo.isAdmin
  const isProjectLeader = roleInfo.isProjectLeader
  const isTeamMember = roleInfo.isTeamMember
  const isStaffAdmin = roleInfo.isStaffAdmin

  // Fetch tasks to get dynamic ongoing count
  const { data: tasks } = useTasks()
  const ongoingTaskCount = tasks?.filter(
    (t) => t.status !== 'completed'
  ).length || 0

  // Fetch unread notification count
  const { data: unreadCount = 0 } = useUnreadNotificationCount()

  // Build nav items with dynamic task count
  const getNavItemsWithCount = (items: typeof superadminNavItems) => {
    return items.map(item =>
      item.id === 'tasks' ? { ...item, count: ongoingTaskCount } : item
    )
  }

  const navItems = isSuperAdmin
    ? getNavItemsWithCount(superadminNavItems)
    : isAdmin
      ? getNavItemsWithCount(departmentHeadNavItems)
      : isProjectLeader
        ? getNavItemsWithCount(projectLeaderNavItems)
        : isStaffAdmin
          ? staffAdminNavItems
          : getNavItemsWithCount(teamMemberNavItems)

  const systemItems = isStaffAdmin
    ? [{ id: "profile", label: "User Profile", icon: UserCircle }]
    : isSuperAdmin || isAdmin
      ? [...commonSystemItems, ...adminSystemItems]
      : commonSystemItems

  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    window.location.href = '/login'
  }

  const RoleIcon = roleIcons[userRole]

  // Get user display info from profile or fallback
  const displayName = profile?.fullName || profile?.firstName || 'User'
  const displayInitials = profile
    ? `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase()
    : 'U'
  const displayDepartment = profile?.departmentCode || 'N/A'

  return (
    <>
      <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border gradient-mesh noise-overlay">
        {/* Logo/Brand */}
        <div className="h-16 flex items-center px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-sidebar-foreground font-display">
                Pulse
              </h1>
              <p className="text-[11px] text-sidebar-muted">Faculty of Technology</p>
            </div>
          </div>
        </div>

        {/* Quick Actions - Only for roles that can create/assign tasks (not staff_admin) */}
        {(isSuperAdmin || isAdmin || isProjectLeader) && (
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

        {/* Role Display (Read-only) */}
        <div className="px-3 py-3 border-b border-sidebar-border">
          <div className="flex items-center gap-2 px-3 py-2">
            <Badge className={cn("text-xs gap-1", roleColors[userRole])}>
              <RoleIcon className="w-3 h-3" />
              {roleInfo.label}
            </Badge>
            <span className="text-xs text-sidebar-muted">• {displayDepartment}</span>
          </div>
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
              const navPath = getNavPath(item.id)
              const isActive =
                pathname === navPath ||
                (item.id === 'tasks' && pathname?.startsWith('/dashboard/tasks'))

              return (
                <Link
                  key={item.id}
                  href={navPath}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className={cn("w-4 h-4", isActive && "text-primary")} />
                  {item.label}
                  {("count" in item && (item as { count?: number }).count) ? (
                    <Badge variant="secondary" className="ml-auto text-[10px] bg-primary/20 text-primary border-0">
                      {(item as { count?: number }).count}
                    </Badge>
                  ) : null}
                </Link>
              )
            })}
          </div>

          <div>
            <p className="px-3 text-[10px] font-semibold text-sidebar-muted uppercase tracking-[0.15em] mb-2">System</p>
            {systemItems.map((item) => {
              const Icon = item.icon
              const navPath = getNavPath(item.id)
              const isActive = pathname === navPath

              return (
                <Link
                  key={item.id}
                  href={navPath}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className={cn("w-4 h-4", isActive && "text-primary")} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-3 border-t border-sidebar-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-sidebar-accent transition-colors text-left">
                <Avatar className="w-9 h-9 border-2 border-sidebar-border">
                  <AvatarImage src={profile?.avatarUrl || undefined} />
                  <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                    {displayInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">{displayName}</p>
                  <p className="text-[11px] text-sidebar-muted truncate">{displayDepartment} Department</p>
                </div>
                <div
                  onClick={(e) => {
                    e.stopPropagation()
                    router.push('/dashboard/notifications')
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      e.stopPropagation()
                      router.push('/dashboard/notifications')
                    }
                  }}
                  className="relative p-1 hover:bg-sidebar-accent rounded shrink-0 cursor-pointer"
                >
                  <Bell className="w-4 h-4 text-sidebar-muted" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] bg-destructive rounded-full text-[9px] font-bold text-white flex items-center justify-center px-0.5">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/dashboard/profile')}>Profile Settings</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/dashboard/notifications')}>
                Notifications
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="ml-auto text-xs">
                    {unreadCount}
                  </Badge>
                )}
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
      />
    </>
  )
}
