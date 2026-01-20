"use client"

import { useMemo, useState } from "react"
import {
    CheckCircle2,
    Clock,
    AlertCircle,
    Download,
    Loader2,
    Calendar,
    Timer,
    Target,
    TrendingUp,
    ChevronLeft,
    ChevronRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RefreshButton } from "@/components/ui/refresh-button"
import { useTasks } from "@/lib/hooks/api"
import { useAuth } from "@/lib/auth"
import { format, differenceInDays, isAfter } from "date-fns"
import { cn } from "@/lib/utils"

interface CompletedSubtask {
    id: string
    title: string
    taskId: string
    taskTitle: string
    category: string
    dueDate: string | null
    completedDate: string
    isLate: boolean
}

export function TeamMemberReports() {
    const { profile } = useAuth()
    const { data: tasks = [], isLoading, error, refetch, isFetching } = useTasks()
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 10

    // Extract completed subtasks from all tasks
    const completedSubtasks = useMemo(() => {
        const subtasks: CompletedSubtask[] = []

        tasks.forEach((task: any) => {
            if (task.subtasks && task.subtasks.length > 0) {
                task.subtasks.forEach((st: any) => {
                    if (st.is_completed) {
                        const dueDate = st.due_date ? new Date(st.due_date) : null
                        const completedDate = st.completed_at ? new Date(st.completed_at) : new Date()
                        const isLate = dueDate ? isAfter(completedDate, dueDate) : false

                        subtasks.push({
                            id: st.id,
                            title: st.title,
                            taskId: task.id,
                            taskTitle: task.title,
                            category: task.category?.name || "Uncategorized",
                            dueDate: st.due_date,
                            completedDate: st.completed_at || new Date().toISOString(),
                            isLate,
                        })
                    }
                })
            }
        })

        // Sort by completed date descending
        return subtasks.sort((a, b) =>
            new Date(b.completedDate).getTime() - new Date(a.completedDate).getTime()
        )
    }, [tasks])

    // Calculate all subtasks (for metrics)
    const allSubtasks = useMemo(() => {
        const subtasks: any[] = []
        tasks.forEach((task: any) => {
            if (task.subtasks) {
                task.subtasks.forEach((st: any) => {
                    subtasks.push({
                        ...st,
                        dueDate: st.due_date,
                        isCompleted: st.is_completed,
                    })
                })
            }
        })
        return subtasks
    }, [tasks])

    // Calculate metrics
    const metrics = useMemo(() => {
        const completed = completedSubtasks.length
        const pending = allSubtasks.filter((s) => !s.isCompleted).length
        const onTime = completedSubtasks.filter((s) => !s.isLate).length
        const onTimeRate = completed > 0 ? Math.round((onTime / completed) * 100) : 0

        // Calculate average completion time (in days)
        let avgDays = 0
        const completedWithDates = completedSubtasks.filter((s) => s.dueDate)
        if (completedWithDates.length > 0) {
            const totalDays = completedWithDates.reduce((sum, s) => {
                const days = Math.abs(differenceInDays(new Date(s.completedDate), new Date(s.dueDate!)))
                return sum + days
            }, 0)
            avgDays = Math.round(totalDays / completedWithDates.length)
        }

        return {
            completed,
            pending,
            onTimeRate,
            avgDays,
        }
    }, [completedSubtasks, allSubtasks])

    // Pagination
    const totalPages = Math.ceil(completedSubtasks.length / itemsPerPage)
    const paginatedSubtasks = completedSubtasks.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    )

    // Export to CSV
    const handleExportCSV = () => {
        const headers = ["Subtask", "Main Task", "Category", "Due Date", "Completed Date", "Status"]
        const rows = completedSubtasks.map((s) => [
            s.title,
            s.taskTitle,
            s.category,
            s.dueDate ? format(new Date(s.dueDate), "yyyy-MM-dd") : "N/A",
            format(new Date(s.completedDate), "yyyy-MM-dd"),
            s.isLate ? "Late" : "On-time",
        ])

        const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n")
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.setAttribute("href", url)
        link.setAttribute("download", `my-completed-subtasks-${format(new Date(), "yyyy-MM-dd")}.csv`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center p-24 space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <p className="text-muted-foreground animate-pulse">Loading your reports...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-8">
                <Card className="border-destructive/20 bg-destructive/5">
                    <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                        <AlertCircle className="w-12 h-12 text-destructive" />
                        <div>
                            <h3 className="text-lg font-bold text-destructive">Error Loading Reports</h3>
                            <p className="text-muted-foreground">
                                {error instanceof Error ? error.message : "An error occurred"}
                            </p>
                        </div>
                        <Button variant="outline" onClick={() => refetch()}>
                            Try Again
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight font-display">My Performance</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Track your completed work and export reports
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <RefreshButton
                        onRefresh={() => { refetch() }}
                        isRefreshing={isFetching}
                        tooltip="Refresh data"
                        size="md"
                    />
                    <Button onClick={handleExportCSV} className="gap-2" disabled={completedSubtasks.length === 0}>
                        <Download className="w-4 h-4" />
                        Export CSV
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4">
                <Card className="bg-linear-to-br from-emerald-500/10 to-transparent border-emerald-500/20">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-emerald-500/20">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{metrics.completed}</p>
                                <p className="text-xs text-muted-foreground">Subtasks Completed</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-linear-to-br from-blue-500/10 to-transparent border-blue-500/20">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-blue-500/20">
                                <TrendingUp className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{metrics.onTimeRate}%</p>
                                <p className="text-xs text-muted-foreground">On-Time Rate</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-linear-to-br from-purple-500/10 to-transparent border-purple-500/20">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-purple-500/20">
                                <Timer className="w-5 h-5 text-purple-500" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{metrics.avgDays}d</p>
                                <p className="text-xs text-muted-foreground">Avg Completion</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-linear-to-br from-amber-500/10 to-transparent border-amber-500/20">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-amber-500/20">
                                <Target className="w-5 h-5 text-amber-500" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{metrics.pending}</p>
                                <p className="text-xs text-muted-foreground">Pending Subtasks</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Completed Subtasks Table */}
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-lg font-display">Completed Subtasks</CardTitle>
                            <CardDescription>Your work history with completion details</CardDescription>
                        </div>
                        <Badge variant="secondary">{completedSubtasks.length} total</Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    {completedSubtasks.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-border text-muted-foreground">
                                            <th className="text-left py-3 px-4 font-medium">Subtask</th>
                                            <th className="text-left py-3 px-4 font-medium">Main Task</th>
                                            <th className="text-left py-3 px-2 font-medium">Category</th>
                                            <th className="text-left py-3 px-2 font-medium">Completed</th>
                                            <th className="text-center py-3 px-2 font-medium">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paginatedSubtasks.map((subtask) => (
                                            <tr
                                                key={subtask.id}
                                                className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                                            >
                                                <td className="py-3 px-4">
                                                    <p className="font-medium truncate max-w-[200px]">{subtask.title}</p>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <p className="text-muted-foreground truncate max-w-[200px]">
                                                        {subtask.taskTitle}
                                                    </p>
                                                </td>
                                                <td className="py-3 px-2">
                                                    <Badge variant="outline" className="text-xs">
                                                        {subtask.category}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-2">
                                                    <div className="flex items-center gap-1 text-muted-foreground">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                        {format(new Date(subtask.completedDate), "MMM d, yyyy")}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-2 text-center">
                                                    <Badge
                                                        variant={subtask.isLate ? "destructive" : "secondary"}
                                                        className={cn(
                                                            "text-xs",
                                                            !subtask.isLate && "bg-success/10 text-success border-0"
                                                        )}
                                                    >
                                                        {subtask.isLate ? "Late" : "On-time"}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                                    <p className="text-sm text-muted-foreground">
                                        Page {currentPage} of {totalPages}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                        >
                                            Next
                                            <ChevronRight className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-12">
                            <CheckCircle2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                            <h3 className="text-lg font-medium">No completed subtasks yet</h3>
                            <p className="text-sm text-muted-foreground mt-1">
                                Complete subtasks to see them here
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
