"use client"

import {
    MoreHorizontal,
    Shield,
    UserMinus,
    UserCheck,
    UserX,
    Eye,
    CheckCircle2,
    AlertTriangle,
    ClipboardList,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getDepartmentInfo, ROLE_INFO, LECTURER_TYPES } from "@/lib/types"
import type { UserData } from "./types"
import { getPerformanceColor, getInitials } from "./types"

interface UserCardProps {
    user: UserData
    onViewDetails: (user: UserData) => void
    onChangeRole: (user: UserData) => void
    onReactivate: (user: UserData) => void
    onDeactivate: (user: UserData) => void
    canManage: boolean
}

export function UserCard({
    user,
    onViewDetails,
    onChangeRole,
    onReactivate,
    onDeactivate,
    canManage,
}: UserCardProps) {
    const totalTasks = user.activeTasks + user.completedTasks + user.overdueTasks

    // Get card border color based on most critical task status
    // Priority: Delayed (red) > Near Deadline (orange) > Ongoing (green) > Completed (cyan)
    const getCardStatusColor = () => {
        if (user.overdueTasks > 0) {
            return "border-l-red-500" // Delayed - highest priority
        }
        // Check for near deadline tasks (tasks due within 2 days)
        const hasNearDeadline = user.recentTasks.some(t =>
            t.status !== "completed" && t.status !== "overdue" && t.dueDate
        )
        if (hasNearDeadline && user.activeTasks > 0) {
            return "border-l-orange-500" // Near Deadline
        }
        if (user.activeTasks > 0) {
            return "border-l-emerald-500" // Ongoing
        }
        return "border-l-cyan-500" // Completed or no tasks
    }

    const isDeactivated = user.status === 'inactive'

    return (
        <Card
            className={`border-l-4 ${isDeactivated ? 'border-l-gray-400 opacity-75' : getCardStatusColor()} hover:shadow-lg transition-all duration-300 relative overflow-hidden group cursor-pointer`}
            onClick={() => onViewDetails(user)}
        >
            {/* Deactivated overlay */}
            {isDeactivated && (
                <div className="absolute inset-0 bg-gray-500/10 pointer-events-none z-10" />
            )}

            {/* Background gradient overlay */}
            <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <CardContent className="p-4 relative">
                {/* Header: Avatar + Name + Actions */}
                <div className="flex items-start gap-3 mb-3">
                    <Avatar className="h-10 w-10 border-2 border-primary/20 shrink-0">
                        <AvatarFallback className="text-sm font-semibold bg-linear-to-br from-primary/20 to-primary/10">
                            {getInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                            <div className="min-w-0">
                                <h3 className="text-sm font-semibold text-foreground truncate">{user.name}</h3>
                                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                    <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                                        {ROLE_INFO[user.role]?.label || user.role}
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className="text-[10px] px-1.5 py-0"
                                        style={{ borderColor: getDepartmentInfo(user.department)?.color }}
                                    >
                                        {user.department}
                                    </Badge>
                                    {isDeactivated && (
                                        <Badge variant="destructive" className="text-[10px] px-1.5 py-0 gap-0.5">
                                            <UserX className="w-2.5 h-2.5" />
                                            Deactivated
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            {/* Actions Menu */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 shrink-0">
                                        <MoreHorizontal className="h-3.5 w-3.5" />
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
                        </div>
                    </div>
                </div>

                {/* Task Stats Grid - 4 columns */}
                <div className="grid grid-cols-4 gap-2 mb-3">
                    <div className="text-center p-2 rounded-md bg-muted/30">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Total</p>
                        <p className="text-lg font-bold text-foreground">{totalTasks}</p>
                    </div>
                    <div className="text-center p-2 rounded-md bg-primary/10">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Active</p>
                        <p className="text-lg font-bold text-primary">{user.activeTasks}</p>
                    </div>
                    <div className="text-center p-2 rounded-md bg-emerald-500/10">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Done</p>
                        <p className="text-lg font-bold text-emerald-600">{user.completedTasks}</p>
                    </div>
                    <div className="text-center p-2 rounded-md bg-red-500/10">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Overdue</p>
                        <p className="text-lg font-bold text-red-600">{user.overdueTasks}</p>
                    </div>
                </div>

                {/* Recent Tasks - Compact with Status Colors */}
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                            <ClipboardList className="w-3 h-3" />
                            Recent Tasks
                        </span>
                        {user.overdueTasks > 0 && (
                            <Badge variant="destructive" className="text-[9px] px-1 py-0 h-4">
                                <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
                                {user.overdueTasks} overdue
                            </Badge>
                        )}
                    </div>

                    {user.recentTasks.length > 0 ? (
                        <div className="space-y-1">
                            {user.recentTasks.slice(0, 2).map((task) => {
                                // Get task status styling matching the theme
                                // Red = Delayed, Orange = Near Deadline/Pending, Green = Ongoing, Cyan = Completed
                                const getTaskStyle = () => {
                                    if (task.status === "overdue") {
                                        return "border-l-2 border-l-red-500 bg-red-500/10"
                                    }
                                    if (task.status === "pending") {
                                        return "border-l-2 border-l-orange-500 bg-orange-500/10"
                                    }
                                    if (task.status === "in_progress") {
                                        return "border-l-2 border-l-emerald-500 bg-emerald-500/10"
                                    }
                                    if (task.status === "completed") {
                                        return "border-l-2 border-l-cyan-500 bg-cyan-500/10"
                                    }
                                    return "bg-muted/20"
                                }

                                return (
                                    <div
                                        key={task.id}
                                        className={`flex items-center justify-between py-1.5 px-2 rounded text-xs ${getTaskStyle()}`}
                                    >
                                        <p className="truncate flex-1 mr-2 text-foreground">{task.title}</p>
                                        {task.status === "completed" && (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                                        )}
                                        {task.status === "overdue" && (
                                            <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                                        )}
                                        {task.status === "in_progress" && (
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                        )}
                                        {task.status === "pending" && (
                                            <div className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground italic text-center py-2">No tasks assigned</p>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
