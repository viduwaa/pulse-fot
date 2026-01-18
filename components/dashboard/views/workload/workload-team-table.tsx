"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"
import type { TeamMemberWorkload } from "@/lib/hooks/api/use-workload"

interface WorkloadTeamTableProps {
    teamMembers: TeamMemberWorkload[] | undefined
    departments: { id: string; name: string; code: string }[] | undefined
    isLoading: boolean
    filterDepartment: string
    onFilterDepartmentChange: (value: string) => void
    sortBy: string
    onSortByChange: (value: string) => void
}

function getWorkloadColor(score: number): string {
    if (score >= 90) return "text-red-500"
    if (score >= 70) return "text-amber-500"
    return "text-emerald-500"
}

function getWorkloadLabel(score: number): string {
    if (score >= 90) return "Overloaded"
    if (score >= 70) return "High"
    if (score >= 40) return "Balanced"
    return "Light"
}

export function WorkloadTeamTable({
    teamMembers,
    departments,
    isLoading,
    filterDepartment,
    onFilterDepartmentChange,
    sortBy,
    onSortByChange,
}: WorkloadTeamTableProps) {
    // Filter and sort team members
    const filteredMembers = (teamMembers || [])
        .filter(
            (member) => filterDepartment === "all" || member.departmentId === filterDepartment
        )
        .sort((a, b) => {
            if (sortBy === "workload") return b.workloadScore - a.workloadScore
            if (sortBy === "tasks") return b.tasksAssigned - a.tasksAssigned
            if (sortBy === "completed") return b.tasksCompleted - a.tasksCompleted
            return 0
        })

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">Team Workload</CardTitle>
                        <CardDescription>Individual workload and task distribution</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        <Select value={filterDepartment} onValueChange={onFilterDepartmentChange}>
                            <SelectTrigger className="w-[160px]">
                                <SelectValue placeholder="Department" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Departments</SelectItem>
                                {(departments || []).map((dept) => (
                                    <SelectItem key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={sortBy} onValueChange={onSortByChange}>
                            <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="workload">Workload</SelectItem>
                                <SelectItem value="tasks">Total Tasks</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-4 p-4 rounded-lg border"
                            >
                                <Skeleton className="h-10 w-10 rounded-full" />
                                <div className="flex-1 min-w-0 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-5 w-32" />
                                        <Skeleton className="h-5 w-20" />
                                    </div>
                                    <Skeleton className="h-4 w-24" />
                                </div>
                                <div className="flex items-center gap-6">
                                    {[...Array(3)].map((_, j) => (
                                        <div key={j} className="text-center space-y-1">
                                            <Skeleton className="h-6 w-8 mx-auto" />
                                            <Skeleton className="h-3 w-16" />
                                        </div>
                                    ))}
                                    <div className="w-24 flex items-center justify-end gap-2">
                                        <Skeleton className="h-5 w-10" />
                                        <Skeleton className="h-5 w-16" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredMembers.length > 0 ? (
                    <div className="space-y-4">
                        {filteredMembers.map((member) => (
                            <div
                                key={member.id}
                                className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                            >
                                <Avatar className="w-10 h-10">
                                    {member.avatarUrl && <AvatarImage src={member.avatarUrl} alt={member.name} />}
                                    <AvatarFallback>
                                        {member.name
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")
                                            .toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <p className="font-medium">{member.name}</p>
                                        <Badge variant="secondary" className="text-xs">
                                            {member.departmentCode || member.departmentName}
                                        </Badge>
                                        {member.trend === "up" && (
                                            <TrendingUp className="w-4 h-4 text-amber-500" />
                                        )}
                                        {member.trend === "down" && (
                                            <TrendingDown className="w-4 h-4 text-emerald-500" />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                        <span>{member.tasksAssigned} tasks</span>
                                        {member.hoursLogged > 0 && <span>{member.hoursLogged}h logged</span>}
                                    </div>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-center">
                                        <p className="text-lg font-semibold text-emerald-500">
                                            {member.tasksCompleted}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Completed</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-lg font-semibold text-blue-500">
                                            {member.tasksInProgress}
                                        </p>
                                        <p className="text-xs text-muted-foreground">In Progress</p>
                                    </div>
                                    <div className="text-center">
                                        <p
                                            className={cn(
                                                "text-lg font-semibold",
                                                member.tasksOverdue > 0 ? "text-red-500" : "text-muted-foreground"
                                            )}
                                        >
                                            {member.tasksOverdue}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Overdue</p>
                                    </div>

                                    <div className="w-32">
                                        <div className="flex items-center justify-between mb-1">
                                            <span
                                                className={cn(
                                                    "text-sm font-medium",
                                                    getWorkloadColor(member.workloadScore)
                                                )}
                                            >
                                                {member.workloadScore}%
                                            </span>
                                            <Badge
                                                variant="secondary"
                                                className={cn(
                                                    "text-xs",
                                                    member.workloadScore >= 90 &&
                                                    "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
                                                    member.workloadScore >= 70 &&
                                                    member.workloadScore < 90 &&
                                                    "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
                                                    member.workloadScore < 70 &&
                                                    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                                                )}
                                            >
                                                {getWorkloadLabel(member.workloadScore)}
                                            </Badge>
                                        </div>
                                        <Progress value={member.workloadScore} className="h-2" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-12 text-center text-muted-foreground">
                        No team members found
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
