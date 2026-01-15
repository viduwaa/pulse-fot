"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Calendar, Loader2, AlertTriangle } from "lucide-react"
import { useAuth } from "@/lib/auth/auth-context"
import { format, isAfter } from "date-fns"

interface ProjectLeaderDashboardProps {
  onNavigate?: (view: string) => void
}

export function ProjectLeaderDashboard({ onNavigate }: ProjectLeaderDashboardProps) {
  const { profile } = useAuth()
  const [tasks, setTasks] = useState<any[]>([])
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [tasksRes, usersRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/users')
      ])

      if (!tasksRes.ok || !usersRes.ok) {
        throw new Error('Failed to fetch project data')
      }

      const [tasksData, usersData] = await Promise.all([
        tasksRes.json(),
        usersRes.json()
      ])

      setTasks(tasksData)
      setTeamMembers(usersData.filter((u: any) => u.department_id === profile?.departmentId))
    } catch (err) {
      console.error('Error fetching project data:', err)
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }, [profile?.departmentId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'completed').length
    const inProgress = tasks.filter(t => t.status === 'in-progress' || t.status === 'pending').length

    return {
      activeTasks: inProgress,
      totalTasks: total,
      completedTasks: completed,
      teamSize: teamMembers.length,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    }
  }, [tasks, teamMembers])

  const taskDistribution = useMemo(() => {
    const ongoing = tasks.filter(t => t.status === 'in-progress' || t.status === 'pending').length
    const delayed = tasks.filter(t => t.status === 'delayed' || (t.status !== 'completed' && isAfter(new Date(), new Date(t.due_date)))).length
    const completed = tasks.filter(t => t.status === 'completed').length

    return [
      { name: "Completed", value: completed, fill: "#6b7280" },
      { name: "Ongoing", value: ongoing, fill: "#10b981" },
      { name: "Delayed", value: delayed, fill: "#ef4444" },
    ]
  }, [tasks])

  const handleNavigate = (view: string) => {
    onNavigate?.(view)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading project overview...</p>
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
              <h3 className="text-lg font-bold text-destructive">Project Load Error</h3>
              <p className="text-muted-foreground">{error}</p>
            </div>
            <Button variant="outline" onClick={fetchData}>Try Again</Button>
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
          <h1 className="text-3xl font-bold tracking-tight font-display">Project Overview</h1>
          <p className="text-muted-foreground mt-2">Manage tasks for the {profile?.departmentCode} department</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-4 gap-4">
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.activeTasks}</div>
                <p className="text-xs text-muted-foreground mt-2">Currently in progress</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("users")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Team Size</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.teamSize}</div>
                <p className="text-xs text-muted-foreground mt-2">Department members</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalTasks}</div>
                <p className="text-xs text-muted-foreground mt-2">{stats.completedTasks} completed</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("reports")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.completionRate}%</div>
                <p className="text-xs text-muted-foreground mt-2">Overall efficiency</p>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* Tasks List (Simplified) */}
        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Tasks</CardTitle>
                <CardDescription>Latest activities in your department</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => handleNavigate("tasks")}>View All</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div className="flex flex-col">
                      <span className="font-medium">{task.title}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3" />
                        Due: {format(new Date(task.due_date), "MMM d, yyyy")}
                      </span>
                    </div>
                    <Badge variant={task.status === 'completed' ? 'default' : 'secondary'}>
                      {task.status}
                    </Badge>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No tasks assigned yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Team Members */}
          <Card>
            <CardHeader>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>Department faculty and staff</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {teamMembers.slice(0, 6).map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div>
                      <p className="font-medium text-sm">{member.first_name} {member.last_name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{member.role.replace('_', ' ')}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      Active
                    </Badge>
                  </div>
                ))}
                {teamMembers.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No team members found.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Task Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Task Distribution</CardTitle>
              <CardDescription>Visual breakdown of current status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {taskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2 mt-4">
                {taskDistribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                      <span>{item.name}</span>
                    </div>
                    <span className="font-semibold">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

