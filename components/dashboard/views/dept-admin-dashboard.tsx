"use client"

import { useState } from "react"
import { ClipboardList, Users, AlertTriangle, CheckCircle2, ArrowUpRight, Building2, Plus } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"
import { TaskCard, TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"
import { type Department, getDepartmentInfo } from "@/lib/types"
import { useRoleStore } from "@/lib/store/use-role-store"
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
} from "recharts"

const deptHighPriorityTasks: TaskCardData[] = [
    {
        id: "dp-1",
        title: "Final Year Research Evaluation",
        department: "IT" as Department,
        priority: "critical",
        dueDate: "Dec 10, 2025",
        deadlineDate: new Date("2025-12-10"),
        assignee: { name: "Dr. Perera", avatar: "DP" },
        isDelayed: false,
    },
    {
        id: "dp-2",
        title: "Semester 1 Paper Marking - CS301",
        department: "IT" as Department,
        priority: "high",
        dueDate: "Dec 12, 2025",
        deadlineDate: new Date("2025-12-12"),
        assignee: { name: "Dr. Silva", avatar: "DS" },
        isDelayed: true,
        delayCount: 2,
    },
]

const deptSummaryData = [
    { name: "Ongoing", value: 15, color: "#10b981", key: "ongoing" },
    { name: "Delayed", value: 4, color: "#ef4444", key: "delayed" },
    { name: "Near Deadline", value: 3, color: "#f97316", key: "nearDeadline" },
    { name: "Completed", value: 12, color: "#6b7280", key: "completed" },
]

export function DeptAdminDashboard() {
    const { userDepartment, setNavigate, setTaskSelect } = useRoleStore()
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

    const deptInfo = getDepartmentInfo(userDepartment)

    const handleKPIClick = (view: string) => {
        setNavigate(view)
    }

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-display">
                        {deptInfo?.fullName || userDepartment} Dashboard
                    </h1>
                    <p className="text-muted-foreground mt-1">Departmental Overview & Management</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button className="gap-2" onClick={() => setIsCreateModalOpen(true)}>
                        <Plus className="w-4 h-4" />
                        New Dept Task
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-6">
                <Card
                    className="cursor-pointer hover:shadow-md transition-all bg-linear-to-br from-blue-500/10 to-transparent border-blue-500/20"
                    onClick={() => handleKPIClick("tasks")}
                >
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Dept. Tasks</p>
                                <h3 className="text-3xl font-bold text-foreground mt-2">64</h3>
                                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">+3 this week</p>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                                <ClipboardList className="w-7 h-7 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card
                    className="cursor-pointer hover:shadow-md transition-all bg-linear-to-br from-emerald-500/10 to-transparent border-emerald-500/20"
                    onClick={() => handleKPIClick("users")}
                >
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Dept. Faculty</p>
                                <h3 className="text-3xl font-bold text-foreground mt-2">12</h3>
                                <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">Active members</p>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                                <Users className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card
                    className="cursor-pointer hover:shadow-md transition-all bg-linear-to-br from-red-500/10 to-transparent border-red-500/20"
                    onClick={() => handleKPIClick("tasks")}
                >
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Late Rate</p>
                                <h3 className="text-3xl font-bold text-foreground mt-2">6%</h3>
                                <p className="text-sm text-red-600 dark:text-red-400 mt-1">4 tasks delayed</p>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center">
                                <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card
                    className="cursor-pointer hover:shadow-md transition-all bg-linear-to-br from-green-500/10 to-transparent border-green-500/20"
                    onClick={() => handleKPIClick("reports")}
                >
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Avg. Progress</p>
                                <h3 className="text-3xl font-bold text-foreground mt-2">78%</h3>
                                <p className="text-sm text-green-600 dark:text-green-400 mt-1">+2% vs last month</p>
                            </div>
                            <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center">
                                <CheckCircle2 className="w-7 h-7 text-green-600 dark:text-green-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-9 gap-6">
                {/* Department High Priority Tasks */}
                <Card className="col-span-5 border-0 bg-card shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between pb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                                <AlertTriangle className="w-5 h-5 text-red-500" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-display">Dept. High Priority</CardTitle>
                                <CardDescription>Critical tasks in {userDepartment}</CardDescription>
                            </div>
                        </div>
                        <Button variant="outline" size="sm" className="gap-2 bg-transparent" onClick={() => setNavigate("tasks")}>
                            All Tasks
                            <ArrowUpRight className="w-4 h-4" />
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <TaskStatusLegend className="mb-4 pb-4 border-b" />
                        <div className="space-y-3 max-h-[400px] overflow-y-auto">
                            {deptHighPriorityTasks.map((task) => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    onClick={setTaskSelect}
                                    variant="row"
                                    showDepartment={false}
                                    showAssignee={true}
                                    showCategory={false}
                                />
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Dept Summary Pie Chart */}
                <Card className="col-span-4 border-0 bg-card shadow-sm">
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                <Building2 className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-display">Dept. Breakdown</CardTitle>
                                <CardDescription>Current status distribution</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[320px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={deptSummaryData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={100}
                                        paddingAngle={3}
                                        dataKey="value"
                                        label={({ name, value }) => `${name}: ${value}`}
                                        labelLine={false}
                                    >
                                        {deptSummaryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "hsl(var(--card))",
                                            border: "1px solid hsl(var(--border))",
                                            borderRadius: "8px",
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <CreateTaskModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
            />
        </div>
    )
}
