"use client"

import { useState } from "react"
import {
  Plus,
  Search,
  MoreHorizontal,
  Shield,
  UserMinus,
  Eye,
  Users,
  CheckCircle2,
  KeyRound,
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

const mockUsers = [
  {
    id: "1",
    name: "Dr. Kamal Perera",
    email: "kamal@tec.rjt.ac.lk",
    role: "admin" as UserRole,
    department: "IT" as Department,
    lecturerType: "senior" as LecturerType,
    status: "active",
    activeTasks: 8,
    completedTasks: 15,
    overdueTasks: 1,
    lastActive: "2025-01-08T10:30:00",
    joinedDate: "2020-03-15",
    projectCompletionRate: 85,
    lateClockIns: 3,
    activeProjects: [
      { id: "p1", name: "Website Redesign", status: "on-track" as const, progress: 75 },
      { id: "p2", name: "API Integration", status: "at-risk" as const, progress: 45 },
      { id: "p3", name: "Mobile App", status: "on-track" as const, progress: 90 },
    ],
  },
  {
    id: "2",
    name: "Dr. Nimal Silva",
    email: "nimal@tec.rjt.ac.lk",
    role: "project_leader" as UserRole,
    department: "IT" as Department,
    lecturerType: "senior" as LecturerType,
    status: "active",
    activeTasks: 5,
    completedTasks: 22,
    overdueTasks: 0,
    lastActive: "2025-01-08T09:15:00",
    joinedDate: "2019-06-20",
    projectCompletionRate: 95,
    lateClockIns: 1,
    activeProjects: [
      { id: "p4", name: "Database Migration", status: "on-track" as const, progress: 80 },
      { id: "p5", name: "Security Audit", status: "on-track" as const, progress: 65 },
    ],
  },
  {
    id: "3",
    name: "Ms. Kumari Fernando",
    email: "kumari@tec.rjt.ac.lk",
    role: "team_member" as UserRole,
    department: "IT" as Department,
    lecturerType: "junior" as LecturerType,
    status: "active",
    activeTasks: 3,
    completedTasks: 8,
    overdueTasks: 2,
    lastActive: "2025-01-07T16:45:00",
    joinedDate: "2022-01-10",
    projectCompletionRate: 65,
    lateClockIns: 8,
    activeProjects: [
      { id: "p6", name: "Student Portal", status: "at-risk" as const, progress: 40 },
      { id: "p7", name: "Backend Development", status: "at-risk" as const, progress: 30 },
    ],
  },
  {
    id: "4",
    name: "Mr. Saman Jayasinghe",
    email: "saman@tec.rjt.ac.lk",
    role: "team_member" as UserRole,
    department: "IT" as Department,
    lecturerType: "temporary" as LecturerType,
    status: "inactive",
    activeTasks: 0,
    completedTasks: 5,
    overdueTasks: 0,
    lastActive: "2024-12-20T14:00:00",
    joinedDate: "2023-09-01",
    projectCompletionRate: 100,
    lateClockIns: 0,
    activeProjects: [],
  },
  {
    id: "5",
    name: "Prof. Bandara Rathnayake",
    email: "bandara@tec.rjt.ac.lk",
    role: "admin" as UserRole,
    department: "EET" as Department,
    lecturerType: "senior" as LecturerType,
    status: "active",
    activeTasks: 6,
    completedTasks: 18,
    overdueTasks: 0,
    lastActive: "2025-01-08T11:00:00",
    joinedDate: "2015-08-01",
    projectCompletionRate: 92,
    lateClockIns: 2,
    activeProjects: [
      { id: "p8", name: "Lab Equipment Upgrade", status: "on-track" as const, progress: 70 },
      { id: "p9", name: "Research Initiative", status: "on-track" as const, progress: 55 },
      { id: "p10", name: "Industry Partnership", status: "on-track" as const, progress: 85 },
    ],
  },
  {
    id: "6",
    name: "Dr. Chamari Wijesinghe",
    email: "chamari@tec.rjt.ac.lk",
    role: "project_leader" as UserRole,
    department: "BPT" as Department,
    lecturerType: "senior" as LecturerType,
    status: "active",
    activeTasks: 4,
    completedTasks: 12,
    overdueTasks: 1,
    lastActive: "2025-01-08T08:30:00",
    joinedDate: "2018-02-15",
    projectCompletionRate: 78,
    lateClockIns: 5,
    activeProjects: [
      { id: "p11", name: "Biotech Research", status: "at-risk" as const, progress: 50 },
      { id: "p12", name: "Lab Documentation", status: "on-track" as const, progress: 75 },
    ],
  },
  {
    id: "7",
    name: "Mr. Ruwan Dissanayake",
    email: "ruwan@tec.rjt.ac.lk",
    role: "team_member" as UserRole,
    department: "FDT" as Department,
    lecturerType: "demonstrator" as LecturerType,
    status: "active",
    activeTasks: 2,
    completedTasks: 4,
    overdueTasks: 0,
    lastActive: "2025-01-08T07:45:00",
    joinedDate: "2024-01-15",
    projectCompletionRate: 88,
    lateClockIns: 4,
    activeProjects: [{ id: "p13", name: "Food Safety Program", status: "on-track" as const, progress: 60 }],
  },
  {
    id: "8",
    name: "Dr. Lakmal Gunasekara",
    email: "lakmal@tec.rjt.ac.lk",
    role: "admin" as UserRole,
    department: "MTT" as Department,
    lecturerType: "senior" as LecturerType,
    status: "active",
    activeTasks: 7,
    completedTasks: 20,
    overdueTasks: 0,
    lastActive: "2025-01-08T10:00:00",
    joinedDate: "2016-05-20",
    projectCompletionRate: 98,
    lateClockIns: 0,
    activeProjects: [
      { id: "p14", name: "Material Testing", status: "on-track" as const, progress: 95 },
      { id: "p15", name: "Quality Control", status: "on-track" as const, progress: 88 },
    ],
  },
]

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
  const [isPermissionDialogOpen, setIsPermissionDialogOpen] = useState(false)
  const [isUserPanelOpen, setIsUserPanelOpen] = useState(false) // New state for user panel
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<(typeof mockUsers)[0] | null>(null)

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    role: "team_member" as UserRole, // Default changed to team_member
    department: currentUserDepartment || ("IT" as Department),
    lecturerType: "junior" as LecturerType,
    employeeId: "",
    joinDate: new Date().toISOString().split("T")[0],
    qualifications: "",
    specialization: "",
    notes: "",
    // Added new fields for create user modal
    status: "active",
    lecturerType: "permanent" as LecturerType, // Default lecturer type for new user
  })

  const [newRole, setNewRole] = useState<UserRole>("team_member") // Default changed to team_member
  const [customPermissions, setCustomPermissions] = useState<Record<string, boolean | string>>({})

  const roleInfo = ROLE_INFO[currentUserRole]
  if (!roleInfo) {
    console.error("[v0] Invalid user role:", currentUserRole)
    return <div>Error: Invalid user role</div>
  }

  const isSuperAdmin = roleInfo.isSuperAdmin
  const isAdmin = roleInfo.isAdmin
  const isStaffAdmin = roleInfo.isStaffAdmin // New role check

  const visibleUsers = isSuperAdmin
    ? mockUsers
    : isAdmin || isStaffAdmin
      ? mockUsers.filter((u) => u.department === currentUserDepartment)
      : mockUsers.filter((u) => u.role === currentUserRole) // Restrict to current user's role if not admin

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

  const handleCreateUser = () => {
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
      role: "team_member", // Reset to default
      department: currentUserDepartment || "IT",
      lecturerType: "junior",
      employeeId: "",
      joinDate: new Date().toISOString().split("T")[0],
      qualifications: "",
      specialization: "",
      notes: "",
      status: "active", // Reset status
      lecturerType: "permanent", // Reset lecturer type
    })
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

  const openRoleDialog = (user: (typeof mockUsers)[0]) => {
    setSelectedUser(user)
    setNewRole(user.role)
    setIsRoleDialogOpen(true)
  }

  // Modified to open the user panel instead of a simple dialog
  const openUserPanel = (user: (typeof mockUsers)[0]) => {
    setSelectedUser(user)
    setIsUserPanelOpen(true)
  }

  const openDeactivateDialog = (user: (typeof mockUsers)[0]) => {
    setSelectedUser(user)
    setIsDeactivateDialogOpen(true)
  }

  const openPermissionDialog = (user: (typeof mockUsers)[0]) => {
    setSelectedUser(user)
    const roleInfo = ROLE_INFO[user.role]

    // Guard against undefined roleInfo
    if (!roleInfo) {
      console.error(`[v0] Invalid user role: ${user.role}`)
      return
    }

    setCustomPermissions({
      canCreateUsers: roleInfo.canCreateUsers,
      canManageRoles: roleInfo.canManageRoles !== "none",
      canAssignTasks: roleInfo.canAssignTasks !== "none",
      canViewProjects: roleInfo.canViewProjects !== "none",
      canManageUsers: roleInfo.canManageUsers !== "none",
    })
    setIsPermissionDialogOpen(true)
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
        lecturerType: "permanent", // Default lecturer type for new user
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
        department: currentUserDepartment || "IT",
        lecturerType: "junior",
        employeeId: "",
        joinDate: new Date().toISOString().split("T")[0],
        qualifications: "",
        specialization: "",
        notes: "",
        status: "active",
        lecturerType: "permanent",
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
          <h1 className="text-2xl font-semibold text-foreground font-[family-name:var(--font-display)]">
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
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <CardContent className="p-6 relative">
                  <div className="flex items-start gap-4">
                    {/* User Avatar */}
                    <Avatar className="h-16 w-16 border-2 border-primary/20">
                      <AvatarFallback className="text-lg font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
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
                            <Badge
                              variant="secondary"
                              className={`text-xs ${LECTURER_TYPES[user.lecturerType]?.color || ""}`}
                            >
                              {LECTURER_TYPES[user.lecturerType]?.label || user.lecturerType}
                            </Badge>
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
                            {(isAdmin || isSuperAdmin || isStaffAdmin) && ( // Show actions only to authorized roles
                              <>
                                <DropdownMenuItem onClick={() => openRoleDialog(user)}>
                                  <Shield className="w-4 h-4 mr-2" />
                                  Change Role
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openPermissionDialog(user)}>
                                  <KeyRound className="w-4 h-4 mr-2" />
                                  Manage Permissions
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
                          <Badge
                            variant="secondary"
                            className={`w-fit text-xs ${LECTURER_TYPES[user.lecturerType]?.color}`}
                          >
                            {LECTURER_TYPES[user.lecturerType]?.label}
                          </Badge>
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
                            {(isAdmin || isSuperAdmin || isStaffAdmin) && ( // Show actions only to authorized roles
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
                      {(isAdmin || isSuperAdmin || isStaffAdmin) && <SelectItem value="admin">Admin</SelectItem>}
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
                      <AvatarFallback className="text-2xl font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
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
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Activity className="w-5 h-5" />
                          Recent Activity
                        </CardTitle>
                        <CardDescription>Latest actions and updates</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">Completed task "Website Redesign Review"</p>
                              <p className="text-xs text-muted-foreground">2 hours ago</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">Updated project status to "In Progress"</p>
                              <p className="text-xs text-muted-foreground">5 hours ago</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">Commented on "API Integration" task</p>
                              <p className="text-xs text-muted-foreground">1 day ago</p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">Joined new project "Mobile App Development"</p>
                              <p className="text-xs text-muted-foreground">3 days ago</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>

                {(isAdmin || isSuperAdmin || isStaffAdmin) && ( // Show admin actions only to authorized roles
                  <Card className="border-destructive/50">
                    <CardHeader>
                      <CardTitle className="text-lg text-destructive">Admin Actions</CardTitle>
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
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setIsUserPanelOpen(false)
                            openPermissionDialog(selectedUser)
                          }}
                        >
                          <KeyRound className="w-4 h-4 mr-2" />
                          Manage Permissions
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
                  {(isAdmin || isSuperAdmin || isStaffAdmin) && <SelectItem value="admin">Admin</SelectItem>}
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

      {/* Manage Permissions Dialog */}
      <Dialog open={isPermissionDialogOpen} onOpenChange={setIsPermissionDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Manage Permissions</DialogTitle>
            <DialogDescription>Customize {selectedUser?.name}'s permissions</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-4">
              <h4 className="text-sm font-medium">Core Permissions</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="canCreateUsers" className="flex-1">
                    Create Users
                  </Label>
                  <Switch
                    id="canCreateUsers"
                    checked={customPermissions.canCreateUsers as boolean}
                    onCheckedChange={(checked) =>
                      setCustomPermissions({ ...customPermissions, canCreateUsers: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="canManageRoles" className="flex-1">
                    Manage Roles
                  </Label>
                  <Switch
                    id="canManageRoles"
                    checked={customPermissions.canManageRoles as boolean}
                    onCheckedChange={(checked) =>
                      setCustomPermissions({ ...customPermissions, canManageRoles: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="canManageUsers" className="flex-1">
                    Manage Users
                  </Label>
                  <Switch
                    id="canManageUsers"
                    checked={customPermissions.canManageUsers as boolean}
                    onCheckedChange={(checked) =>
                      setCustomPermissions({ ...customPermissions, canManageUsers: checked })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h4 className="text-sm font-medium">Task & Project Permissions</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="canAssignTasks" className="flex-1">
                    Assign Tasks
                  </Label>
                  <Switch
                    id="canAssignTasks"
                    checked={customPermissions.canAssignTasks as boolean}
                    onCheckedChange={(checked) =>
                      setCustomPermissions({ ...customPermissions, canAssignTasks: checked })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="canViewProjects" className="flex-1">
                    View All Projects
                  </Label>
                  <Switch
                    id="canViewProjects"
                    checked={customPermissions.canViewProjects as boolean}
                    onCheckedChange={(checked) =>
                      setCustomPermissions({ ...customPermissions, canViewProjects: checked })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPermissionDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast({
                  title: "Permissions Updated",
                  description: `${selectedUser?.name}'s permissions have been updated.`,
                })
                setIsPermissionDialogOpen(false)
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View User Details Dialog - Now superseded by the User Panel */}
      <Dialog open={false} onOpenChange={() => {}} className="hidden">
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
                <div>
                  <Label className="text-xs text-muted-foreground">Lecturer Type</Label>
                  <p className="text-sm font-medium">
                    {LECTURER_TYPES[selectedUser.lecturerType]?.label || selectedUser.lecturerType}
                  </p>
                </div>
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
            <Button onClick={() => {}}>Close</Button>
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
