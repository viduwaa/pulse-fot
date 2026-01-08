"use client"

import { AlertCircle, Zap } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TaskCard, TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"

interface TeamTask {
  id: string
  title: string
  project: string
  status: "pending" | "in-progress" | "completed"
  priority: "low" | "medium" | "high"
  dueDate: string
  description: string
  isDelayed?: boolean
}

interface TeamMemberDashboardProps {
  onTaskSelect?: (taskId: string) => void
  onNavigate?: (view: string) => void
}

const myTasks: TaskCardData[] = [
  {
    id: "t1",
    title: "Implement user authentication",
    project: "Web Redesign",
    status: "in-progress",
    priority: "high",
    dueDate: "Jan 30, 2025",
    deadlineDate: new Date("2025-01-30"),
    description: "Set up OAuth and JWT token management",
    isDelayed: false,
  },
  {
    id: "t2",
    title: "Design database schema",
    project: "Mobile App",
    status: "in-progress",
    priority: "high",
    dueDate: "Feb 5, 2025",
    deadlineDate: new Date("2025-02-05"),
    description: "Create normalized schema for user management",
    isDelayed: false,
  },
  {
    id: "t3",
    title: "API endpoint testing",
    project: "API Integration",
    status: "pending",
    priority: "medium",
    dueDate: "Feb 10, 2025",
    deadlineDate: new Date("2025-02-10"),
    description: "Write unit and integration tests",
    isDelayed: false,
  },
  {
    id: "t4",
    title: "Documentation update",
    project: "Web Redesign",
    status: "completed",
    priority: "low",
    dueDate: "Jan 15, 2025",
    deadlineDate: new Date("2025-01-15"),
    description: "Update API documentation",
    isDelayed: false,
  },
  {
    id: "t5",
    title: "Performance optimization",
    project: "Mobile App",
    status: "in-progress",
    priority: "medium",
    dueDate: "Dec 20, 2025",
    deadlineDate: new Date("2025-12-20"),
    description: "Optimize database queries",
    isDelayed: true,
    delayCount: 1,
  },
]

const projects = [
  { name: "Web Redesign", role: "Developer", members: 5 },
  { name: "Mobile App", role: "Backend Lead", members: 8 },
  { name: "API Integration", role: "Integration Specialist", members: 3 },
]

export function TeamMemberDashboard({ onTaskSelect, onNavigate }: TeamMemberDashboardProps) {
  const handleNavigate = (view: string) => {
    onNavigate?.(view)
  }

  const activeTasks = myTasks.filter((t) => t.status !== "completed")
  const completedTasks = myTasks.filter((t) => t.status === "completed")
  const overdueTasks = activeTasks.filter(
    (t) =>
      (t.deadlineDate instanceof Date ? t.deadlineDate : new Date(t.deadlineDate)) < new Date() &&
      t.status !== "completed",
  )

  return (
    <div className="flex-1 bg-background p-8 overflow-auto">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">My Dashboard</h1>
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
                <div className="text-3xl font-bold">{activeTasks.length}</div>
                <p className="text-xs text-muted-foreground mt-2">{completedTasks.length} completed</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{myTasks.filter((t) => t.status === "in-progress").length}</div>
                <p className="text-xs text-muted-foreground mt-2">Currently working</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("projects")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{projects.length}</div>
                <p className="text-xs text-muted-foreground mt-2">Involved in</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{Math.round((completedTasks.length / myTasks.length) * 100)}%</div>
                <p className="text-xs text-muted-foreground mt-2">Tasks completed</p>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* Alerts */}
        {overdueTasks.length > 0 && (
          <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-900 dark:text-red-100">
                {overdueTasks.length} {overdueTasks.length === 1 ? "task is" : "tasks are"} overdue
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
              <h2 className="text-xl font-semibold tracking-tight mb-4">My Tasks</h2>
              <div className="space-y-3">
                {myTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskSelect}
                    variant="card"
                    showProject={true}
                    showDepartment={false}
                    showAssignee={false}
                    showActions={false}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Projects Sidebar */}
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight mb-4">My Projects</h2>
              <div className="space-y-3">
                {projects.map((project) => (
                  <button
                    key={project.name}
                    onClick={() => handleNavigate("projects")}
                    className="text-left hover:opacity-90 transition-opacity w-full"
                  >
                    <Card className="cursor-pointer transition-all hover:border-primary/50">
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          <div>
                            <p className="font-semibold text-sm">{project.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">{project.role}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                              {project.members}
                            </div>
                            <span className="text-xs text-muted-foreground">team members</span>
                          </div>
                          <Button size="sm" variant="outline" className="w-full text-xs bg-transparent">
                            View Project
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start text-xs bg-transparent" size="sm">
                  <Zap className="w-4 h-4 mr-2" />
                  Update Task Status
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs bg-transparent" size="sm">
                  Request Support
                </Button>
                <Button variant="outline" className="w-full justify-start text-xs bg-transparent" size="sm">
                  View Team Chat
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
