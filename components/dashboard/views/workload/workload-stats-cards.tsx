"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Users,
    AlertTriangle,
    CheckCircle2,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { WorkloadStats } from "@/lib/hooks/api/use-workload"

interface WorkloadStatsCardsProps {
    stats: WorkloadStats | undefined
    isLoading: boolean
}

function getWorkloadColor(score: number): string {
    if (score >= 90) return "text-red-500"
    if (score >= 70) return "text-amber-500"
    return "text-emerald-500"
}

export function WorkloadStatsCards({ stats, isLoading }: WorkloadStatsCardsProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                    <Card key={i}>
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-20" />
                                    <Skeleton className="h-8 w-16" />
                                </div>
                                <Skeleton className="h-10 w-10 rounded-full" />
                            </div>
                            <Skeleton className="h-4 w-32 mt-2" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    const totalTasks = stats?.totalTasks ?? 0
    const completedTasks = stats?.completedTasks ?? 0
    const overdueTasks = stats?.overdueTasks ?? 0
    const averageWorkload = stats?.averageWorkload ?? 0
    const completionRate = stats?.completionRate ?? 0
    const weekOverWeek = stats?.weekOverWeek ?? { totalChange: 0, completedChange: 0, overdueChange: 0 }

    return (
        <div className="grid grid-cols-4 gap-4">
            <Card>
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Total Tasks</p>
                            <p className="text-2xl font-bold">{totalTasks}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 mt-2 text-sm">
                        {weekOverWeek.totalChange >= 0 ? (
                            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                        ) : (
                            <ArrowDownRight className="w-4 h-4 text-red-500" />
                        )}
                        <span className={weekOverWeek.totalChange >= 0 ? "text-emerald-500 font-medium" : "text-red-500 font-medium"}>
                            {Math.abs(weekOverWeek.totalChange)}%
                        </span>
                        <span className="text-muted-foreground">vs last week</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Completed</p>
                            <p className="text-2xl font-bold">{completedTasks}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 mt-2 text-sm">
                        <span className="text-muted-foreground">Completion rate:</span>
                        <span className="font-medium">{completionRate}%</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Overdue</p>
                            <p className="text-2xl font-bold text-red-500">{overdueTasks}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 mt-2 text-sm">
                        {weekOverWeek.overdueChange <= 0 ? (
                            <ArrowDownRight className="w-4 h-4 text-emerald-500" />
                        ) : (
                            <ArrowUpRight className="w-4 h-4 text-red-500" />
                        )}
                        <span className={weekOverWeek.overdueChange <= 0 ? "text-emerald-500 font-medium" : "text-red-500 font-medium"}>
                            {Math.abs(weekOverWeek.overdueChange)}%
                        </span>
                        <span className="text-muted-foreground">vs last week</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-muted-foreground">Avg Workload</p>
                            <p className={cn("text-2xl font-bold", getWorkloadColor(averageWorkload))}>
                                {averageWorkload}%
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                            <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                    </div>
                    <div className="mt-2">
                        <Progress value={averageWorkload} className="h-2" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
