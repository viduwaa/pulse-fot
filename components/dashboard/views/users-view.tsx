"use client"

import { useState, useMemo } from "react"
import { formatDistanceToNow } from "date-fns"
import { useUserActivity, useUsers, useCreateUser, type User } from "@/lib/hooks/api/use-users"
import { useDepartments } from "@/lib/hooks/api/use-departments"
import {
  Plus,
  Search,
  MoreHorizontal,
  Shield,
  UserMinus,
  Eye,
  Users,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Briefcase,
  Target,
  CalendarClock,
  X,
  Mail,
  MapPin,
  Calendar,
  Clock,
  Activity,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"
import { Switch } from "@/components/ui/switch"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DEPARTMENTS,
  getDepartmentInfo,
  ROLE_INFO,
  LECTURER_TYPES,
  type Department,
  type UserRole,
  type LecturerType,
} from "@/lib/types"

interface UsersViewProps {
  currentUserRole: UserRole
  currentUserDepartment?: Department
}


// Type for mapped user data used in the UI
interface MappedUser {
  id: string
  name: string
  email: string
  role: UserRole
  department: Department
  lecturerType: LecturerType
  status: string
  activeTasks: number
  completedTasks: number
  overdueTasks: number
  lastActive: string
  joinedDate: string
  projectCompletionRate: number
  lateClockIns: number
  activeProjects: Array<{ id: string; name: string; status: "on-track" | "at-risk"; progress: number }>
}

// Map backend user to UI format
function mapUserToUI(user: User): MappedUser {
  return {
    id: user.id,
    name: user.full_name || `${user.first_name} ${user.last_name}`,
    email: user.email,
    role: (user.role || "team_member") as UserRole,
    department: (user.department?.code || "ITT") as Department,
    lecturerType: (user.lecturer_type || "junior") as LecturerType,
    status: user.is_active ? "active" : "inactive",
    activeTasks: user.active_tasks || 0,
    completedTasks: user.completed_tasks || 0,
    overdueTasks: user.overdue_tasks || 0,
    lastActive: user.created_at || new Date().toISOString(),
    joinedDate: user.created_at?.split("T")[0] || new Date().toISOString().split("T")[0],
    projectCompletionRate: user.completed_tasks && (user.completed_tasks + (user.active_tasks || 0)) > 0
      ? Math.round((user.completed_tasks / (user.completed_tasks + (user.active_tasks || 0))) * 100)
      : 0,
    lateClockIns: 0, // Not tracked in backend yet
    activeProjects: [], // Not fetched from backend yet
  }
}


const getPerformanceColor = (rate: number) => {
  if (rate >= 85) return { bg: "bg-emerald-500/10", text: "text-emerald-600", border: "border-emerald-500" }
  if (rate >= 70) return { bg: "bg-amber-500/10", text: "text-amber-600", border: "border-amber-500" }
  return { bg: "bg-red-500/10", text: "text-red-600", border: "border-red-500" }
}

const getLatenessColor = (count: number) => {
  if (count === 0) return { bg: "bg-emerald-500/10", text: "text-emerald-600", badge: "bg-emerald-500" }
  if (count <= 3) return { bg: "bg-amber-500/10", text: "text-amber-600", badge: "bg-amber-500" }
  return { bg: "bg-red-500/10", text: "text-red-600", badge: "bg-red-500" }
}

// Activity log content component
function ActivityLogContent({ userId }: { userId: string }) {
  const { data, isLoading, error } = useUserActivity({ userId, limit: 15 })

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Recent Activity
          </CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-muted mt-2" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Recent Activity
          </CardTitle>
          <CardDescription>Failed to load activity</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Unable to fetch activity logs.</p>
        </CardContent>
      </Card>
    )
  }

  const activities = data?.activities || []

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Recent Activity
        </CardTitle>
        <CardDescription>Latest actions and updates</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No activity recorded yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function UsersView({ currentUserRole, currentUserDepartment }: UsersViewProps) {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [departmentFilter, setDepartmentFilter] = useState<Department | "all">("all")
  const [statusFilter, setStatusFilter] = useState("all")
  // Added performance filter state
  const [performanceFilter, setPerformanceFilter] = useState<"all" | "high" | "medium" | "low">("all")
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards")

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [isUserPanelOpen, setIsUserPanelOpen] = useState(false) // New state for user panel
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<MappedUser | null>(null)

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    role: "team_member" as UserRole, // Default changed to team_member
    department: currentUserDepartment || ("ITT" as Department),
    lecturerType: "junior" as LecturerType,
    employeeId: "",
    joinDate: new Date().toISOString().split("T")[0],
    qualifications: "",
    specialization: "",
    notes: "",
    // Added new fields for create user modal
    status: "active",
  })

  const [newRole, setNewRole] = useState<UserRole>("team_member") // Default changed to team_member

  const roleInfo = ROLE_INFO[currentUserRole]
  if (!roleInfo) {
    console.error("[v0] Invalid user role:", currentUserRole)
    return <div>Error: Invalid user role</div>
  }

  const isSuperAdmin = roleInfo.isSuperAdmin
  const isAdmin = roleInfo.isAdmin
  const isStaffAdmin = roleInfo.isStaffAdmin // New role check

  // Fetch users from the backend
  const { data: usersData, isLoading: isLoadingUsers, error: usersError } = useUsers({
    status: statusFilter === "all" ? undefined : statusFilter as "active" | "inactive",
    role: roleFilter === "all" ? undefined : roleFilter,
    search: searchQuery || undefined,
    limit: 100,
  })

  // Create user mutation
  const createUserMutation = useCreateUser()

  // Fetch departments for user creation
  const { data: departments } = useDepartments()

  // Map backend users to UI format
  const mappedUsers = useMemo(() => {
    if (!usersData?.users) return []
    return usersData.users.map(mapUserToUI)
  }, [usersData])

  const visibleUsers = isSuperAdmin
    ? mappedUsers
    : isAdmin || isStaffAdmin
      ? mappedUsers.filter((u) => u.department === currentUserDepartment)
      : mappedUsers.filter((u) => u.role === currentUserRole) // Restrict to current user's role if not admin

  const filteredUsers = visibleUsers.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === "all" || user.role === roleFilter
    const matchesDepartment = departmentFilter === "all" || user.department === departmentFilter
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    // Applied performance filter logic
    const matchesPerformance =
      performanceFilter === "all" ||
      (performanceFilter === "high" && user.projectCompletionRate >= 85) ||
      (performanceFilter === "medium" && user.projectCompletionRate >= 70 && user.projectCompletionRate < 85) ||
      (performanceFilter === "low" && user.projectCompletionRate < 70)
    return matchesSearch && matchesRole && matchesDepartment && matchesStatus && matchesPerformance
  })

  const roleStats = [
    {
      role: "Admin", // Changed from "Super Admin"
      count: visibleUsers.filter((u) => u.role === "admin").length,
      color: "border-blue-500", // Changed color to match admin
    },
    {
      role: "Project Leader", // Changed from "Admin"
      count: visibleUsers.filter((u) => u.role === "project_leader").length,
      color: "border-indigo-500", // New color for project leader
    },
    {
      role: "Team Member", // Changed from "Project Leader"
      count: visibleUsers.filter((u) => u.role === "team_member").length,
      color: "border-amber-500", // Changed color for team member
    },
    // Removed "Team Member" as it was redundant with "Project Leader" in terms of count
  ]

  const handleCreateUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.employeeId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields (Name, Email, Employee ID).",
        variant: "destructive",
      })
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(newUser.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      })
      return
    }

    // Find department ID from code
    const department = departments?.find(d => d.code === newUser.department)
    if (!department) {
      toast({
        title: "Invalid Department",
        description: "Please select a valid department.",
        variant: "destructive",
      })
      return
    }

    // Split name into first and last name
    const nameParts = newUser.name.trim().split(' ')
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ') || ''

    try {
      await createUserMutation.mutateAsync({
        firstName,
        lastName,
        email: newUser.email,
        role: newUser.role,
        departmentId: department.id,
        lecturerType: newUser.lecturerType,
        phone: newUser.phone || undefined,
        employeeId: newUser.employeeId,
      })

      toast({
        title: "Account Created Successfully",
        description: `Account for ${newUser.name} (${newUser.employeeId}) has been created. Login credentials have been sent to ${newUser.email}.`,
      })

      setIsCreateModalOpen(false)
      setNewUser({
        name: "",
        email: "",
        phone: "",
        address: "",
        role: "team_member",
        department: currentUserDepartment || "ITT",
        lecturerType: "junior",
        employeeId: "",
        joinDate: new Date().toISOString().split("T")[0],
        qualifications: "",
        specialization: "",
        notes: "",
        status: "active",
      })
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create account'
      toast({
        title: "Account Creation Failed",
        description: errorMessage,
        variant: "destructive",
      })
    }
  }

  const handleChangeRole = () => {
    if (!selectedUser) return

    toast({
      title: "Role Updated",
      description: `${selectedUser.name}'s role has been changed to ${ROLE_INFO[newRole]?.label || newRole}.`,
    })

    setIsRoleDialogOpen(false)
    setSelectedUser(null)
  }

  const handleDeactivateUser = () => {
    if (!selectedUser) return

    toast({
      title: "User Deactivated",
      description: `${selectedUser.name}'s account has been deactivated.`,
    })

    setIsDeactivateDialogOpen(false)
    setSelectedUser(null)
  }

  const openRoleDialog = (user: MappedUser) => {
    setSelectedUser(user)
    setNewRole(user.role)
    setIsRoleDialogOpen(true)
  }

  // Modified to open the user panel instead of a simple dialog
  const openUserPanel = (user: MappedUser) => {
    setSelectedUser(user)
    setIsUserPanelOpen(true)
  }

  const openDeactivateDialog = (user: MappedUser) => {
    setSelectedUser(user)
    setIsDeactivateDialogOpen(true)
  }

  const handleOpenCreateModal = () => {
    if (isStaffAdmin && currentUserDepartment) {
      setNewUser({
        name: "",
        email: "",
        phone: "",
        role: "team_member",
        department: currentUserDepartment, // Pre-fill with staff admin's department
        status: "active",
        lecturerType: "junior",
        employeeId: "",
        joinDate: new Date().toISOString().split("T")[0],
        address: "",
        qualifications: "",
        specialization: "",
        notes: "",
      })
    } else {
      // Reset to default if not a staff admin or no department assigned
      setNewUser({
        name: "",
        email: "",
        phone: "",
        address: "",
        role: "team_member",
        department: currentUserDepartment || "ITT",
        lecturerType: "junior",
        employeeId: "",
        joinDate: new Date().toISOString().split("T")[0],
        qualifications: "",
        specialization: "",
        notes: "",
        status: "active",
      })
    }
    setIsCreateModalOpen(true)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          {/* Updated header title and description */}
          <h1 className="text-2xl font-semibold text-foreground font-display">
            User Performance Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor team accountability, project involvement, and individual performance metrics
          </p>
        </div>
        {(isAdmin || isSuperAdmin || isStaffAdmin) && ( // Show create user button if admin, super admin, or staff admin
          <Button onClick={handleOpenCreateModal}>
            <Plus className="w-4 h-4 mr-2" />
            Create User
          </Button>
        )}
      </div>

      {/* Role Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {roleStats.map((stat, index) => (
          <Card
            key={stat.role}
            className={`border-border/50 transition-all hover:shadow-md ${index === roleStats.length - 1 ? "border-t-4 border-t-primary" : ""}`}
          >
            <CardContent className="pt-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{stat.role}</p>
                <p className="text-4xl font-bold">{stat.count}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="staff_admin">Staff Admin</SelectItem>
                <SelectItem value="project_leader">Project Leader</SelectItem>
                <SelectItem value="team_member">Team Member</SelectItem>
              </SelectContent>
            </Select>

            {(isSuperAdmin || isStaffAdmin) && ( // Only show department filter to Super Admin or Staff Admin
              <Select
                value={departmentFilter}
                onValueChange={(value) => setDepartmentFilter(value as Department | "all")}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {DEPARTMENTS.map((dept) => (
                    <SelectItem key={dept.code} value={dept.code}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Select value={performanceFilter} onValueChange={(value: any) => setPerformanceFilter(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by performance" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Performance</SelectItem>
                <SelectItem value="high">High (≥85%)</SelectItem>
                <SelectItem value="medium">Medium (70-84%)</SelectItem>
                <SelectItem value="low">Low (&lt;70%)</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant={viewMode === "cards" ? "default" : "outline"} size="sm" onClick={() => setViewMode("cards")}>
            Cards
          </Button>
          <Button variant={viewMode === "table" ? "default" : "outline"} size="sm" onClick={() => setViewMode("table")}>
            Table
          </Button>
        </div>
      </div>

      {viewMode === "cards" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredUsers.map((user) => {
            const perfColors = getPerformanceColor(user.projectCompletionRate)
            const latenessColors = getLatenessColor(user.lateClockIns)
            const atRiskProjects = user.activeProjects.filter((p) => p.status === "at-risk").length

            return (
              <Card
                key={user.id}
                className={`border-l-4 ${perfColors.border} hover:shadow-lg transition-all duration-300 relative overflow-hidden group cursor-pointer`}
                onClick={() => openUserPanel(user)}
              >
                {/* Background gradient overlay */}
                <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <CardContent className="p-6 relative">
                  <div className="flex items-start gap-4">
                    {/* User Avatar */}
                    <Avatar className="h-16 w-16 border-2 border-primary/20">
                      <AvatarFallback className="text-lg font-semibold bg-linear-to-br from-primary/20 to-primary/10">
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      {/* User Info */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-foreground truncate">{user.name}</h3>
                          <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {ROLE_INFO[user.role]?.label || user.role}
                            </Badge>
                            {user.role !== 'staff_admin' && user.lecturerType && (
                              <Badge
                                variant="secondary"
                                className={`text-xs ${LECTURER_TYPES[user.lecturerType]?.color || ""}`}
                              >
                                {LECTURER_TYPES[user.lecturerType]?.label || user.lecturerType}
                              </Badge>
                            )}
                            <Badge
                              variant="outline"
                              className="text-xs"
                              style={{ borderColor: getDepartmentInfo(user.department)?.color }}
                            >
                              {user.department}
                            </Badge>
                          </div>
                        </div>

                        {/* Actions Menu */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openUserPanel(user)}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            {(isAdmin || isSuperAdmin) && ( // Staff admin cannot change role or deactivate
                              <>
                                <DropdownMenuItem onClick={() => openRoleDialog(user)}>
                                  <Shield className="w-4 h-4 mr-2" />
                                  Change Role
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => openDeactivateDialog(user)}>
                                  <UserMinus className="w-4 h-4 mr-2" />
                                  Deactivate User
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-4">
                        {/* Project Completion Rate */}
                        <div className={`rounded-lg p-3 ${perfColors.bg} border ${perfColors.border}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                              <Target className="w-3 h-3" />
                              Completion Rate
                            </span>
                            {user.projectCompletionRate >= 85 ? (
                              <TrendingUp className={`w-4 h-4 ${perfColors.text}`} />
                            ) : (
                              <TrendingDown className={`w-4 h-4 ${perfColors.text}`} />
                            )}
                          </div>
                          <div className="flex items-baseline gap-1">
                            <span className={`text-2xl font-bold ${perfColors.text}`}>
                              {user.projectCompletionRate}%
                            </span>
                            <span className="text-xs text-muted-foreground">on-time</span>
                          </div>
                          <Progress value={user.projectCompletionRate} className="h-1 mt-2" />
                        </div>

                        {/* Lateness Occurrences */}
                        <div className={`rounded-lg p-3 ${latenessColors.bg} border border-border/50`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                              <CalendarClock className="w-3 h-3" />
                              Late Clock-ins
                            </span>
                            <div className={`h-2 w-2 rounded-full ${latenessColors.badge} animate-pulse`} />
                          </div>
                          <div className="flex items-baseline gap-1">
                            <span className={`text-2xl font-bold ${latenessColors.text}`}>{user.lateClockIns}</span>
                            <span className="text-xs text-muted-foreground">last 90 days</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {user.lateClockIns === 0
                              ? "Perfect attendance"
                              : user.lateClockIns <= 3
                                ? "Within acceptable range"
                                : "Needs attention"}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                            <Briefcase className="w-4 h-4" />
                            Active Projects ({user.activeProjects.length})
                          </h4>
                          {atRiskProjects > 0 && (
                            <Badge variant="destructive" className="text-xs">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              {atRiskProjects} at risk
                            </Badge>
                          )}
                        </div>

                        {user.activeProjects.length > 0 ? (
                          <div className="space-y-2">
                            {user.activeProjects.map((project) => (
                              <div
                                key={project.id}
                                className="flex items-center justify-between p-2 rounded-md bg-muted/30 hover:bg-muted/50 transition-colors"
                              >
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-foreground truncate">{project.name}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Progress value={project.progress} className="h-1 flex-1" />
                                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                                      {project.progress}%
                                    </span>
                                  </div>
                                </div>
                                <Badge
                                  variant={project.status === "on-track" ? "default" : "destructive"}
                                  className="ml-2 text-xs"
                                >
                                  {project.status === "on-track" ? (
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                  ) : (
                                    <AlertTriangle className="w-3 h-3 mr-1" />
                                  )}
                                  {project.status === "on-track" ? "On-Track" : "At-Risk"}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground italic py-2">No active projects</p>
                        )}
                      </div>

                      {/* Additional Metrics */}
                      <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-border/50">
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">Active Tasks</p>
                          <p className="text-lg font-semibold text-foreground">{user.activeTasks}</p>
                        </div>
                        <div className="text-center border-x border-border/50">
                          <p className="text-xs text-muted-foreground">Completed</p>
                          <p className="text-lg font-semibold text-emerald-600">{user.completedTasks}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-muted-foreground">Overdue</p>
                          <p className="text-lg font-semibold text-red-600">{user.overdueTasks}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="border-border/50">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Role & Type</TableHead>
                  <TableHead className="text-center">Performance</TableHead>
                  <TableHead className="text-center">Tasks</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => {
                  const perfColors = getPerformanceColor(user.projectCompletionRate)
                  const latenessColors = getLatenessColor(user.lateClockIns)

                  return (
                    <TableRow key={user.id} className="cursor-pointer" onClick={() => openUserPanel(user)}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="text-sm">
                              {user.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" style={{ borderColor: getDepartmentInfo(user.department)?.color }}>
                          {getDepartmentInfo(user.department)?.name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge variant="outline" className="w-fit text-xs">
                            {ROLE_INFO[user.role]?.label}
                          </Badge>
                          {user.role !== 'staff_admin' && user.lecturerType && (
                            <Badge
                              variant="secondary"
                              className={`w-fit text-xs ${LECTURER_TYPES[user.lecturerType]?.color}`}
                            >
                              {LECTURER_TYPES[user.lecturerType]?.label}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-center gap-1">
                          <span className={`text-sm font-semibold ${perfColors.text}`}>
                            {user.projectCompletionRate}%
                          </span>
                          <Progress value={user.projectCompletionRate} className="h-1 w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">Active</p>
                            <p className="text-sm font-semibold">{user.activeTasks}</p>
                          </div>
                          <Separator orientation="vertical" className="h-8" />
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">Done</p>
                            <p className="text-sm font-semibold text-emerald-600">{user.completedTasks}</p>
                          </div>
                          {user.overdueTasks > 0 && (
                            <>
                              <Separator orientation="vertical" className="h-8" />
                              <div className="text-center">
                                <p className="text-xs text-muted-foreground">Late</p>
                                <p className="text-sm font-semibold text-red-600">{user.overdueTasks}</p>
                              </div>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={user.status === "active" ? "default" : "secondary"} className="capitalize">
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation()
                                openUserPanel(user)
                              }}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            {(isAdmin || isSuperAdmin) && ( // Staff admin cannot change role or deactivate
                              <>
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openRoleDialog(user)
                                  }}
                                >
                                  <Shield className="w-4 h-4 mr-2" />
                                  Change Role
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    openDeactivateDialog(user)
                                  }}
                                >
                                  <UserMinus className="w-4 h-4 mr-2" />
                                  Deactivate User
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {filteredUsers.length === 0 && (
        <Card className="border-border/50">
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No users found matching your filters</p>
          </CardContent>
        </Card>
      )}

      {/* Create User Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Create New User Account</DialogTitle>
            <DialogDescription>
              Fill in the details to create a new user account. Required fields are marked with an asterisk (*).
            </DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="employment">Employment</TabsTrigger>
              <TabsTrigger value="additional">Additional</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4 py-4">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    placeholder="Dr. John Doe"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email">
                      Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="john@tec.rjt.ac.lk"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={newUser.phone}
                      onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                      placeholder="+94 77 123 4567"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={newUser.address}
                    onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                    placeholder="Enter full address"
                    rows={2}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="employment" className="space-y-4 py-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="employeeId">
                      Employee ID <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="employeeId"
                      value={newUser.employeeId}
                      onChange={(e) => setNewUser({ ...newUser, employeeId: e.target.value })}
                      placeholder="EMP-2025-001"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="joinDate">Join Date</Label>
                    <Input
                      id="joinDate"
                      type="date"
                      value={newUser.joinDate}
                      onChange={(e) => setNewUser({ ...newUser, joinDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={newUser.role}
                    onValueChange={(value: UserRole) => setNewUser({ ...newUser, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(isAdmin || isSuperAdmin) && <SelectItem value="admin">Admin</SelectItem>}
                      {isSuperAdmin && <SelectItem value="staff_admin">Staff Admin</SelectItem>}
                      <SelectItem value="project_leader">Project Leader</SelectItem>
                      <SelectItem value="team_member">Team Member</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">{ROLE_INFO[newUser.role]?.description}</p>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="department">Department</Label>
                  <Select
                    value={newUser.department}
                    onValueChange={(value: Department) => setNewUser({ ...newUser, department: value })}
                    disabled={isStaffAdmin || (!isSuperAdmin && currentUserDepartment !== undefined)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {isStaffAdmin && currentUserDepartment
                        ? DEPARTMENTS.filter((dept) => dept.code === currentUserDepartment).map((dept) => (
                          <SelectItem key={dept.code} value={dept.code}>
                            {dept.name} - {dept.fullName}
                          </SelectItem>
                        ))
                        : DEPARTMENTS.map((dept) => (
                          <SelectItem key={dept.code} value={dept.code}>
                            {dept.name} - {dept.fullName}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {isStaffAdmin && currentUserDepartment && (
                    <p className="text-xs text-muted-foreground">
                      As a Staff Admin, you can only create users for your department (
                      {DEPARTMENTS.find((d) => d.code === currentUserDepartment)?.name})
                    </p>
                  )}
                  {!isSuperAdmin && !isStaffAdmin && currentUserDepartment && (
                    <p className="text-xs text-muted-foreground">
                      You can only create users for your assigned department
                    </p>
                  )}
                </div>
                {newUser.role !== 'staff_admin' && (
                  <div className="grid gap-2">
                    <Label htmlFor="lecturerType">Lecturer Type</Label>
                    <Select
                      value={newUser.lecturerType}
                      onValueChange={(value: LecturerType) => setNewUser({ ...newUser, lecturerType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="senior">Senior Lecturer</SelectItem>
                        <SelectItem value="junior">Junior Lecturer</SelectItem>
                        <SelectItem value="temporary">Temporary Lecturer</SelectItem>
                        <SelectItem value="demonstrator">Demonstrator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="additional" className="space-y-4 py-4">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="qualifications">Qualifications</Label>
                  <Textarea
                    id="qualifications"
                    value={newUser.qualifications}
                    onChange={(e) => setNewUser({ ...newUser, qualifications: e.target.value })}
                    placeholder="Ph.D. in Computer Science, MSc. in Software Engineering"
                    rows={2}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="specialization">Area of Specialization</Label>
                  <Input
                    id="specialization"
                    value={newUser.specialization}
                    onChange={(e) => setNewUser({ ...newUser, specialization: e.target.value })}
                    placeholder="Machine Learning, Web Development"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    value={newUser.notes}
                    onChange={(e) => setNewUser({ ...newUser, notes: e.target.value })}
                    placeholder="Any additional information about the user"
                    rows={3}
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateUser}>
              <Plus className="w-4 h-4 mr-2" />
              Create User Account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isUserPanelOpen} onOpenChange={setIsUserPanelOpen}>
        <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto p-0">
          {selectedUser && (
            <>
              <div className="sticky top-0 z-10 bg-background border-b p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20 border-4 border-primary/20">
                      <AvatarFallback className="text-2xl font-semibold bg-linear-to-br from-primary/20 to-primary/10">
                        {selectedUser.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="text-2xl font-semibold">{selectedUser.name}</h2>
                      <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                        <Mail className="w-4 h-4" />
                        {selectedUser.email}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline">{ROLE_INFO[selectedUser.role]?.label}</Badge>
                        <Badge variant="secondary" className={LECTURER_TYPES[selectedUser.lecturerType]?.color}>
                          {LECTURER_TYPES[selectedUser.lecturerType]?.label}
                        </Badge>
                        <Badge
                          variant="outline"
                          style={{ borderColor: getDepartmentInfo(selectedUser.department)?.color }}
                        >
                          {getDepartmentInfo(selectedUser.department)?.name}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setIsUserPanelOpen(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="performance">Performance</TabsTrigger>
                    <TabsTrigger value="projects">Projects</TabsTrigger>
                    <TabsTrigger value="activity">Activity</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Quick Stats</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-4 gap-4">
                          <div className="text-center p-4 rounded-lg bg-primary/5">
                            <Briefcase className="w-6 h-6 mx-auto mb-2 text-primary" />
                            <p className="text-2xl font-bold">{selectedUser.activeTasks}</p>
                            <p className="text-xs text-muted-foreground">Active Tasks</p>
                          </div>
                          <div className="text-center p-4 rounded-lg bg-emerald-500/10">
                            <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                            <p className="text-2xl font-bold text-emerald-600">{selectedUser.completedTasks}</p>
                            <p className="text-xs text-muted-foreground">Completed</p>
                          </div>
                          <div className="text-center p-4 rounded-lg bg-red-500/10">
                            <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-red-600" />
                            <p className="text-2xl font-bold text-red-600">{selectedUser.overdueTasks}</p>
                            <p className="text-xs text-muted-foreground">Overdue</p>
                          </div>
                          <div className="text-center p-4 rounded-lg bg-amber-500/10">
                            <Target className="w-6 h-6 mx-auto mb-2 text-amber-600" />
                            <p className="text-2xl font-bold text-amber-600">{selectedUser.activeProjects.length}</p>
                            <p className="text-xs text-muted-foreground">Projects</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Employment Information</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-start gap-3">
                            <Calendar className="w-5 h-5 mt-0.5 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium">Join Date</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(selectedUser.joinedDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Clock className="w-5 h-5 mt-0.5 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium">Last Active</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(selectedUser.lastActive).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Badge className="w-5 h-5 mt-0.5" />
                            <div>
                              <p className="text-sm font-medium">Status</p>
                              <p className="text-sm text-muted-foreground capitalize">{selectedUser.status}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 mt-0.5 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium">Department</p>
                              <p className="text-sm text-muted-foreground">
                                {getDepartmentInfo(selectedUser.department)?.fullName}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="performance" className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Target className="w-5 h-5" />
                            Project Completion Rate
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex items-baseline gap-2">
                              <span className="text-4xl font-bold">{selectedUser.projectCompletionRate}%</span>
                              {selectedUser.projectCompletionRate >= 85 ? (
                                <TrendingUp className="w-6 h-6 text-emerald-600" />
                              ) : (
                                <TrendingDown className="w-6 h-6 text-red-600" />
                              )}
                            </div>
                            <Progress value={selectedUser.projectCompletionRate} className="h-2" />
                            <p className="text-sm text-muted-foreground">
                              {selectedUser.projectCompletionRate >= 85
                                ? "Excellent performance"
                                : selectedUser.projectCompletionRate >= 70
                                  ? "Good performance"
                                  : "Needs improvement"}
                            </p>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <CalendarClock className="w-5 h-5" />
                            Attendance & Punctuality
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div className="flex items-baseline gap-2">
                              <span className="text-4xl font-bold">{selectedUser.lateClockIns}</span>
                              <span className="text-sm text-muted-foreground">late clock-ins</span>
                            </div>
                            <p className="text-sm text-muted-foreground">in last 90 days</p>
                            <div className="flex items-center gap-2 mt-2">
                              {selectedUser.lateClockIns === 0 && (
                                <Badge className="bg-emerald-500">Perfect Attendance</Badge>
                              )}
                              {selectedUser.lateClockIns > 0 && selectedUser.lateClockIns <= 3 && (
                                <Badge className="bg-amber-500">Within Range</Badge>
                              )}
                              {selectedUser.lateClockIns > 3 && <Badge className="bg-red-500">Needs Attention</Badge>}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Task Statistics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Active Tasks</span>
                            <div className="flex items-center gap-2">
                              <Progress value={(selectedUser.activeTasks / 20) * 100} className="h-2 w-32" />
                              <span className="text-sm font-semibold w-8 text-right">{selectedUser.activeTasks}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Completed Tasks</span>
                            <div className="flex items-center gap-2">
                              <Progress value={(selectedUser.completedTasks / 30) * 100} className="h-2 w-32" />
                              <span className="text-sm font-semibold w-8 text-right text-emerald-600">
                                {selectedUser.completedTasks}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Overdue Tasks</span>
                            <div className="flex items-center gap-2">
                              <Progress value={(selectedUser.overdueTasks / 5) * 100} className="h-2 w-32" />
                              <span className="text-sm font-semibold w-8 text-right text-red-600">
                                {selectedUser.overdueTasks}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="projects" className="space-y-4 mt-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">
                          Active Projects ({selectedUser.activeProjects.length})
                        </CardTitle>
                        <CardDescription>Currently involved projects and their status</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {selectedUser.activeProjects.length > 0 ? (
                          <div className="space-y-3">
                            {selectedUser.activeProjects.map((project) => (
                              <Card key={project.id} className="border-border/50">
                                <CardContent className="pt-4">
                                  <div className="space-y-3">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <h4 className="font-semibold">{project.name}</h4>
                                        <p className="text-sm text-muted-foreground">Project ID: {project.id}</p>
                                      </div>
                                      <Badge variant={project.status === "on-track" ? "default" : "destructive"}>
                                        {project.status === "on-track" ? (
                                          <CheckCircle2 className="w-3 h-3 mr-1" />
                                        ) : (
                                          <AlertTriangle className="w-3 h-3 mr-1" />
                                        )}
                                        {project.status === "on-track" ? "On Track" : "At Risk"}
                                      </Badge>
                                    </div>
                                    <div className="space-y-1">
                                      <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">Progress</span>
                                        <span className="font-semibold">{project.progress}%</span>
                                      </div>
                                      <Progress value={project.progress} className="h-2" />
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <Briefcase className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No active projects</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="activity" className="space-y-4 mt-4">
                    <ActivityLogContent userId={selectedUser.id} />
                  </TabsContent>
                </Tabs>

                {(isAdmin || isSuperAdmin) && ( // Staff admin cannot change role or deactivate
                  <Card className="border-destructive/50">
                    <CardHeader>
                      <CardTitle className="text-xl font-display">Admin Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setIsUserPanelOpen(false)
                            openRoleDialog(selectedUser)
                          }}
                        >
                          <Shield className="w-4 h-4 mr-2" />
                          Change Role
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setIsUserPanelOpen(false)
                            openDeactivateDialog(selectedUser)
                          }}
                        >
                          <UserMinus className="w-4 h-4 mr-2" />
                          Deactivate User
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Change Role Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>Update {selectedUser?.name}'s role and permissions</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="newRole">New Role</Label>
              <Select value={newRole} onValueChange={(value: UserRole) => setNewRole(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(isAdmin || isSuperAdmin) && <SelectItem value="admin">Admin</SelectItem>}
                  {isSuperAdmin && <SelectItem value="staff_admin">Staff Admin</SelectItem>}
                  <SelectItem value="project_leader">Project Leader</SelectItem>
                  <SelectItem value="team_member">Team Member</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm font-medium mb-2">{ROLE_INFO[newRole]?.label || newRole}</p>
              <p className="text-sm text-muted-foreground">{ROLE_INFO[newRole]?.description || ""}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleChangeRole}>Update Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Details Dialog - Now superseded by the User Panel */}
      <Dialog open={false} onOpenChange={() => { }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg">
                    {selectedUser.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{selectedUser.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Role</Label>
                  <p className="text-sm font-medium">{ROLE_INFO[selectedUser.role]?.label || selectedUser.role}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Department</Label>
                  <p className="text-sm font-medium">{getDepartmentInfo(selectedUser.department)?.fullName}</p>
                </div>
                {selectedUser.role !== 'staff_admin' && selectedUser.lecturerType && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Lecturer Type</Label>
                    <p className="text-sm font-medium">
                      {LECTURER_TYPES[selectedUser.lecturerType]?.label || selectedUser.lecturerType}
                    </p>
                  </div>
                )}
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <p className="text-sm font-medium capitalize">{selectedUser.status}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Completion Rate</Label>
                  <p className="text-sm font-medium">{selectedUser.projectCompletionRate}%</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Late Clock-ins (90d)</Label>
                  <p className="text-sm font-medium">{selectedUser.lateClockIns}</p>
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Active Projects</Label>
                <div className="mt-2 space-y-2">
                  {selectedUser.activeProjects.map((project) => (
                    <div key={project.id} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm">{project.name}</span>
                      <Badge variant={project.status === "on-track" ? "default" : "destructive"}>
                        {project.status === "on-track" ? "On-Track" : "At-Risk"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => { }}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate User Dialog */}
      <AlertDialog open={isDeactivateDialogOpen} onOpenChange={setIsDeactivateDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate User Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to deactivate {selectedUser?.name}'s account? They will lose access to the system
              but their data will be preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeactivateUser}>Deactivate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
