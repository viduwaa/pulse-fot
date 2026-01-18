"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Cell,
} from "recharts"
import type { DepartmentWorkload, DailyTrend } from "@/lib/hooks/api/use-workload"

interface WorkloadChartsProps {
    departmentData: DepartmentWorkload[] | undefined
    trendsData: DailyTrend[] | undefined
    isLoadingDepartments: boolean
    isLoadingTrends: boolean
}

export function WorkloadCharts({
    departmentData,
    trendsData,
    isLoadingDepartments,
    isLoadingTrends,
}: WorkloadChartsProps) {
    // Transform department data for chart
    const chartDepartmentData = (departmentData || []).map((d) => ({
        name: d.code || d.name.substring(0, 10),
        tasks: d.totalTasks,
        completed: d.completedTasks,
        workload: d.workloadPercentage,
    }))

    // Transform trends data for chart - show all 7 days
    const chartTrendsData = (trendsData || []).map((t) => ({
        day: t.day,
        tasks: t.tasksAssigned,
        completed: t.tasksCompleted,
    }))

    return (
        <div className="grid grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Department Workload</CardTitle>
                    <CardDescription>Task distribution across departments</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoadingDepartments ? (
                        <div className="flex items-end justify-between h-[250px] gap-4 px-4">
                            {[...Array(5)].map((_, j) => (
                                <div key={j} className="flex flex-col items-center gap-2 flex-1">
                                    <Skeleton
                                        className="w-full"
                                        style={{ height: `${Math.random() * 150 + 50}px` }}
                                    />
                                    <Skeleton className="h-3 w-8" />
                                </div>
                            ))}
                        </div>
                    ) : chartDepartmentData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={chartDepartmentData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={60} tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="tasks" fill="#3b82f6" name="Total Tasks" radius={[0, 4, 4, 0]}>
                                    {chartDepartmentData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.workload >= 80 ? "#ef4444" : "#3b82f6"}
                                        />
                                    ))}
                                </Bar>
                                <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                            No department data available
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Weekly Progress</CardTitle>
                    <CardDescription>Tasks assigned vs completed this week</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoadingTrends ? (
                        <div className="flex items-end justify-between h-[250px] gap-4 px-4">
                            {[...Array(5)].map((_, j) => (
                                <div key={j} className="flex flex-col items-center gap-2 flex-1">
                                    <Skeleton
                                        className="w-full"
                                        style={{ height: `${Math.random() * 150 + 50}px` }}
                                    />
                                    <Skeleton className="h-3 w-8" />
                                </div>
                            ))}
                        </div>
                    ) : chartTrendsData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={chartTrendsData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="tasks" fill="#3b82f6" name="Assigned" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                            No trends data available
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
