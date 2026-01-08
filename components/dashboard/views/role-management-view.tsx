"use client"

import { useState } from "react"
import { Shield, Plus, AlertCircle, MoreVertical, Edit, UserX, UserCog, Clock, Search, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { UserRole, Department } from "@/lib/types"
import { ROLE_INFO } from "@/lib/types"
import { cn } from "@/lib/utils"

interface RoleUser {
  id: string
  name: string
  email: string
  role: UserRole
  department: Department
  assignedDate: string
  lastLogin: string
  status: "active" | "inactive"
  taskStats: {
    ongoing: number
    completed: number
    overdue: number
  }
  recentTasks: {
    id: string
    title: string
    status: "ongoing" | "completed" | "delayed" | "near-deadline"
    dueDate: string
  }[]
}

const roleUsers: Record<UserRole, RoleUser[]> = {
  super_admin: [
    {
      id: "sa1",
      name: "Dr. Hassan",
      email: "hassan@tec.rjt.ac.lk",
      role: "super_admin",
      department: "IT",
      assignedDate: "2024-01-15",
      lastLogin: "2025-01-18T09:30:00",
      status: "active",
      taskStats: { ongoing: 3, completed: 12, overdue: 0 },
      recentTasks: [
        { id: "t1", title: "System Configuration", status: "completed", dueDate: "2025-01-10" },
        { id: "t2", title: "Security Audit", status: "ongoing", dueDate: "2025-01-25" },
        { id: "t3", title: "User Access Review", status: "ongoing", dueDate: "2025-01-30" },
      ],
    },
  ],
  admin: [
    {
      id: "a1",
      name: "Dr. Kumari",
      email: "kumari@tec.rjt.ac.lk",
      role: "admin",
      department: "IT",
      assignedDate: "2024-02-01",
      lastLogin: "2025-01-17T14:20:00",
      status: "active",
      taskStats: { ongoing: 5, completed: 18, overdue: 2 },
      recentTasks: [
        { id: "t4", title: "Course Material Review", status: "delayed", dueDate: "2025-01-12" },
        { id: "t5", title: "Student Records Update", status: "ongoing", dueDate: "2025-01-22" },
        { id: "t6", title: "Budget Planning", status: "near-deadline", dueDate: "2025-01-19" },
      ],
    },
    {
      id: "a2",
      name: "Prof. Jayasena",
      email: "jayasena@tec.rjt.ac.lk",
      role: "admin",
      department: "MTT",
      assignedDate: "2024-02-05",
      lastLogin: "2025-01-18T08:45:00",
      status: "active",
      taskStats: { ongoing: 4, completed: 22, overdue: 0 },
      recentTasks: [
        { id: "t7", title: "Curriculum Development", status: "ongoing", dueDate: "2025-02-01" },
        { id: "t8", title: "Faculty Meeting Prep", status: "completed", dueDate: "2025-01-15" },
        { id: "t9", title: "Research Grant Application", status: "ongoing", dueDate: "2025-01-28" },
      ],
    },
  ],
  project_leader: [
    {
      id: "pl1",
      name: "Dr. Silva",
      email: "silva@tec.rjt.ac.lk",
      role: "project_leader",
      department: "IT",
      assignedDate: "2024-03-01",
      lastLogin: "2025-01-18T10:15:00",
      status: "active",
      taskStats: { ongoing: 8, completed: 15, overdue: 1 },
      recentTasks: [
        { id: "t10", title: "Web Redesign Sprint", status: "delayed", dueDate: "2025-01-14" },
        { id: "t11", title: "API Documentation", status: "ongoing", dueDate: "2025-01-24" },
        { id: "t12", title: "Code Review Session", status: "completed", dueDate: "2025-01-16" },
      ],
    },
    {
      id: "pl2",
      name: "Dr. Perera",
      email: "perera@tec.rjt.ac.lk",
      role: "project_leader",
      department: "BPT",
      assignedDate: "2024-03-10",
      lastLogin: "2025-01-16T16:30:00",
      status: "active",
      taskStats: { ongoing: 6, completed: 20, overdue: 0 },
      recentTasks: [
        { id: "t13", title: "Process Optimization", status: "ongoing", dueDate: "2025-01-26" },
        { id: "t14", title: "Quality Assurance", status: "ongoing", dueDate: "2025-01-30" },
        { id: "t15", title: "Team Training", status: "completed", dueDate: "2025-01-10" },
      ],
    },
  ],
  team_member: [
    {
      id: "tm1",
      name: "Ms. De Silva",
      email: "desilva@tec.rjt.ac.lk",
      role: "team_member",
      department: "IT",
      assignedDate: "2024-04-01",
      lastLogin: "2025-01-18T11:00:00",
      status: "active",
      taskStats: { ongoing: 4, completed: 8, overdue: 1 },
      recentTasks: [
        { id: "t16", title: "Bug Fixes", status: "delayed", dueDate: "2025-01-13" },
        { id: "t17", title: "Feature Implementation", status: "ongoing", dueDate: "2025-01-25" },
        { id: "t18", title: "Unit Testing", status: "ongoing", dueDate: "2025-01-20" },
      ],
    },
    {
      id: "tm2",
      name: "Mr. Rajapaksa",
      email: "rajapaksa@tec.rjt.ac.lk",
      role: "team_member",
      department: "IT",
      assignedDate: "2024-04-05",
      lastLogin: "2025-01-17T09:30:00",
      status: "active",
      taskStats: { ongoing: 3, completed: 10, overdue: 0 },
      recentTasks: [
        { id: "t19", title: "Database Migration", status: "completed", dueDate: "2025-01-12" },
        { id: "t20", title: "Performance Tuning", status: "ongoing", dueDate: "2025-01-28" },
        { id: "t21", title: "Documentation", status: "ongoing", dueDate: "2025-01-22" },
      ],
    },
    {
      id: "tm3",
      name: "Ms. Fernando",
      email: "fernando@tec.rjt.ac.lk",
      role: "team_member",
      department: "BPT",
      assignedDate: "2024-04-10",
      lastLogin: "2025-01-15T14:45:00",
      status: "inactive",
      taskStats: { ongoing: 0, completed: 5, overdue: 2 },
      recentTasks: [
        { id: "t22", title: "Report Generation", status: "delayed", dueDate: "2025-01-08" },
        { id: "t23", title: "Data Analysis", status: "delayed", dueDate: "2025-01-10" },
        { id: "t24", title: "Presentation Prep", status: "completed", dueDate: "2025-01-05" },
      ],
    },
  ],
  staff_admin: [
    {
      id: "sta1",
      name: "Mr. Bandara",
      email: "bandara@tec.rjt.ac.lk",
      role: "staff_admin",
      department: "IT",
      assignedDate: "2024-05-01",
      lastLogin: "2025-01-18T08:00:00",
      status: "active",
      taskStats: { ongoing: 0, completed: 0, overdue: 0 },
      recentTasks: [],
    },
  ],
  dean: [],
  developer: [],
  department_head: [],
  lecturer: [],
}

function getTaskStatusStyles(status: string) {
  switch (status) {
    case "delayed":
      return "bg-red-100 text-red-700 border-red-200"
    case "near-deadline":
      return "bg-orange-100 text-orange-700 border-orange-200"
    case "ongoing":
      return "bg-emerald-100 text-emerald-700 border-emerald-200"
    case "completed":
      return "bg-slate-100 text-slate-600 border-slate-200"
    default:
      return "bg-slate-100 text-slate-600 border-slate-200"
  }
}

type RoleFilter = UserRole | "all"

export function RoleManagementView() {
  const [selectedRole, setSelectedRole] = useState<RoleFilter>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<RoleUser | null>(null)
  const [editForm, setEditForm] = useState({ name: "", email: "" })
  const [newRole, setNewRole] = useState<UserRole>("team_member")

  const getAllUsers = (): RoleUser[] => {
    const allUsers: RoleUser[] = []
    Object.values(roleUsers).forEach((users) => {
      allUsers.push(...users)
    })
    return allUsers
  }

  const users = selectedRole === "all" ? getAllUsers() : roleUsers[selectedRole]

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.department.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const hasDelayedTasks = (user: RoleUser) => {
    return user.taskStats.overdue > 0 || user.recentTasks.some((t) => t.status === "delayed")
  }

  const handleRemoveRole = () => {
    setIsRemoveDialogOpen(false)
    setSelectedUser(null)
  }

  const handleEditUser = () => {
    setIsEditDialogOpen(false)
    setSelectedUser(null)
  }

  const handleAssignRole = () => {
    setIsRoleDialogOpen(false)
    setSelectedUser(null)
  }

  const openEditDialog = (user: RoleUser) => {
    setSelectedUser(user)
    setEditForm({ name: user.name, email: user.email })
    setIsEditDialogOpen(true)
  }

  const openRoleDialog = (user: RoleUser) => {
    setSelectedUser(user)
    setNewRole(user.role)
    setIsRoleDialogOpen(true)
  }

  const totalUsersCount = getAllUsers().length

  return (
    <div className="flex-1 bg-background p-8 overflow-auto">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">
              Role Management
            </h1>
          </div>
          <p className="text-muted-foreground">Manage user roles and permissions across the system</p>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search users by name, email, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="grid grid-cols-5 gap-4">
          <Card
            className={cn(
              "cursor-pointer transition-all hover:border-primary/50",
              selectedRole === "all" && "border-primary bg-primary/5",
            )}
            onClick={() => setSelectedRole("all")}
          >
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4" />
                All Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsersCount}</div>
              <p className="text-xs text-muted-foreground mt-1">total users</p>
            </CardContent>
          </Card>
          {(["super_admin", "admin", "project_leader", "team_member"] as UserRole[]).map((role) => (
            <Card
              key={role}
              className={cn(
                "cursor-pointer transition-all hover:border-primary/50",
                selectedRole === role && "border-primary bg-primary/5",
              )}
              onClick={() => setSelectedRole(role)}
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">{ROLE_INFO[role].label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{roleUsers[role].length}</div>
                <p className="text-xs text-muted-foreground mt-1">users assigned</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Role Details - Hide when "All Users" is selected */}
        {selectedRole !== "all" && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge className="bg-primary/20 text-primary">{ROLE_INFO[selectedRole].label}</Badge>
                  <div>
                    <CardTitle>Role Details</CardTitle>
                    <CardDescription>{ROLE_INFO[selectedRole].description}</CardDescription>
                  </div>
                </div>
                <Button size="sm">Edit Role Permissions</Button>
              </div>
            </CardHeader>
          </Card>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>
                  {selectedRole === "all" ? "All Users" : `Users with ${ROLE_INFO[selectedRole].label} Role`}
                </CardTitle>
                <CardDescription>
                  {searchQuery ? `Found: ${filteredUsers.length} users` : `Total: ${filteredUsers.length} users`}
                </CardDescription>
              </div>
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Assign Role
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  {searchQuery ? "No users found matching your search" : "No users assigned to this role yet"}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className={cn(
                      "px-3 py-2 rounded-lg border transition-colors",
                      hasDelayedTasks(user)
                        ? "bg-red-50 border-red-200 hover:bg-red-100"
                        : "border-border hover:bg-muted/50",
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      {/* User Info - Compact inline layout */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="min-w-[140px]">
                          <p className="font-medium text-sm truncate">{user.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>

                        {selectedRole === "all" && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 shrink-0 bg-primary/10">
                            {ROLE_INFO[user.role].label}
                          </Badge>
                        )}

                        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 shrink-0">
                          {user.department}
                        </Badge>

                        <Badge
                          variant={user.status === "active" ? "default" : "secondary"}
                          className="text-[10px] px-1.5 py-0 h-5 shrink-0"
                        >
                          {user.status}
                        </Badge>

                        {/* Task Stats - Inline */}
                        <div className="flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span className="text-muted-foreground">{user.taskStats.ongoing}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span className="text-muted-foreground">{user.taskStats.completed}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            <span
                              className={
                                user.taskStats.overdue > 0 ? "text-red-600 font-medium" : "text-muted-foreground"
                              }
                            >
                              {user.taskStats.overdue}
                            </span>
                          </span>
                        </div>

                        {/* Recent Tasks - Compact badges */}
                        <div className="hidden lg:flex items-center gap-1.5 flex-1 min-w-0">
                          {user.recentTasks.slice(0, 3).map((task) => (
                            <Badge
                              key={task.id}
                              variant="outline"
                              className={cn(
                                "text-[10px] px-1.5 py-0 h-5 truncate max-w-[100px]",
                                getTaskStatusStyles(task.status),
                              )}
                            >
                              {task.title}
                            </Badge>
                          ))}
                        </div>

                        {/* Last Login - Compact */}
                        <span className="hidden xl:flex items-center text-[10px] text-muted-foreground whitespace-nowrap">
                          <Clock className="w-3 h-3 mr-1" />
                          {new Date(user.lastLogin).toLocaleDateString()}
                        </span>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                            <MoreVertical className="w-3.5 h-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEditDialog(user)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openRoleDialog(user)}>
                            <UserCog className="w-4 h-4 mr-2" />
                            Assign Role
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedUser(user)
                              setIsRemoveDialogOpen(true)
                            }}
                            className="text-destructive"
                          >
                            <UserX className="w-4 h-4 mr-2" />
                            Deactivate User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Role Hierarchy Info */}
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Role Hierarchy:</strong> Super Admin {">"} Admin {">"} Project Leader {">"} Team Member. Super
            admins can manage all users except other super admins.
          </AlertDescription>
        </Alert>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User Details</DialogTitle>
            <DialogDescription>Update {selectedUser?.name}'s information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditUser}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
            <DialogDescription>Change {selectedUser?.name}'s role</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Role</Label>
              <Badge className="bg-primary/20 text-primary">{selectedUser && ROLE_INFO[selectedUser.role].label}</Badge>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">New Role</Label>
              <Select value={newRole} onValueChange={(value) => setNewRole(value as UserRole)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="project_leader">Project Leader</SelectItem>
                  <SelectItem value="team_member">Team Member</SelectItem>
                  <SelectItem value="staff_admin">Staff Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignRole}>Assign Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate User Dialog */}
      <Dialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deactivate User</DialogTitle>
            <DialogDescription>
              Are you sure you want to deactivate {selectedUser?.name}? They will no longer be able to access the
              system.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRemoveDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRemoveRole}>
              Deactivate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
