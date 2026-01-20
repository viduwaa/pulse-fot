"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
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
    isLoading?: boolean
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
    isLoading,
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
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button onClick={onSubmit} disabled={isLoading}>
                        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Update Role
                    </Button>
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
    isLoading?: boolean
}

export function DeactivateUserDialog({
    open,
    onOpenChange,
    selectedUser,
    onConfirm,
    isLoading,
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
                    <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={isLoading}
                    >
                        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Deactivate
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
