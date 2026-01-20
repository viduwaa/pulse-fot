"use client"

import { useState, useMemo } from "react"
import { ClipboardList, Users, AlertTriangle, CheckCircle2, ArrowUpRight, Building2, Plus, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"
import { TaskCard, TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"
import { RefreshButton } from "@/components/ui/refresh-button"
import type { Department } from "@/lib/types"
import { useAuth } from "@/lib/auth/auth-context"
import { format, isAfter, isBefore, addDays } from "date-fns"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts"
import { useTasks, useUsers, useDepartments } from "@/lib/hooks/api"
import { useQueryClient } from "@tanstack/react-query"

interface AdminDashboardProps {
  onTaskSelect: (taskId: string) => void
  onNavigate: (view: string) => void
}

export function AdminDashboard({ onTaskSelect, onNavigate }: AdminDashboardProps) {
  const { profile } = useAuth()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [departmentFilter, setDepartmentFilter] = useState("all")

  // TanStack Query hooks
  // Main tasks query: only current department's tasks (for high priority list, metrics)
  const { data: tasks = [], isLoading: isLoadingTasks, error: tasksError, refetch: refetchTasks, isFetching: isFetchingTasks } = useTasks()
  // All departments tasks: for cross-department chart visualization
  const { data: allDeptTasks = [] } = useTasks({ allDepartments: true })
  const { data: usersResponse, isLoading: isLoadingUsers } = useUsers({ status: 'active', limit: 1 })
  const { data: departmentsDataState = [] } = useDepartments()

  const isLoading = isLoadingTasks || isLoadingUsers
  const error = tasksError ? (tasksError instanceof Error ? tasksError.message : 'An error occurred') : null
  const queryClient = useQueryClient()

  // Transform backend tasks to TaskCardData
  const taskCardData: TaskCardData[] = useMemo(() => {
    return tasks.map(t => ({
      id: t.id,
      title: t.title,
      description: t.description,
      department: t.department?.code as Department,
      category: t.category?.name,
      priority: t.priority,
      dueDate: format(new Date(t.due_date), "MMM d, yyyy"),
      deadlineDate: new Date(t.due_date),
      assignee: t.assignees?.[0]?.user ? {
        name: `${t.assignees[0].user.first_name} ${t.assignees[0].user.last_name}`,
        avatar: t.assignees[0].user.first_name[0] + (t.assignees[0].user.last_name[0] || '')
      } : undefined,
      isDelayed: t.status === 'delayed' || (t.status !== 'completed' && isAfter(new Date(), new Date(t.due_date))),
      status: t.status,
    }))
  }, [tasks])

  const metrics = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'completed').length
    const delayed = tasks.filter(t => t.status === 'delayed' || (t.status !== 'completed' && isAfter(new Date(), new Date(t.due_date)))).length

    return {
      totalTasks: total,
      activeFaculty: usersResponse?.total || 0,
      delayedRate: total > 0 ? Math.round((delayed / total) * 100) : 0,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      delayedCount: delayed
    }
  }, [tasks, usersResponse])

  const highPriorityTasks = useMemo(() => {
    const filtered = taskCardData.filter(t => t.priority === 'high' || t.priority === 'critical')
    if (departmentFilter === 'all') return filtered
    return filtered.filter(t => t.department === departmentFilter)
  }, [taskCardData, departmentFilter])

  const facultySummaryData = useMemo(() => {
    const now = new Date()
    const nearDeadlineDate = addDays(now, 3)

    const ongoing = tasks.filter(t => t.status === 'in-progress' || t.status === 'pending').length
    const delayed = tasks.filter(t => t.status === 'delayed' || (t.status !== 'completed' && isAfter(now, new Date(t.due_date)))).length
    const nearDeadline = tasks.filter(t =>
      t.status !== 'completed' &&
      isBefore(now, new Date(t.due_date)) &&
      isAfter(nearDeadlineDate, new Date(t.due_date))
    ).length
    const completed = tasks.filter(t => t.status === 'completed').length

    return [
      { name: "Ongoing", value: ongoing, color: "#10b981", key: "ongoing" },
      { name: "Delayed", value: delayed, color: "#ef4444", key: "delayed" },
      { name: "Near Deadline", value: nearDeadline, color: "#f97316", key: "nearDeadline" },
      { name: "Completed", value: completed, color: "#6b7280", key: "completed" },
    ]
  }, [tasks])

  const departmentTasksData = useMemo(() => {
    const depts = ["ITT", "BPT", "MTT", "EET", "FDT"]
    return depts.map(code => {
      const deptTasks = allDeptTasks.filter(t => t.department?.code === code)
      const now = new Date()
      const nearDeadlineDate = addDays(now, 3)

      return {
        department: code,
        ongoing: deptTasks.filter(t => t.status === 'in-progress' || t.status === 'pending').length,
        delayed: deptTasks.filter(t => t.status === 'delayed' || (t.status !== 'completed' && isAfter(now, new Date(t.due_date)))).length,
        nearDeadline: deptTasks.filter(t =>
          t.status !== 'completed' &&
          isBefore(now, new Date(t.due_date)) &&
          isAfter(nearDeadlineDate, new Date(t.due_date))
        ).length,
        completed: deptTasks.filter(t => t.status === 'completed').length,
      }
    })
  }, [allDeptTasks])

  const handleKPIClick = (view: string) => {
    onNavigate(view)
  }

  const handleRequestDelay = (task: TaskCardData) => {
    console.log("Request delay for task:", task.id)
  }

  if (isLoading) {
    return (
      <div className="p-8 space-y-8">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-5 w-48" />
          </div>
          <Skeleton className="h-10 w-28" />
        </div>

        {/* KPI Cards Skeleton */}
        <div className="grid grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="w-14 h-14 rounded-2xl" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content Grid Skeleton */}
        <div className="grid grid-cols-9 gap-6">
          {/* High Priority Tasks Skeleton */}
          <Card className="col-span-5 border-0 bg-card shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-4 w-48" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-32" />
                <Skeleton className="h-9 w-24" />
              </div>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-6 w-full mb-4" />
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-4 p-3 border rounded-lg">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-5 w-48" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Chart Skeleton */}
          <Card className="col-span-4 border-0 bg-card shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-44" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[280px] flex items-center justify-center">
                <Skeleton className="w-48 h-48 rounded-full" />
              </div>
              <div className="mt-4 space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-3 h-3 rounded-full" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-4 w-8" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-destructive" />
            <div>
              <h3 className="text-lg font-bold text-destructive">Dashboard Error</h3>
              <p className="text-muted-foreground">{error}</p>
            </div>
            <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ['tasks'] })}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">
            {profile?.role === 'super_admin' ? 'University Board' : 'Department Dashboard'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {profile?.role === 'super_admin'
              ? 'Real-time overview of all departments'
              : `Overview for ${profile?.departmentCode} Department`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button className="gap-2" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6 stagger-grid">
        <Card
          className="cursor-pointer card-hover bg-linear-to-br from-blue-500/10 to-transparent border-blue-500/20"
          onClick={() => handleKPIClick("tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                <h3 className="text-3xl font-bold text-foreground mt-2">{metrics.totalTasks}</h3>
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">Across all categories</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                <ClipboardList className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer card-hover bg-linear-to-br from-emerald-500/10 to-transparent border-emerald-500/20"
          onClick={() => handleKPIClick("users")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Faculty Members </p>
                <h3 className="text-3xl font-bold text-foreground mt-2">{metrics.activeFaculty}</h3>
                <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">
                  {profile?.role === 'super_admin' ? 'Across 5 departments' : `In ${profile?.departmentCode}`}
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                <Users className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer card-hover bg-linear-to-br from-red-500/10 to-transparent border-red-500/20"
          onClick={() => handleKPIClick("tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Delayed Rate</p>
                <h3 className="text-3xl font-bold text-foreground mt-2">{metrics.delayedRate}%</h3>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">{metrics.delayedCount} tasks delayed</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer card-hover bg-linear-to-br from-green-500/10 to-transparent border-green-500/20"
          onClick={() => handleKPIClick("reports")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <h3 className="text-3xl font-bold text-foreground mt-2">{metrics.completionRate}%</h3>
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">Successfully finished</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-9 gap-6">
        {/* High Priority Tasks - Takes 5 columns */}
        <Card className="col-span-5 border-0 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <CardTitle className="text-lg font-display">High Priority Tasks</CardTitle>
                <CardDescription>Tasks requiring immediate attention</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-[140px] h-9 bg-transparent">
                  <Building2 className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Depts</SelectItem>
                  <SelectItem value="ITT">ITT</SelectItem>
                  <SelectItem value="BPT">BPT</SelectItem>
                  <SelectItem value="MTT">MTT</SelectItem>
                  <SelectItem value="EET">EET</SelectItem>
                  <SelectItem value="FDT">FDT</SelectItem>
                </SelectContent>
              </Select>
              <RefreshButton
                onRefresh={() => { refetchTasks() }}
                isRefreshing={isFetchingTasks}
                tooltip="Refresh tasks"
              />
              <Button variant="outline" size="sm" className="gap-2 bg-transparent" onClick={() => onNavigate("tasks")}>
                View All
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <TaskStatusLegend className="mb-4 pb-4 border-b" />

            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {highPriorityTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
                  <p>No high priority tasks found</p>
                </div>
              ) : (
                highPriorityTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskSelect}
                    onRequestDelay={handleRequestDelay}
                    variant="row"
                    showDepartment={true}
                    showAssignee={true}
                    showCategory={true}
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Faculty Summary Pie Chart - Takes 4 columns */}
        <Card className="col-span-4 border-0 bg-card shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg font-display">Faculty Summary</CardTitle>
                <CardDescription>Overall task distribution</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={facultySummaryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                    labelLine={false}
                  >
                    {facultySummaryData.map((entry, index) => (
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
            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {facultySummaryData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                  <span className="text-xs font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department-wise Tasks Bar Chart */}
      <Card className="border-0 bg-card shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <CardTitle className="text-lg font-display">Department-wise Tasks Status</CardTitle>
              <CardDescription>Task breakdown across university departments</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentTasksData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="department"
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  axisLine={{ stroke: "hsl(var(--border))" }}
                />
                <YAxis
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  axisLine={{ stroke: "hsl(var(--border))" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend
                  wrapperStyle={{ paddingTop: "20px" }}
                  formatter={(value) => <span className="text-xs text-muted-foreground capitalize">{value}</span>}
                />
                <Bar dataKey="ongoing" name="Ongoing" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="delayed" name="Delayed" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="nearDeadline" name="Near Deadline" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#6b7280" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Create Task Modal */}
      <CreateTaskModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />
    </div>
  )
}

