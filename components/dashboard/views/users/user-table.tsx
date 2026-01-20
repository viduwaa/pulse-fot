"use client"

import { Eye, Shield, UserMinus, UserCheck, MoreHorizontal, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getDepartmentInfo, ROLE_INFO, LECTURER_TYPES } from "@/lib/types"
import type { UserData } from "./types"
import { getInitials } from "./types"

interface UserTableProps {
    users: UserData[]
    onViewDetails: (user: UserData) => void
    onChangeRole: (user: UserData) => void
    onReactivate: (user: UserData) => void
    onDeactivate: (user: UserData) => void
    canManage: boolean
}

export function UserTable({
    users,
    onViewDetails,
    onChangeRole,
    onReactivate,
    onDeactivate,
    canManage,
}: UserTableProps) {
    return (
        <div className="rounded-md border border-border/50">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Employee ID</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Dept</TableHead>
                        <TableHead className="text-center">Subtasks</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow
                            key={user.id}
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => onViewDetails(user)}
                        >
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-9 w-9">
                                        <AvatarFallback className="text-xs bg-linear-to-br from-primary/20 to-primary/10">
                                            {getInitials(user.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium text-sm">{user.name}</p>
                                        <p className="text-xs text-muted-foreground">{user.email}</p>
                                        {user.phone && (
                                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Phone className="w-3 h-3" />
                                                {user.phone}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <span className="text-sm font-mono text-muted-foreground">
                                    {user.employeeId || "—"}
                                </span>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col gap-1">
                                    <Badge variant="outline" className="text-xs w-fit">
                                        {ROLE_INFO[user.role]?.label || user.role}
                                    </Badge>
                                    {user.role !== 'staff_admin' && user.lecturerType && (
                                        <Badge
                                            variant="secondary"
                                            className={`text-xs w-fit ${LECTURER_TYPES[user.lecturerType]?.color || ""}`}
                                        >
                                            {LECTURER_TYPES[user.lecturerType]?.label || user.lecturerType}
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge
                                    variant="outline"
                                    className="text-xs font-semibold"
                                    style={{ borderColor: getDepartmentInfo(user.department)?.color }}
                                >
                                    {user.department}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                                <div className="flex flex-col items-center">
                                    <span className="font-semibold text-sm">
                                        {user.activeTasks + user.completedTasks}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                        {user.activeTasks} active / {user.completedTasks} done
                                    </span>
                                    {user.overdueTasks > 0 && (
                                        <span className="text-[10px] text-red-600">({user.overdueTasks} overdue)</span>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant={user.status === "active" ? "default" : "secondary"} className="text-xs">
                                    {user.status}
                                </Badge>
                            </TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onViewDetails(user) }}>
                                            <Eye className="w-4 h-4 mr-2" />
                                            View Details
                                        </DropdownMenuItem>
                                        {canManage && (
                                            <>
                                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onChangeRole(user) }}>
                                                    <Shield className="w-4 h-4 mr-2" />
                                                    Change Role
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                {user.status === 'inactive' ? (
                                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onReactivate(user) }}>
                                                        <UserCheck className="w-4 h-4 mr-2" />
                                                        Reactivate User
                                                    </DropdownMenuItem>
                                                ) : (
                                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDeactivate(user) }}>
                                                        <UserMinus className="w-4 h-4 mr-2" />
                                                        Deactivate User
                                                    </DropdownMenuItem>
                                                )}
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
