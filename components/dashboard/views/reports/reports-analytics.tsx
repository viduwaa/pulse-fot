"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
    ClipboardList,
    CheckCircle2,
    AlertCircle,
    Clock,
    Users,
    TrendingUp,
    BarChart3,
    PieChart,
    Target,
    Trophy,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useAnalytics, type AnalyticsResponse } from "@/lib/hooks/api/use-reports"
import {
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
} from "recharts"

interface ReportsAnalyticsProps {
    departmentId?: string
}

export function ReportsAnalytics({ departmentId }: ReportsAnalyticsProps) {
    const { data, isLoading, error } = useAnalytics({ departmentId })

    if (isLoading) {
        return <AnalyticsSkeleton />
    }

    if (error || !data) {
        return (
            <Card className="border-destructive/20 bg-destructive/5">
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                    <AlertCircle className="w-12 h-12 text-destructive" />
                    <div>
                        <h3 className="text-lg font-bold text-destructive">Error Loading Analytics</h3>
                        <p className="text-muted-foreground">{error?.message || "Failed to load analytics data"}</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    const { overallSummary, categoryDistribution, priorityDistribution, userSubtaskStats, subtaskDueSummary, departmentPerformance } = data

    const priorityColors: Record<string, string> = {
        urgent: "#ef4444",
        high: "#f97316",
        medium: "#eab308",
        low: "#22c55e",
    }

    return (
        <div className="space-y-6">
            {/* Overall Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 stagger-grid">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                                <ClipboardList className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Main Tasks</p>
                                <p className="text-2xl font-bold">{overallSummary.totalMainTasks}</p>
                                <p className="text-[10px] text-muted-foreground">
                                    {overallSummary.completedMainTasks} completed
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-success/10">
                                <Target className="w-5 h-5 text-success" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Subtasks</p>
                                <p className="text-2xl font-bold">{overallSummary.totalSubtasks}</p>
                                <p className="text-[10px] text-muted-foreground">
                                    in {overallSummary.totalMainTasks} main tasks
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-chart-1/10">
                                <TrendingUp className="w-5 h-5 text-chart-1" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Completion Rate</p>
                                <p className="text-2xl font-bold">{overallSummary.subtaskCompletionRate}%</p>
                                <Progress value={overallSummary.subtaskCompletionRate} className="h-1.5 mt-1" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-destructive/10">
                                <AlertCircle className="w-5 h-5 text-destructive" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground">Overdue</p>
                                <p className="text-2xl font-bold text-destructive">{overallSummary.overdueSubtasks}</p>
                                <p className="text-[10px] text-muted-foreground">
                                    subtasks past deadline
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Subtask Due Summary */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Clock className="w-5 h-5 text-primary" />
                        Subtask Deadlines
                    </CardTitle>
                    <CardDescription>Upcoming and overdue subtasks</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {subtaskDueSummary.map((item) => (
                            <div
                                key={item.dueCategory}
                                className={cn(
                                    "p-4 rounded-lg border",
                                    item.dueCategory === "overdue" && "border-destructive/30 bg-destructive/5",
                                    item.dueCategory === "due_today" && "border-warning/30 bg-warning/5",
                                    item.dueCategory === "due_this_week" && "border-primary/30 bg-primary/5",
                                    item.dueCategory === "due_this_month" && "border-muted bg-muted/50"
                                )}
                            >
                                <p className="text-2xl font-bold">{item.count}</p>
                                <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Distribution Pie Chart */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <PieChart className="w-5 h-5 text-primary" />
                            Tasks by Category
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {categoryDistribution.length > 0 ? (
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RechartsPieChart>
                                        <Pie
                                            data={categoryDistribution}
                                            dataKey="totalTasks"
                                            nameKey="categoryName"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label={({ categoryName, totalTasks }) => `${categoryName}: ${totalTasks}`}
                                        >
                                            {categoryDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.categoryColor} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </RechartsPieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                                No category data available
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Priority Distribution Bar Chart */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-primary" />
                            Tasks by Priority
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={priorityDistribution} layout="vertical">
                                    <XAxis type="number" />
                                    <YAxis dataKey="priority" type="category" width={80} />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="completedCount" name="Completed" stackId="a" fill="#22c55e" />
                                    <Bar dataKey="pendingCount" name="Pending" stackId="a" fill="#6b7280" />
                                    <Bar dataKey="overdueCount" name="Overdue" stackId="a" fill="#ef4444" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Top Performers */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-warning" />
                        Top Performers (by Subtask Completion)
                    </CardTitle>
                    <CardDescription>Team members ranked by completed subtasks</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {userSubtaskStats.slice(0, 5).map((user, index) => (
                            <div
                                key={user.userId}
                                className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                            >
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                                    {index + 1}
                                </div>
                                <Avatar className="w-10 h-10 border-2 border-border">
                                    <AvatarImage src={user.avatarUrl || undefined} />
                                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                        {user.fullName.split(" ").map(n => n[0]).join("").slice(0, 2)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{user.fullName}</p>
                                    <p className="text-xs text-muted-foreground">{user.departmentCode}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-lg">{user.completedSubtasks}</p>
                                    <p className="text-[10px] text-muted-foreground">of {user.totalAssignedSubtasks} subtasks</p>
                                </div>
                                <div className="w-24">
                                    <Progress value={user.completionRate} className="h-2" />
                                    <p className="text-[10px] text-muted-foreground text-center mt-1">{user.completionRate}%</p>
                                </div>
                            </div>
                        ))}
                        {userSubtaskStats.length === 0 && (
                            <p className="text-center text-muted-foreground py-8">No user data available</p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Department Performance */}
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Users className="w-5 h-5 text-primary" />
                        Department Performance
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {departmentPerformance.map((dept) => (
                            <div
                                key={dept.departmentId}
                                className="p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h4 className="font-semibold">{dept.departmentCode}</h4>
                                        <p className="text-xs text-muted-foreground">{dept.departmentName}</p>
                                    </div>
                                    <Badge variant="outline" className="text-xs">
                                        {dept.teamMemberCount} members
                                    </Badge>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Tasks</span>
                                        <span className="font-medium">
                                            {dept.completedTasks}/{dept.totalTasks}
                                        </span>
                                    </div>
                                    <Progress value={dept.taskCompletionRate} className="h-1.5" />
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Subtasks</span>
                                        <span className="font-medium">
                                            {dept.completedSubtasks}/{dept.totalSubtasks}
                                        </span>
                                    </div>
                                    <Progress value={dept.subtaskCompletionRate} className="h-1.5" />
                                </div>
                            </div>
                        ))}
                        {departmentPerformance.length === 0 && (
                            <p className="col-span-full text-center text-muted-foreground py-8">
                                No department data available
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

function AnalyticsSkeleton() {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                    <Card key={i}>
                        <CardContent className="p-4">
                            <Skeleton className="h-20 w-full" />
                        </CardContent>
                    </Card>
                ))}
            </div>
            <Card>
                <CardContent className="p-6">
                    <Skeleton className="h-[200px] w-full" />
                </CardContent>
            </Card>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardContent className="p-6">
                        <Skeleton className="h-[300px] w-full" />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <Skeleton className="h-[300px] w-full" />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
