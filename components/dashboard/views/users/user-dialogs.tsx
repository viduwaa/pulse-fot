"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { ROLE_INFO, type UserRole } from "@/lib/types"
import type { UserData } from "./types"

// ============ Change Role Dialog ============

interface ChangeRoleDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    selectedUser: UserData | null
    newRole: UserRole
    onRoleChange: (role: UserRole) => void
    onSubmit: () => void
    isSuperAdmin: boolean
    isAdmin: boolean
    isStaffAdmin: boolean
}

export function ChangeRoleDialog({
    open,
    onOpenChange,
    selectedUser,
    newRole,
    onRoleChange,
    onSubmit,
    isSuperAdmin,
    isAdmin,
    isStaffAdmin,
}: ChangeRoleDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Change User Role</DialogTitle>
                    <DialogDescription>Update {selectedUser?.name}'s role and permissions</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="newRole">New Role</Label>
                        <Select value={newRole} onValueChange={(value: UserRole) => onRoleChange(value)}>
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
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={onSubmit}>Update Role</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

// ============ Manage Permissions Dialog ============

interface ManagePermissionsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    selectedUser: UserData | null
    customPermissions: Record<string, boolean | string>
    onPermissionChange: (permissions: Record<string, boolean | string>) => void
    onSubmit: () => void
}

export function ManagePermissionsDialog({
    open,
    onOpenChange,
    selectedUser,
    customPermissions,
    onPermissionChange,
    onSubmit,
}: ManagePermissionsDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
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
                                        onPermissionChange({ ...customPermissions, canCreateUsers: checked })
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
                                        onPermissionChange({ ...customPermissions, canManageRoles: checked })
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
                                        onPermissionChange({ ...customPermissions, canManageUsers: checked })
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <h4 className="text-sm font-medium">Task Permissions</h4>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="canAssignTasks" className="flex-1">
                                    Assign Tasks
                                </Label>
                                <Switch
                                    id="canAssignTasks"
                                    checked={customPermissions.canAssignTasks as boolean}
                                    onCheckedChange={(checked) =>
                                        onPermissionChange({ ...customPermissions, canAssignTasks: checked })
                                    }
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="canViewProjects" className="flex-1">
                                    View All Tasks
                                </Label>
                                <Switch
                                    id="canViewProjects"
                                    checked={customPermissions.canViewProjects as boolean}
                                    onCheckedChange={(checked) =>
                                        onPermissionChange({ ...customPermissions, canViewProjects: checked })
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button onClick={onSubmit}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

// ============ Deactivate User Dialog ============

interface DeactivateUserDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    selectedUser: UserData | null
    onConfirm: () => void
}

export function DeactivateUserDialog({
    open,
    onOpenChange,
    selectedUser,
    onConfirm,
}: DeactivateUserDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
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
                    <AlertDialogAction onClick={onConfirm}>Deactivate</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
