"use client"

import { useState, useMemo } from "react"
import {
  AlertCircle,
  Loader2,
  CheckCircle2,
  Circle,
  Clock,
  ListTodo,
  Timer,
  ChevronRight,
  TrendingUp,
  ArrowUpRight,
  Target,
  Award,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { RefreshButton } from "@/components/ui/refresh-button"
import { TaskCard, TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"
import { useTasks } from "@/lib/hooks/api"
import { useAuth } from "@/lib/auth/auth-context"
import { format, isAfter, differenceInDays } from "date-fns"
import { cn } from "@/lib/utils"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts"

interface TeamMemberDashboardProps {
  onTaskSelect?: (taskId: string) => void
  onNavigate?: (view: string) => void
}

interface SubtaskItem {
  id: string
  title: string
  is_completed: boolean
  due_date?: string
  task_id: string
  task_title: string
}

const CHART_COLORS = {
  pending: '#3b82f6',     // blue
  inProgress: '#f59e0b',  // amber
  completed: '#10b981',   // emerald
  overdue: '#ef4444',     // red
}

export function TeamMemberDashboard({ onTaskSelect, onNavigate }: TeamMemberDashboardProps) {
  const { profile } = useAuth()
  const { data: tasks = [], isLoading, error, refetch, isFetching } = useTasks()

  // Transform tasks for TaskCard component
  const taskCardData: TaskCardData[] = useMemo(() => {
    return tasks.map((task: any) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: format(new Date(task.due_date), "MMM d, yyyy"),
      deadlineDate: new Date(task.due_date),
      progress: task.progress_percentage || 0,
      category: task.category?.name,
      categoryColor: task.category?.color,
      department: task.department?.code,
      assignees: task.assignees?.map((a: any) => ({
        id: a.user?.id || a.id,
        name: a.user?.full_name || a.full_name || 'Unknown',
        avatar: a.user?.avatar_url || a.avatar_url,
      })) || [],
      subtasksCompleted: task.subtasks?.filter((s: any) => s.is_completed).length || 0,
      subtasksTotal: task.subtasks?.length || 0,
      commentsCount: task.comments_count || 0,
    }))
  }, [tasks])

  // Flatten all subtasks from all tasks for the user
  const allSubtasks = useMemo(() => {
    const subtasks: SubtaskItem[] = []
    tasks.forEach((task: any) => {
      if (task.subtasks && task.subtasks.length > 0) {
        task.subtasks.forEach((st: any) => {
          subtasks.push({
            id: st.id,
            title: st.title,
            is_completed: st.is_completed,
            due_date: st.due_date,
            task_id: task.id,
            task_title: task.title,
          })
        })
      }
    })
    return subtasks
  }, [tasks])

  // Calculate metrics
  const metrics = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t: any) => t.status === 'completed').length
    const inProgress = tasks.filter((t: any) => t.status === 'in_progress' || t.status === 'in-progress').length
    const pending = tasks.filter((t: any) => t.status === 'pending').length
    const overdue = tasks.filter((t: any) =>
      t.status !== 'completed' && isAfter(new Date(), new Date(t.due_date))
    ).length

    const dueSoon = tasks.filter((t: any) => {
      if (t.status === 'completed' || !t.due_date) return false;
      const daysUntil = differenceInDays(new Date(t.due_date), new Date());
      return daysUntil >= 0 && daysUntil <= 2;
    }).length;

    const totalSubtasks = allSubtasks.length;
    const completedSubtasks = allSubtasks.filter(s => s.is_completed).length;

    return {
      totalTasks: total - completed,
      completedTasks: completed,
      dueSoonTasks: dueSoon,
      pendingTasks: pending,
      overdueTasks: overdue,
      totalSubtasks,
      completedSubtasks,
      pendingSubtasks: totalSubtasks - completedSubtasks,
      taskProgress: total > 0 ? Math.round((completed / total) * 100) : 0,
      subtaskProgress: totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0,
    }
  }, [tasks, allSubtasks])

  // Get pending subtasks sorted by due date
  const pendingSubtasks = useMemo(() => {
    return allSubtasks
      .filter(s => !s.is_completed)
      .sort((a, b) => {
        if (!a.due_date && !b.due_date) return 0
        if (!a.due_date) return 1
        if (!b.due_date) return -1
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
      })
  }, [allSubtasks])

  // Get overdue items
  const overdueSubtasks = useMemo(() => {
    return pendingSubtasks.filter(s => s.due_date && isAfter(new Date(), new Date(s.due_date)))
  }, [pendingSubtasks])

  // Chart data for task status distribution
  const taskDistributionData = useMemo(() => {
    return [
      { name: 'Pending', value: metrics.pendingTasks, color: CHART_COLORS.pending },
      { name: 'Due Soon', value: metrics.dueSoonTasks, color: CHART_COLORS.inProgress },
      { name: 'Completed', value: metrics.completedTasks, color: CHART_COLORS.completed },
      { name: 'Overdue', value: metrics.overdueTasks, color: CHART_COLORS.overdue },
    ].filter(item => item.value > 0)
  }, [metrics])

  // Recent tasks (not completed)
  const activeTasks = useMemo(() => {
    return taskCardData
      .filter(t => t.status !== 'completed')
      .sort((a, b) => (a.deadlineDate as Date).getTime() - (b.deadlineDate as Date).getTime())
      .slice(0, 5)
  }, [taskCardData])

  const getSubtaskStatus = (subtask: SubtaskItem) => {
    if (subtask.is_completed) return "completed"
    if (subtask.due_date && isAfter(new Date(), new Date(subtask.due_date))) return "overdue"
    if (subtask.due_date) {
      const daysUntil = differenceInDays(new Date(subtask.due_date), new Date())
      if (daysUntil <= 2) return "due-soon"
    }
    return "pending"
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="w-4 h-4 text-emerald-500" />
      case "overdue": return <AlertCircle className="w-4 h-4 text-red-500" />
      case "due-soon": return <Timer className="w-4 h-4 text-amber-500" />
      default: return <Circle className="w-4 h-4 text-blue-500" />
    }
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
          <Skeleton className="h-10 w-10 rounded-full" />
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

        {/* Content Grid Skeleton */}
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-lg" />
        </div>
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
              <h3 className="text-lg font-bold text-destructive">Dashboard Error</h3>
              <p className="text-muted-foreground">{error instanceof Error ? error.message : 'An error occurred'}</p>
            </div>
            <Button variant="outline" onClick={() => refetch()}>Try Again</Button>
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
            Welcome back, {profile?.firstName || 'Team Member'}
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's your task overview and assigned work
          </p>
        </div>
        <RefreshButton
          onRefresh={() => { refetch() }}
          isRefreshing={isFetching}
          tooltip="Refresh dashboard"
          size="lg"
        />
      </div>

      {/* KPI Cards - Matching Admin/Project Leader Style */}
      <div className="grid grid-cols-4 gap-6">
        <Card
          className="cursor-pointer card-hover bg-linear-to-br from-blue-500/10 to-transparent border-blue-500/20"
          onClick={() => onNavigate?.("tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Assigned Tasks</p>
                <h3 className="text-3xl font-bold mt-2">{metrics.totalTasks}</h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  {metrics.pendingSubtasks} pending subtasks
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <ListTodo className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer card-hover bg-linear-to-br from-amber-500/10 to-transparent border-amber-500/20"
          onClick={() => onNavigate?.("tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Due Soon</p>
                <h3 className="text-3xl font-bold mt-2">{metrics.dueSoonTasks}</h3>
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">Due within 48 hours</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer card-hover bg-linear-to-br from-red-500/10 to-transparent border-red-500/20"
          onClick={() => onNavigate?.("tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Overdue</p>
                <h3 className="text-3xl font-bold mt-2">{metrics.overdueTasks}</h3>
                <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                  {overdueSubtasks.length} subtasks overdue
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer card-hover bg-linear-to-br from-emerald-500/10 to-transparent border-emerald-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <h3 className="text-3xl font-bold mt-2">{metrics.taskProgress}%</h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                  {metrics.completedTasks} tasks completed
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Award className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Alert */}
      {overdueSubtasks.length > 0 && (
        <Card className="border-red-500/30 bg-red-500/5">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-600 dark:text-red-400">
                You have {overdueSubtasks.length} overdue {overdueSubtasks.length === 1 ? 'subtask' : 'subtasks'}
              </p>
              <p className="text-xs text-muted-foreground">Please complete them as soon as possible</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 border-red-500/30 text-red-600 hover:bg-red-500/10"
              onClick={() => onNavigate?.("tasks")}
            >
              View All
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Active Tasks - Main Column */}
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-display">My Active Tasks</CardTitle>
                    <CardDescription>Tasks assigned to you that need attention</CardDescription>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="gap-1" onClick={() => onNavigate?.("tasks")}>
                  View All <ArrowUpRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <TaskStatusLegend />
              {activeTasks.length > 0 ? (
                <div className="space-y-3 mt-4">
                  {activeTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      variant="row"
                      onClick={() => onTaskSelect?.(task.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                  <h3 className="font-semibold">All caught up!</h3>
                  <p className="text-sm text-muted-foreground">You have no active tasks</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Task Distribution Chart */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-sm font-display">Task Distribution</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {taskDistributionData.length > 0 ? (
                <>
                  <div className="h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={taskDistributionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {taskDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: number) => [`${value} tasks`, '']}
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 mt-2">
                    {taskDistributionData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-muted-foreground">{item.name}</span>
                        </div>
                        <span className="font-medium">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-[180px] flex items-center justify-center">
                  <p className="text-sm text-muted-foreground">No tasks yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Subtask Progress */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-display">Subtask Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Completed</span>
                  <span className="font-bold">{metrics.completedSubtasks} / {metrics.totalSubtasks}</span>
                </div>
                <Progress value={metrics.subtaskProgress} className="h-2" />
                <p className="text-xs text-center text-muted-foreground">
                  {metrics.subtaskProgress}% complete
                </p>
              </div>

              <div className="border-t pt-4 space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Quick Stats</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Pending</span>
                  <Badge variant="secondary">{metrics.pendingSubtasks}</Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Overdue</span>
                  <Badge variant={overdueSubtasks.length > 0 ? "destructive" : "secondary"}>
                    {overdueSubtasks.length}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-sm font-display">Upcoming Deadlines</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {pendingSubtasks.slice(0, 5).length > 0 ? (
                <div className="space-y-2">
                  {pendingSubtasks.slice(0, 5).map((subtask) => {
                    const status = getSubtaskStatus(subtask)
                    return (
                      <button
                        key={subtask.id}
                        onClick={() => onTaskSelect?.(subtask.task_id)}
                        className={cn(
                          "w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 transition-colors text-left",
                          status === "overdue" && "bg-red-500/5",
                          status === "due-soon" && "bg-amber-500/5"
                        )}
                      >
                        {getStatusIcon(status)}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{subtask.title}</p>
                          {subtask.due_date && (
                            <p className="text-[10px] text-muted-foreground">
                              {format(new Date(subtask.due_date), "MMM d")}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No upcoming deadlines
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
