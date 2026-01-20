"use client"

import { Plus, Loader2, User, Mail, Phone, Building2, BadgeCheck, GraduationCap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { DEPARTMENTS, ROLE_INFO, type Department, type UserRole, type LecturerType } from "@/lib/types"

// Form data shape matching API expectations
export interface CreateUserFormData {
    firstName: string
    lastName: string
    email: string
    phone: string
    employeeId: string
    role: UserRole
    department: Department
    lecturerType: LecturerType
}

interface CreateUserModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    formData: CreateUserFormData
    onFormChange: (data: CreateUserFormData) => void
    onSubmit: () => void
    isLoading?: boolean
    isSuperAdmin: boolean
    isAdmin: boolean
    isStaffAdmin: boolean
    currentUserDepartment?: Department
}

export function CreateUserModal({
    open,
    onOpenChange,
    formData,
    onFormChange,
    onSubmit,
    isLoading = false,
    isSuperAdmin,
    isAdmin,
    isStaffAdmin,
    currentUserDepartment,
}: CreateUserModalProps) {
    const selectedRoleInfo = ROLE_INFO[formData.role]

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[560px] p-0 overflow-hidden">
                {/* Header with gradient */}
                <div className="bg-linear-to-r from-primary/10 via-primary/5 to-transparent px-6 pt-6 pb-4">
                    <DialogHeader>
                        <DialogTitle className="text-xl flex items-center gap-2">
                            <div className="p-2 rounded-lg bg-primary/10">
                                <User className="w-5 h-5 text-primary" />
                            </div>
                            Create New User
                        </DialogTitle>
                        <DialogDescription className="text-sm">
                            Login credentials will be sent to the user's email automatically.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <div className="px-6 pb-6 space-y-5">
                    {/* Personal Information */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Personal Information
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="firstName" className="text-xs">
                                    First Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="firstName"
                                    value={formData.firstName}
                                    onChange={(e) => onFormChange({ ...formData, firstName: e.target.value })}
                                    placeholder="John"
                                    className="h-9"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="lastName" className="text-xs">
                                    Last Name <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="lastName"
                                    value={formData.lastName}
                                    onChange={(e) => onFormChange({ ...formData, lastName: e.target.value })}
                                    placeholder="Doe"
                                    className="h-9"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="email" className="text-xs flex items-center gap-1">
                                    <Mail className="w-3 h-3" />
                                    Email <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => onFormChange({ ...formData, email: e.target.value })}
                                    placeholder="john@tec.rjt.ac.lk"
                                    className="h-9"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="phone" className="text-xs flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    Phone
                                </Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => onFormChange({ ...formData, phone: e.target.value })}
                                    placeholder="+94 77 123 4567"
                                    className="h-9"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-border/50" />

                    {/* Role & Department */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Building2 className="w-4 h-4" />
                            Role & Department
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="role" className="text-xs">
                                    Role <span className="text-destructive">*</span>
                                </Label>
                                <Select
                                    value={formData.role}
                                    onValueChange={(value: UserRole) => onFormChange({ ...formData, role: value })}
                                >
                                    <SelectTrigger className="h-9">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {(isSuperAdmin || isAdmin) && <SelectItem value="admin">Admin</SelectItem>}
                                        {isSuperAdmin && <SelectItem value="staff_admin">Staff Admin</SelectItem>}
                                        <SelectItem value="project_leader">Project Leader</SelectItem>
                                        <SelectItem value="team_member">Team Member</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="department" className="text-xs">
                                    Department <span className="text-destructive">*</span>
                                </Label>
                                <Select
                                    value={formData.department}
                                    onValueChange={(value: Department) => onFormChange({ ...formData, department: value })}
                                    disabled={isStaffAdmin || (!isSuperAdmin && currentUserDepartment !== undefined)}
                                >
                                    <SelectTrigger className="h-9">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {isStaffAdmin && currentUserDepartment
                                            ? DEPARTMENTS.filter((dept) => dept.code === currentUserDepartment).map((dept) => (
                                                <SelectItem key={dept.code} value={dept.code}>
                                                    {dept.name}
                                                </SelectItem>
                                            ))
                                            : DEPARTMENTS.map((dept) => (
                                                <SelectItem key={dept.code} value={dept.code}>
                                                    {dept.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        {/* Role description badge */}
                        {selectedRoleInfo && (
                            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/50 border border-border/50">
                                <BadgeCheck className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    <span className="font-medium text-foreground">{selectedRoleInfo.label}:</span>{" "}
                                    {selectedRoleInfo.description}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-border/50" />

                    {/* Employment Details */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <GraduationCap className="w-4 h-4" />
                            Employment Details
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="employeeId" className="text-xs">
                                    Employee ID <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="employeeId"
                                    value={formData.employeeId}
                                    onChange={(e) => onFormChange({ ...formData, employeeId: e.target.value })}
                                    placeholder="EMP-2025-001"
                                    className="h-9"
                                />
                            </div>
                            {formData.role !== 'staff_admin' && (
                                <div className="space-y-1.5">
                                    <Label htmlFor="lecturerType" className="text-xs">
                                        Lecturer Type
                                    </Label>
                                    <Select
                                        value={formData.lecturerType}
                                        onValueChange={(value: LecturerType) => onFormChange({ ...formData, lecturerType: value })}
                                    >
                                        <SelectTrigger className="h-9">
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
                    </div>

                    {/* Email Preview */}
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-emerald-600" />
                            <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                <span className="font-medium">Credentials will be sent to:</span>{" "}
                                {formData.email || "user@email.com"}
                            </p>
                        </div>
                    </div>
                </div>

                <DialogFooter className="px-6 py-4 bg-muted/30 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                        Cancel
                    </Button>
                    <Button onClick={onSubmit} disabled={isLoading}>
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Plus className="w-4 h-4 mr-2" />
                        )}
                        {isLoading ? "Creating..." : "Create User"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
