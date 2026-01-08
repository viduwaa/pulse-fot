"use client"

import { Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Calendar } from "lucide-react"

interface ProjectLeaderDashboardProps {
  onNavigate?: (view: string) => void
}

const projectData = [
  { name: "Web Redesign", status: "in-progress", team: 5, progress: 75, dueDate: "2025-02-15" },
  { name: "Mobile App", status: "in-progress", team: 8, progress: 60, dueDate: "2025-03-01" },
  { name: "API Integration", status: "completed", team: 3, progress: 100, dueDate: "2025-01-20" },
]

const teamMembers = [
  { id: "1", name: "John Doe", role: "Developer", tasks: 5, status: "active" },
  { id: "2", name: "Jane Smith", role: "Designer", tasks: 3, status: "active" },
  { id: "3", name: "Bob Wilson", role: "Analyst", tasks: 4, status: "active" },
  { id: "4", name: "Alice Brown", role: "Developer", tasks: 6, status: "active" },
  { id: "5", name: "Charlie Davis", role: "QA", tasks: 2, status: "inactive" },
]

const taskDistribution = [
  { name: "Completed", value: 28, fill: "oklch(0.72 0.19 145)" },
  { name: "In Progress", value: 32, fill: "oklch(0.72 0.17 192)" },
  { name: "Pending", value: 15, fill: "oklch(0.82 0.18 85)" },
]

export function ProjectLeaderDashboard({ onNavigate }: ProjectLeaderDashboardProps) {
  const handleNavigate = (view: string) => {
    onNavigate?.(view)
  }

  return (
    <div className="flex-1 bg-background p-8 overflow-auto">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">My Projects</h1>
          <p className="text-muted-foreground mt-2">Manage your projects and team members</p>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-4 gap-4">
          <button onClick={() => handleNavigate("projects")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">2</div>
                <p className="text-xs text-muted-foreground mt-2">Out of 3 total</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("projects")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Team Size</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">5</div>
                <p className="text-xs text-muted-foreground mt-2">Active members</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("tasks")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">75</div>
                <p className="text-xs text-muted-foreground mt-2">28 completed</p>
              </CardContent>
            </Card>
          </button>
          <button onClick={() => handleNavigate("reports")} className="text-left hover:opacity-90 transition-opacity">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">37%</div>
                <p className="text-xs text-muted-foreground mt-2">Average across projects</p>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projectData.map((project) => (
            <button
              key={project.name}
              onClick={() => handleNavigate("projects")}
              className="text-left hover:opacity-90 transition-opacity"
            >
              <Card className="hover:border-primary/50 transition-all cursor-pointer">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{project.name}</CardTitle>
                    <Badge variant={project.status === "completed" ? "default" : "secondary"}>
                      {project.status === "completed" ? "Completed" : "In Progress"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-semibold">{project.progress}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Team</p>
                        <p className="font-semibold">{project.team} members</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Due</p>
                        <p className="font-semibold">{new Date(project.dueDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Team Members */}
          <Card>
            <CardHeader>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>Manage your project team</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {teamMembers.map((member) => (
                  <button
                    key={member.id}
                    onClick={() => handleNavigate("users")}
                    className="w-full text-left hover:opacity-90 transition-opacity"
                  >
                    <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                      <div>
                        <p className="font-medium text-sm">{member.name}</p>
                        <p className="text-xs text-muted-foreground">{member.role}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {member.tasks} tasks
                        </Badge>
                        <Badge variant={member.status === "active" ? "default" : "secondary"} className="text-xs">
                          {member.status}
                        </Badge>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Task Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Task Distribution</CardTitle>
              <CardDescription>Current project status</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={taskDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={() => null}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {taskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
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
