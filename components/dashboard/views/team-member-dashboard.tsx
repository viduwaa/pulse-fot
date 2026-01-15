"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { AlertCircle, Zap, Loader2, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TaskCard, TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"
import { useAuth } from "@/lib/auth/auth-context"
import { format, isAfter, isBefore } from "date-fns"
import type { Department } from "@/lib/types"

interface TeamMemberDashboardProps {
  onTaskSelect?: (taskId: string) => void
  onNavigate?: (view: string) => void
}

export function TeamMemberDashboard({ onTaskSelect, onNavigate }: TeamMemberDashboardProps) {
  const { profile } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/tasks')
      if (!response.ok) throw new Error('Failed to fetch tasks')
      const data = await response.json()
      setTasks(data)
    } catch (err) {
      console.error('Error fetching tasks:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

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
    const total = taskCardData.length
    const active = taskCardData.filter(t => t.status !== 'completed').length
    const completed = taskCardData.filter(t => t.status === 'completed').length
    const inProgress = taskCardData.filter(t => t.status === 'in-progress').length
    const overdue = taskCardData.filter(t =>
      t.status !== 'completed' && isAfter(new Date(), new Date(t.deadlineDate))
    ).length

    return {
      activeTasks: active,
      completedTasks: completed,
      inProgressTasks: inProgress,
      overdueTasksCount: overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      totalTasks: total
    }
  }, [taskCardData])

  const projects = useMemo(() => {
    // Group by category if projects table isn't fully ready
    const categories = Array.from(new Set(tasks.map(t => t.category?.name).filter(Boolean)))
    return categories.map(cat => ({
      name: cat,
      role: "Member",
      members: profile?.departmentCode || "N/A"
    }))
  }, [tasks, profile?.departmentCode])

  const handleNavigate = (view: string) => {
    onNavigate?.(view)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading your dashboard...</p>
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
            <Button variant="outline" onClick={fetchTasks}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 bg-background p-8 overflow-auto">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">My Dashboard</h1>
          <p className="text-muted-foreground mt-2">Track your tasks and project involvement</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4">
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.activeTasks}</div>
                <p className="text-xs text-muted-foreground mt-2">{metrics.completedTasks} completed</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.inProgressTasks}</div>
                <p className="text-xs text-muted-foreground mt-2">Currently working</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("reports")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Category Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{projects.length}</div>
                <p className="text-xs text-muted-foreground mt-2">Work areas involved</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{metrics.completionRate}%</div>
                <p className="text-xs text-muted-foreground mt-2">Tasks completed</p>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* Alerts */}
        {metrics.overdueTasksCount > 0 && (
          <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3 flex-wrap">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-red-900 dark:text-red-100">
                {metrics.overdueTasksCount} {metrics.overdueTasksCount === 1 ? "task is" : "tasks are"} overdue
              </p>
              <p className="text-sm text-red-800 dark:text-red-200 mt-1">Please review and update your task status</p>
            </div>
          </div>
        )}

        {/* Status Legend */}
        <TaskStatusLegend />

        <div className="grid grid-cols-3 gap-6">
          {/* My Tasks - Using TaskCard component */}
          <div className="col-span-2 space-y-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight mb-4 font-display">My Priority Tasks</h2>
              <div className="space-y-3">
                {taskCardData.length > 0 ? (
                  taskCardData.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onClick={onTaskSelect}
                      variant="card"
                      showProject={false}
                      showDepartment={true}
                      showAssignee={false}
                      showActions={false}
                    />
                  ))
                ) : (
                  <Card className="p-8 text-center text-muted-foreground">
                    <p>No tasks assigned to you yet.</p>
                  </Card>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start text-xs bg-transparent" size="sm" onClick={() => handleNavigate("tasks")}>
                  <Zap className="w-4 h-4 mr-2" />
                  Update Task Status
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs bg-transparent" size="sm">
                  Request Support
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs bg-transparent" size="sm">
                  View Team Info
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Overall Tasks</span>
                  <span className="font-bold">{metrics.totalTasks}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Completion</span>
                  <span className="font-bold">{metrics.completionRate}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                  <div
                    className="bg-primary h-1.5 rounded-full"
                    style={{ width: `${metrics.completionRate}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

