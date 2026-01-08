"use client"

import { useState } from "react"
import { ClipboardList, Users, AlertTriangle, CheckCircle2, ArrowUpRight, Building2, Plus } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"
import { TaskCard, TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"
import type { Department } from "@/lib/types"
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

interface AdminDashboardProps {
  onTaskSelect: (taskId: string) => void
  onNavigate: (view: string) => void
}

const highPriorityTasks: TaskCardData[] = [
  {
    id: "hp-1",
    title: "Final Year Research Evaluation",
    department: "IT" as Department,
    priority: "critical",
    dueDate: "Dec 10, 2025",
    deadlineDate: new Date("2025-12-10"),
    assignee: { name: "Dr. Perera", avatar: "DP" },
    isDelayed: false,
  },
  {
    id: "hp-2",
    title: "Semester 1 Paper Marking - CS301",
    department: "IT" as Department,
    priority: "high",
    dueDate: "Dec 12, 2025",
    deadlineDate: new Date("2025-12-12"),
    assignee: { name: "Dr. Silva", avatar: "DS" },
    isDelayed: true,
    delayCount: 2,
  },
  {
    id: "hp-3",
    title: "Lab Equipment Inventory Report",
    department: "EET" as Department,
    priority: "high",
    dueDate: "Dec 8, 2025",
    deadlineDate: new Date("2025-12-08"),
    assignee: { name: "Prof. Fernando", avatar: "PF" },
    isDelayed: false,
  },
  {
    id: "hp-4",
    title: "Research Grant Proposal Submission",
    department: "BPT" as Department,
    priority: "critical",
    dueDate: "Dec 9, 2025",
    deadlineDate: new Date("2025-12-09"),
    assignee: { name: "Dr. Kumari", avatar: "DK" },
    isDelayed: false,
  },
  {
    id: "hp-5",
    title: "Curriculum Review Meeting Prep",
    department: "MTT" as Department,
    priority: "high",
    dueDate: "Dec 11, 2025",
    deadlineDate: new Date("2025-12-11"),
    assignee: { name: "Prof. Bandara", avatar: "PB" },
    isDelayed: true,
    delayCount: 1,
  },
]

const facultySummaryData = [
  { name: "Ongoing", value: 45, color: "#10b981", key: "ongoing" },
  { name: "Delayed", value: 12, color: "#ef4444", key: "delayed" },
  { name: "Near Deadline", value: 8, color: "#f97316", key: "nearDeadline" },
  { name: "Completed", value: 35, color: "#6b7280", key: "completed" },
]

const departmentTasksData = [
  { department: "IT", ongoing: 35, delayed: 8, nearDeadline: 12, completed: 42 },
  { department: "BPT", ongoing: 28, delayed: 6, nearDeadline: 9, completed: 38 },
  { department: "MTT", ongoing: 22, delayed: 10, nearDeadline: 8, completed: 30 },
  { department: "EET", ongoing: 25, delayed: 5, nearDeadline: 11, completed: 28 },
  { department: "FDT", ongoing: 14, delayed: 3, nearDeadline: 5, completed: 18 },
]

export function AdminDashboard({ onTaskSelect, onNavigate }: AdminDashboardProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [departmentFilter, setDepartmentFilter] = useState("all")

  const filteredHighPriorityTasks =
    departmentFilter === "all" ? highPriorityTasks : highPriorityTasks.filter((t) => t.department === departmentFilter)

  const handleKPIClick = (view: string) => {
    onNavigate(view)
  }

  const handleRequestDelay = (task: TaskCardData) => {
    console.log("Request delay for task:", task.id)
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-[family-name:var(--font-display)]">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">University Task Management Overview</p>
        </div>
        <div className="flex items-center gap-3">
          <Button className="gap-2" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6">
        <Card
          className="cursor-pointer hover:shadow-md transition-all bg-gradient-to-br from-blue-500/10 to-transparent border-blue-500/20"
          onClick={() => handleKPIClick("tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                <h3 className="text-3xl font-bold text-foreground mt-2">247</h3>
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">+12 this week</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                <ClipboardList className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-md transition-all bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/20"
          onClick={() => handleKPIClick("users")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Faculty Members </p>
                <h3 className="text-3xl font-bold text-foreground mt-2">48</h3>
                <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-1">Across 5 departments</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                <Users className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-md transition-all bg-gradient-to-br from-red-500/10 to-transparent border-red-500/20"
          onClick={() => handleKPIClick("tasks")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Delayed Rate</p>
                <h3 className="text-3xl font-bold text-foreground mt-2">12%</h3>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">23 tasks delayed</p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-md transition-all bg-gradient-to-br from-green-500/10 to-transparent border-green-500/20"
          onClick={() => handleKPIClick("reports")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <h3 className="text-3xl font-bold text-foreground mt-2">87%</h3>
                <p className="text-sm text-green-600 dark:text-green-400 mt-1">+5% vs last month</p>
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
                <CardTitle className="text-lg font-[family-name:var(--font-display)]">High Priority Tasks</CardTitle>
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
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="BPT">BPT</SelectItem>
                  <SelectItem value="MTT">MTT</SelectItem>
                  <SelectItem value="EET">EET</SelectItem>
                  <SelectItem value="FDT">FDT</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent" onClick={() => onNavigate("tasks")}>
                View All
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <TaskStatusLegend className="mb-4 pb-4 border-b" />

            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {filteredHighPriorityTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
                  <p>No high priority tasks in this department</p>
                </div>
              ) : (
                filteredHighPriorityTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={onTaskSelect}
                    onRequestDelay={handleRequestDelay}
                    variant="row"
                    showDepartment={true}
                    showAssignee={true}
                    showCategory={false}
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
                <CardTitle className="text-lg font-[family-name:var(--font-display)]">Faculty Summary</CardTitle>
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
                    label={({ name, value }) => `${name}: ${value}`}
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
              <CardTitle className="text-lg font-[family-name:var(--font-display)]">Department-wise Tasks</CardTitle>
              <CardDescription>Task status breakdown by department</CardDescription>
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
        onCreateTask={(task) => {
          console.log("Task created:", task)
          setIsCreateModalOpen(false)
        }}
      />
    </div>
  )
}
