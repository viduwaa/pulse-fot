"use client"

import { useMemo, useState } from "react"
import {
  Briefcase,
  Users,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  Plus,
  Timer,
  GraduationCap
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth/auth-context"
import { format, isAfter } from "date-fns"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts"
import { useTasks, useUsers } from "@/lib/hooks/api"
import { TaskCard, TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"
import { RefreshButton } from "@/components/ui/refresh-button"
import { useQueryClient } from "@tanstack/react-query"
import type { Department } from "@/lib/types"

interface ProjectLeaderDashboardProps {
  onTaskSelect: (taskId: string) => void
  onNavigate: (view: string) => void
}

export function ProjectLeaderDashboard({ onTaskSelect, onNavigate }: ProjectLeaderDashboardProps) {
  const { profile } = useAuth()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const queryClient = useQueryClient()

  // TanStack Query Hooks
  const {
    data: tasks = [],
    isLoading: isLoadingTasks,
    isFetching: isFetchingTasks,
    refetch: refetchTasks,
    error: tasksError
  } = useTasks()

  // Fetch users for team members display
  const { data: usersResponse, isLoading: isLoadingUsers } = useUsers({
    limit: 10,
  })

  const isLoading = isLoadingTasks || isLoadingUsers

  // Transform tasks for TaskCard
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
    const ongoing = tasks.filter(t => t.status === 'in-progress' || t.status === 'pending').length

    return {
      totalTasks: total,
      ongoingTasks: ongoing,
      delayedTasks: delayed,
      completedTasks: completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    }
  }, [tasks])

  const taskDistributionData = useMemo(() => {
    return [
      { name: "Ongoing", value: metrics.ongoingTasks, color: "#10b981" },
      { name: "Delayed", value: metrics.delayedTasks, color: "#ef4444" },
      { name: "Completed", value: metrics.completedTasks, color: "#6b7280" },
    ].filter(d => d.value > 0)
  }, [metrics])

  const handleRefresh = () => {
    refetchTasks()
  }

  if (isLoading) {
    return (
      <div className="p-8 space-y-8 h-full overflow-auto">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-5 w-48" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-9 gap-6">
          <Skeleton className="col-span-5 h-[400px] rounded-xl" />
          <Skeleton className="col-span-4 h-[400px] rounded-xl" />
        </div>
      </div>
    )
  }

  if (tasksError) {
    return (
      <div className="p-8 h-full flex items-center justify-center">
        <Card className="max-w-md w-full border-destructive/20 bg-destructive/5">
          <CardContent className="pt-6 text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-destructive mx-auto" />
            <h2 className="text-xl font-bold text-destructive">Dashboard Error</h2>
            <p className="text-muted-foreground">{tasksError instanceof Error ? tasksError.message : 'Failed to load dashboard data'}</p>
            <Button onClick={handleRefresh} variant="outline" className="w-full">Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8 h-full overflow-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">Project Overview</h1>
          <p className="text-muted-foreground mt-1">Managing {profile?.departmentCode} department projects and tasks</p>
        </div>
        <div className="flex items-center gap-3">
          <RefreshButton
            onRefresh={handleRefresh}
            isRefreshing={isFetchingTasks}
            tooltip="Refresh dashboard"
          />
          <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6 stagger-grid">
        <Card className="cursor-pointer card-hover bg-linear-to-br from-blue-500/10 to-transparent border-blue-500/20" onClick={() => onNavigate("tasks")}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ongoing Tasks</p>
                <h3 className="text-3xl font-bold mt-2">{metrics.ongoingTasks}</h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Requiring action</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Timer className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer card-hover bg-linear-to-br from-red-500/10 to-transparent border-red-500/20" onClick={() => onNavigate("tasks")}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Delayed Tasks</p>
                <h3 className="text-3xl font-bold mt-2">{metrics.delayedTasks}</h3>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">Past deadline</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer card-hover bg-linear-to-br from-emerald-500/10 to-transparent border-emerald-500/20" onClick={() => onNavigate("reports")}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <h3 className="text-3xl font-bold mt-2">{metrics.completionRate}%</h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Project efficiency</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-9 gap-6">
        {/* Recent Tasks */}
        <Card className="col-span-5 border-0 shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Briefcase className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg font-display">Recent Project Tasks</CardTitle>
                <CardDescription>Latest activities across your projects</CardDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-1" onClick={() => onNavigate("tasks")}>
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            <TaskStatusLegend className="mb-4 pb-4 border-b" />
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
              {taskCardData.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No tasks found in your projects</p>
                  <Button variant="link" onClick={() => setIsCreateModalOpen(true)}>Create your first task</Button>
                </div>
              ) : (
                taskCardData.slice(0, 10).map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskSelect}
                    variant="row"
                    showAssignee={true}
                    showCategory={true}
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Task Distribution & Team Activity */}
        <div className="col-span-4 space-y-6">
          <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <CardTitle className="text-lg font-display">Task Distribution</CardTitle>
                  <CardDescription>Status breakdown</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      labelLine={false}
                    >
                      {taskDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        borderColor: 'hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4">
                {taskDistributionData.map((item) => (
                  <div key={item.name} className="flex flex-col items-center p-2 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{item.name}</span>
                    </div>
                    <span className="text-lg font-bold">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <CardTitle className="text-lg font-display">Team Overview</CardTitle>
                  <CardDescription>Active collaborators</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {isLoadingUsers ? (
                  Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
                ) : (
                  usersResponse?.users?.slice(0, 4).map((user: any) => (
                    <div key={user.id} className="flex items-center justify-between p-3 rounded-lg border bg-background/50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {user.first_name[0]}{user.last_name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{user.first_name} {user.last_name}</p>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-tight">{user.role.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5">Active</Badge>
                    </div>
                  ))
                )}
                <Button
                  variant="ghost"
                  className="w-full text-xs text-muted-foreground hover:bg-primary/5 hover:text-primary"
                  onClick={() => onNavigate("users")}
                >
                  Manage Team Members
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <CreateTaskModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />
    </div>
  )
}
