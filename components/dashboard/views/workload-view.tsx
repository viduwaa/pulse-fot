"use client"

import { useState } from "react"
import {
  Users,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts"
import { cn } from "@/lib/utils"

interface TeamMember {
  id: string
  name: string
  department: string
  avatar?: string
  tasksAssigned: number
  tasksCompleted: number
  tasksInProgress: number
  tasksOverdue: number
  workloadScore: number
  hoursLogged: number
  trend: "up" | "down" | "stable"
}

const mockTeamMembers: TeamMember[] = [
  {
    id: "1",
    name: "Dr. Silva",
    department: "Technology",
    tasksAssigned: 12,
    tasksCompleted: 8,
    tasksInProgress: 3,
    tasksOverdue: 1,
    workloadScore: 85,
    hoursLogged: 42,
    trend: "up",
  },
  {
    id: "2",
    name: "Dr. Perera",
    department: "Technology",
    tasksAssigned: 8,
    tasksCompleted: 5,
    tasksInProgress: 2,
    tasksOverdue: 1,
    workloadScore: 65,
    hoursLogged: 35,
    trend: "stable",
  },
  {
    id: "3",
    name: "Dr. Fernando",
    department: "Science",
    tasksAssigned: 15,
    tasksCompleted: 6,
    tasksInProgress: 5,
    tasksOverdue: 4,
    workloadScore: 95,
    hoursLogged: 48,
    trend: "up",
  },
  {
    id: "4",
    name: "Dr. Kumari",
    department: "Technology",
    tasksAssigned: 6,
    tasksCompleted: 4,
    tasksInProgress: 2,
    tasksOverdue: 0,
    workloadScore: 45,
    hoursLogged: 28,
    trend: "down",
  },
  {
    id: "5",
    name: "Dr. Rajapaksa",
    department: "Arts",
    tasksAssigned: 10,
    tasksCompleted: 7,
    tasksInProgress: 2,
    tasksOverdue: 1,
    workloadScore: 72,
    hoursLogged: 38,
    trend: "stable",
  },
  {
    id: "6",
    name: "Dr. Wickramasinghe",
    department: "Science",
    tasksAssigned: 9,
    tasksCompleted: 3,
    tasksInProgress: 4,
    tasksOverdue: 2,
    workloadScore: 78,
    hoursLogged: 40,
    trend: "up",
  },
]

const departmentData = [
  { name: "Technology", tasks: 26, completed: 17, workload: 75 },
  { name: "Science", tasks: 24, completed: 9, workload: 88 },
  { name: "Arts", tasks: 10, completed: 7, workload: 72 },
  { name: "Management", tasks: 8, completed: 5, workload: 60 },
]

const weeklyTrendData = [
  { day: "Mon", tasks: 12, completed: 8 },
  { day: "Tue", tasks: 15, completed: 11 },
  { day: "Wed", tasks: 10, completed: 9 },
  { day: "Thu", tasks: 18, completed: 12 },
  { day: "Fri", tasks: 14, completed: 10 },
]

function getWorkloadColor(score: number): string {
  if (score >= 90) return "text-red-500"
  if (score >= 70) return "text-amber-500"
  return "text-emerald-500"
}

function getWorkloadBgColor(score: number): string {
  if (score >= 90) return "bg-red-500"
  if (score >= 70) return "bg-amber-500"
  return "bg-emerald-500"
}

function getWorkloadLabel(score: number): string {
  if (score >= 90) return "Overloaded"
  if (score >= 70) return "High"
  if (score >= 40) return "Balanced"
  return "Light"
}

interface WorkloadViewProps {
  onTaskSelect: (taskId: string) => void
}

export function WorkloadView({ onTaskSelect }: WorkloadViewProps) {
  const [filterDepartment, setFilterDepartment] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("workload")

  const filteredMembers = mockTeamMembers
    .filter((member) => filterDepartment === "all" || member.department === filterDepartment)
    .sort((a, b) => {
      if (sortBy === "workload") return b.workloadScore - a.workloadScore
      if (sortBy === "tasks") return b.tasksAssigned - a.tasksAssigned
      if (sortBy === "completed") return b.tasksCompleted - a.tasksCompleted
      return 0
    })

  const totalTasks = mockTeamMembers.reduce((sum, m) => sum + m.tasksAssigned, 0)
  const totalCompleted = mockTeamMembers.reduce((sum, m) => sum + m.tasksCompleted, 0)
  const totalOverdue = mockTeamMembers.reduce((sum, m) => sum + m.tasksOverdue, 0)
  const averageWorkload = Math.round(
    mockTeamMembers.reduce((sum, m) => sum + m.workloadScore, 0) / mockTeamMembers.length,
  )

  return (
    <div className="h-full flex flex-col overflow-auto">
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-border bg-background">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Workload Dashboard</h1>
            <p className="text-muted-foreground text-sm">Monitor team capacity and task distribution</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <BarChart3 className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Tasks</p>
                  <p className="text-2xl font-bold">{totalTasks}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-500 font-medium">12%</span>
                <span className="text-muted-foreground">vs last week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">{totalCompleted}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                <span className="text-muted-foreground">Completion rate:</span>
                <span className="font-medium">{Math.round((totalCompleted / totalTasks) * 100)}%</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Overdue</p>
                  <p className="text-2xl font-bold text-red-500">{totalOverdue}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                <ArrowDownRight className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-500 font-medium">8%</span>
                <span className="text-muted-foreground">vs last week</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Workload</p>
                  <p className={cn("text-2xl font-bold", getWorkloadColor(averageWorkload))}>{averageWorkload}%</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                  <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
              <div className="mt-2">
                <Progress value={averageWorkload} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Department Workload</CardTitle>
              <CardDescription>Task distribution across departments</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={departmentData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="tasks" fill="#3b82f6" name="Total Tasks" radius={[0, 4, 4, 0]}>
                    {departmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.workload >= 80 ? "#ef4444" : "#3b82f6"} />
                    ))}
                  </Bar>
                  <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Weekly Progress</CardTitle>
              <CardDescription>Tasks assigned vs completed this week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={weeklyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="tasks" fill="#3b82f6" name="Assigned" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Team Members Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Team Workload</CardTitle>
                <CardDescription>Individual workload and task distribution</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="Technology">Technology</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="Arts">Arts</SelectItem>
                    <SelectItem value="Management">Management</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="workload">Workload</SelectItem>
                    <SelectItem value="tasks">Total Tasks</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <Avatar className="w-10 h-10">
                    <AvatarFallback>
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{member.name}</p>
                      <Badge variant="secondary" className="text-xs">
                        {member.department}
                      </Badge>
                      {member.trend === "up" && <TrendingUp className="w-4 h-4 text-amber-500" />}
                      {member.trend === "down" && <TrendingDown className="w-4 h-4 text-emerald-500" />}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span>{member.tasksAssigned} tasks</span>
                      <span>{member.hoursLogged}h logged</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-lg font-semibold text-emerald-500">{member.tasksCompleted}</p>
                      <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-semibold text-blue-500">{member.tasksInProgress}</p>
                      <p className="text-xs text-muted-foreground">In Progress</p>
                    </div>
                    <div className="text-center">
                      <p
                        className={cn(
                          "text-lg font-semibold",
                          member.tasksOverdue > 0 ? "text-red-500" : "text-muted-foreground",
                        )}
                      >
                        {member.tasksOverdue}
                      </p>
                      <p className="text-xs text-muted-foreground">Overdue</p>
                    </div>

                    <div className="w-32">
                      <div className="flex items-center justify-between mb-1">
                        <span className={cn("text-sm font-medium", getWorkloadColor(member.workloadScore))}>
                          {member.workloadScore}%
                        </span>
                        <Badge
                          variant="secondary"
                          className={cn(
                            "text-xs",
                            member.workloadScore >= 90 && "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
                            member.workloadScore >= 70 &&
                              member.workloadScore < 90 &&
                              "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
                            member.workloadScore < 70 &&
                              "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
                          )}
                        >
                          {getWorkloadLabel(member.workloadScore)}
                        </Badge>
                      </div>
                      <Progress
                        value={member.workloadScore}
                        className={cn("h-2", `[&>div]:${getWorkloadBgColor(member.workloadScore)}`)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
