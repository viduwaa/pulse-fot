"use client"

import { useState, useMemo } from "react"
import { Plus, Users, Loader2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { ROLE_INFO, type Department, type UserRole, type LecturerType } from "@/lib/types"
import { useUsers, useUpdateUser, useDeactivateUser, type User } from "@/lib/hooks/api"
import { UsersStats } from "./users-stats"
import { UsersFilters } from "./users-filters"
import { UserCard } from "./user-card"
import { UserTable } from "./user-table"
import { UserDetailPanel } from "./user-detail-panel"
import { CreateUserModal, type CreateUserFormData } from "./create-user-modal"
import { ChangeRoleDialog, ManagePermissionsDialog, DeactivateUserDialog } from "./user-dialogs"
import type { UserData } from "./types"

interface UsersViewProps {
    currentUserRole: UserRole
    currentUserDepartment?: Department
}

export function UsersView({ currentUserRole, currentUserDepartment }: UsersViewProps) {
    const { toast } = useToast()

    // Filter state
    const [searchQuery, setSearchQuery] = useState("")
    const [roleFilter, setRoleFilter] = useState("all")
    const [departmentFilter, setDepartmentFilter] = useState<Department | "all">("all")
    const [statusFilter, setStatusFilter] = useState("all")
    const [performanceFilter, setPerformanceFilter] = useState<"all" | "high" | "medium" | "low">("all")
    const [viewMode, setViewMode] = useState<"cards" | "table">("cards")
    const [page, setPage] = useState(0)
    const LIMIT = 15

    // Modal/Dialog states
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
    const [isPermissionDialogOpen, setIsPermissionDialogOpen] = useState(false)
    const [isUserPanelOpen, setIsUserPanelOpen] = useState(false)
    const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null)
    const [isCreating, setIsCreating] = useState(false)

    // Form state
    const [formData, setFormData] = useState<CreateUserFormData>({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        employeeId: "",
        role: "team_member",
        department: currentUserDepartment || "IT",
        lecturerType: "junior",
    })

    const [newRole, setNewRole] = useState<UserRole>("team_member")
    const [customPermissions, setCustomPermissions] = useState<Record<string, boolean | string>>({})

    // Role-based access
    const roleInfo = ROLE_INFO[currentUserRole]
    if (!roleInfo) {
        console.error("[UsersView] Invalid user role:", currentUserRole)
        return <div>Error: Invalid user role</div>
    }

    const isSuperAdmin = roleInfo.isSuperAdmin
    const isAdmin = roleInfo.isAdmin
    const isStaffAdmin = roleInfo.isStaffAdmin
    const canManage = isAdmin || isSuperAdmin || isStaffAdmin

    // API hooks
    const { data: usersData, isLoading, refetch } = useUsers({
        status: statusFilter === "all" ? undefined : statusFilter as 'active' | 'inactive',
        role: roleFilter === "all" ? undefined : roleFilter,
        departmentId: departmentFilter === "all" ? undefined : departmentFilter,
        search: searchQuery || undefined,
        limit: LIMIT,
        offset: page * LIMIT,
    })
    const updateUserMutation = useUpdateUser()
    const deactivateUserMutation = useDeactivateUser()

    // Transform API users to UserData format
    const users: UserData[] = useMemo(() => {
        if (!usersData?.users) return []
        return usersData.users.map((u: User) => ({
            id: u.id,
            name: u.full_name || `${u.first_name} ${u.last_name}`,
            email: u.email,
            phone: u.phone,
            employeeId: u.employee_id,
            role: u.role as UserRole,
            department: (u.department?.code || 'IT') as Department,
            lecturerType: (u.lecturer_type || 'junior') as LecturerType,
            status: u.is_active ? 'active' : 'inactive',
            activeTasks: u.active_tasks || 0,
            completedTasks: u.completed_tasks || 0,
            overdueTasks: u.overdue_tasks || 0,
            lastActive: u.created_at || new Date().toISOString(),
            joinedDate: u.created_at || new Date().toISOString(),
            projectCompletionRate: u.completed_tasks && (u.active_tasks || 0) + (u.completed_tasks || 0) > 0
                ? Math.round((u.completed_tasks / ((u.active_tasks || 0) + u.completed_tasks)) * 100)
                : 0,
            lateClockIns: 0,
            recentTasks: (u.recent_tasks || []).map(t => ({
                id: t.id,
                title: t.title,
                status: t.status as 'pending' | 'in_progress' | 'completed' | 'overdue',
                dueDate: t.dueDate,
            })),
        }))
    }, [usersData])

    const totalUsers = usersData?.total || 0
    const totalPages = Math.ceil(totalUsers / LIMIT)

    // Role stats for overview
    const roleStats = [
        { role: "Admin", count: users.filter((u) => u.role === "admin").length, color: "border-blue-500" },
        { role: "Project Leader", count: users.filter((u) => u.role === "project_leader").length, color: "border-indigo-500" },
        { role: "Team Member", count: users.filter((u) => u.role === "team_member").length, color: "border-amber-500" },
    ]

    // Handlers
    const handleCreateUser = async () => {
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.employeeId) {
            toast({ title: "Missing Information", description: "Please fill in all required fields.", variant: "destructive" })
            return
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(formData.email)) {
            toast({ title: "Invalid Email", description: "Please enter a valid email address.", variant: "destructive" })
            return
        }

        setIsCreating(true)

        try {
            // Get department ID from department code
            const deptRes = await fetch(`/api/departments?code=${formData.department}`)
            let departmentId: string | null = null

            if (deptRes.ok) {
                const departments = await deptRes.json()
                if (departments && departments.length > 0) {
                    departmentId = departments[0].id
                }
            }

            if (!departmentId) {
                console.warn("Could not look up department ID for code:", formData.department)
            }

            const response = await fetch("/api/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    role: formData.role,
                    departmentId: departmentId,
                    lecturerType: formData.lecturerType,
                    phone: formData.phone || null,
                    employeeId: formData.employeeId,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || "Failed to create user")
            }

            toast({
                title: "Account Created Successfully",
                description: `Account for ${formData.firstName} ${formData.lastName} has been created. Credentials sent to ${formData.email}.`,
            })

            setIsCreateModalOpen(false)
            resetForm()
            refetch() // Refresh user list
        } catch (error) {
            console.error("User creation error:", error)
            toast({
                title: "Failed to Create User",
                description: error instanceof Error ? error.message : "An unexpected error occurred.",
                variant: "destructive",
            })
        } finally {
            setIsCreating(false)
        }
    }

    const resetForm = () => {
        setFormData({
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            employeeId: "",
            role: "team_member",
            department: currentUserDepartment || "IT",
            lecturerType: "junior",
        })
    }

    const handleChangeRole = async () => {
        if (!selectedUser) return
        try {
            await updateUserMutation.mutateAsync({
                userId: selectedUser.id,
                data: { role: newRole },
            })
            toast({
                title: "Role Updated",
                description: `${selectedUser.name}'s role has been changed to ${ROLE_INFO[newRole]?.label || newRole}.`,
            })
        } catch (error) {
            toast({
                title: "Failed to Update Role",
                description: error instanceof Error ? error.message : "An error occurred",
                variant: "destructive",
            })
        }
        setIsRoleDialogOpen(false)
        setSelectedUser(null)
    }

    const handleDeactivateUser = async () => {
        if (!selectedUser) return
        try {
            await deactivateUserMutation.mutateAsync(selectedUser.id)
            toast({ title: "User Deactivated", description: `${selectedUser.name}'s account has been deactivated.` })
        } catch (error) {
            toast({
                title: "Failed to Deactivate User",
                description: error instanceof Error ? error.message : "An error occurred",
                variant: "destructive",
            })
        }
        setIsDeactivateDialogOpen(false)
        setSelectedUser(null)
    }

    const handleSavePermissions = () => {
        toast({ title: "Permissions Updated", description: `${selectedUser?.name}'s permissions have been updated.` })
        setIsPermissionDialogOpen(false)
    }

    const openRoleDialog = (user: UserData) => {
        setSelectedUser(user)
        setNewRole(user.role)
        setIsRoleDialogOpen(true)
    }

    const openUserPanel = (user: UserData) => {
        setSelectedUser(user)
        setIsUserPanelOpen(true)
    }

    const openDeactivateDialog = (user: UserData) => {
        setSelectedUser(user)
        setIsDeactivateDialogOpen(true)
    }

    const openPermissionDialog = (user: UserData) => {
        setSelectedUser(user)
        const userRoleInfo = ROLE_INFO[user.role]
        if (!userRoleInfo) {
            console.error(`[UsersView] Invalid user role: ${user.role}`)
            return
        }
        setCustomPermissions({
            canCreateUsers: userRoleInfo.canCreateUsers,
            canManageRoles: userRoleInfo.canManageRoles !== "none",
            canAssignTasks: userRoleInfo.canAssignTasks !== "none",
            canViewProjects: userRoleInfo.canViewProjects !== "none",
            canManageUsers: userRoleInfo.canManageUsers !== "none",
        })
        setIsPermissionDialogOpen(true)
    }

    const handleOpenCreateModal = () => {
        if (isStaffAdmin && currentUserDepartment) {
            setFormData({ ...formData, department: currentUserDepartment, role: "team_member" })
        }
        setIsCreateModalOpen(true)
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-foreground">User Performance Dashboard</h1>
                    <p className="text-sm text-muted-foreground">
                        Monitor team accountability, task involvement, and individual performance metrics
                    </p>
                </div>
                {canManage && (
                    <Button onClick={handleOpenCreateModal}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create User
                    </Button>
                )}
            </div>

            {/* Role Overview Stats */}
            <UsersStats roleStats={roleStats} />

            {/* Filters */}
            <UsersFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                roleFilter={roleFilter}
                onRoleFilterChange={setRoleFilter}
                departmentFilter={departmentFilter}
                onDepartmentFilterChange={setDepartmentFilter}
                performanceFilter={performanceFilter}
                onPerformanceFilterChange={setPerformanceFilter}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                showDepartmentFilter={isSuperAdmin || isStaffAdmin}
            />

            {/* User List */}
            {isLoading ? (
                <Card className="border-border/50">
                    <CardContent className="py-12 text-center">
                        <Loader2 className="w-8 h-8 mx-auto text-muted-foreground animate-spin mb-4" />
                        <p className="text-muted-foreground">Loading users...</p>
                    </CardContent>
                </Card>
            ) : viewMode === "cards" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {users.map((user) => (
                        <UserCard
                            key={user.id}
                            user={user}
                            onViewDetails={openUserPanel}
                            onChangeRole={openRoleDialog}
                            onManagePermissions={openPermissionDialog}
                            onDeactivate={openDeactivateDialog}
                            canManage={canManage}
                        />
                    ))}
                </div>
            ) : (
                <UserTable
                    users={users}
                    onViewDetails={openUserPanel}
                    onChangeRole={openRoleDialog}
                    onManagePermissions={openPermissionDialog}
                    onDeactivate={openDeactivateDialog}
                    canManage={canManage}
                />
            )}

            {/* Pagination Info */}
            {!isLoading && totalUsers > 0 && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Showing {users.length} of {totalUsers} users</span>
                    {totalPages > 1 && (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(Math.max(0, page - 1))}
                                disabled={page === 0}
                            >
                                Previous
                            </Button>
                            <span>Page {page + 1} of {totalPages}</span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                                disabled={page >= totalPages - 1}
                            >
                                Next
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && users.length === 0 && (
                <Card className="border-border/50">
                    <CardContent className="py-12 text-center">
                        <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No users found matching your filters</p>
                    </CardContent>
                </Card>
            )}

            {/* User Detail Panel */}
            <UserDetailPanel
                user={selectedUser}
                open={isUserPanelOpen}
                onOpenChange={setIsUserPanelOpen}
                onChangeRole={openRoleDialog}
                onManagePermissions={openPermissionDialog}
                onDeactivate={openDeactivateDialog}
                canManage={canManage}
            />

            {/* Create User Modal */}
            <CreateUserModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                formData={formData}
                onFormChange={setFormData}
                onSubmit={handleCreateUser}
                isLoading={isCreating}
                isSuperAdmin={isSuperAdmin}
                isAdmin={isAdmin}
                isStaffAdmin={isStaffAdmin}
                currentUserDepartment={currentUserDepartment}
            />

            {/* Change Role Dialog */}
            <ChangeRoleDialog
                open={isRoleDialogOpen}
                onOpenChange={setIsRoleDialogOpen}
                selectedUser={selectedUser}
                newRole={newRole}
                onRoleChange={setNewRole}
                onSubmit={handleChangeRole}
                isSuperAdmin={isSuperAdmin}
                isAdmin={isAdmin}
                isStaffAdmin={isStaffAdmin}
            />

            {/* Manage Permissions Dialog */}
            <ManagePermissionsDialog
                open={isPermissionDialogOpen}
                onOpenChange={setIsPermissionDialogOpen}
                selectedUser={selectedUser}
                customPermissions={customPermissions}
                onPermissionChange={setCustomPermissions}
                onSubmit={handleSavePermissions}
            />

            {/* Deactivate User Dialog */}
            <DeactivateUserDialog
                open={isDeactivateDialogOpen}
                onOpenChange={setIsDeactivateDialogOpen}
                selectedUser={selectedUser}
                onConfirm={handleDeactivateUser}
            />
        </div>
    )
}
