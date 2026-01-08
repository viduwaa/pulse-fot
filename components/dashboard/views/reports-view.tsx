"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Download, FileSpreadsheet, FileText, Calendar, Filter, TrendingUp, TrendingDown, Minus } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const monthlyData = [
  { month: "Jan", completed: 45, delayed: 8, onTime: 37 },
  { month: "Feb", completed: 52, delayed: 5, onTime: 47 },
  { month: "Mar", completed: 48, delayed: 12, onTime: 36 },
  { month: "Apr", completed: 61, delayed: 7, onTime: 54 },
  { month: "May", completed: 55, delayed: 9, onTime: 46 },
  { month: "Jun", completed: 67, delayed: 4, onTime: 63 },
]

const departmentPerformance = [
  { name: "Computer Science", efficiency: 92, tasks: 45, onTime: 41 },
  { name: "Mathematics", efficiency: 88, tasks: 32, onTime: 28 },
  { name: "Physics", efficiency: 85, tasks: 28, onTime: 24 },
  { name: "Engineering", efficiency: 79, tasks: 38, onTime: 30 },
  { name: "Chemistry", efficiency: 91, tasks: 25, onTime: 23 },
]

const lecturerPerformance = [
  { name: "Dr. Sarah Johnson", department: "Computer Science", tasksCompleted: 12, avgScore: 94, trend: "up" },
  { name: "Prof. Michael Chen", department: "Mathematics", tasksCompleted: 8, avgScore: 91, trend: "up" },
  { name: "Dr. Emily Williams", department: "Physics", tasksCompleted: 10, avgScore: 87, trend: "stable" },
  { name: "Dr. James Brown", department: "Engineering", tasksCompleted: 9, avgScore: 82, trend: "down" },
  { name: "Prof. Lisa Anderson", department: "Chemistry", tasksCompleted: 7, avgScore: 89, trend: "up" },
]

const taskDistribution = [
  { name: "Paper Marking", value: 45, color: "#3b82f6" },
  { name: "Research", value: 25, color: "#10b981" },
  { name: "Administrative", value: 15, color: "#f59e0b" },
  { name: "Academic", value: 15, color: "#8b5cf6" },
]

export function ReportsView() {
  const [selectedPeriod, setSelectedPeriod] = useState("month")
  const [selectedDepartment, setSelectedDepartment] = useState("all")

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4 text-emerald-500" />
      case "down":
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground">Generate and export comprehensive performance reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export Excel
          </Button>
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[180px]">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="cs">Computer Science</SelectItem>
                <SelectItem value="math">Mathematics</SelectItem>
                <SelectItem value="physics">Physics</SelectItem>
                <SelectItem value="eng">Engineering</SelectItem>
                <SelectItem value="chem">Chemistry</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="secondary" size="sm">
              Apply Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Tasks</CardDescription>
            <CardTitle className="text-3xl">328</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">+12% from last period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completion Rate</CardDescription>
            <CardTitle className="text-3xl text-emerald-600">87.5%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">+3.2% from last period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>On-Time Delivery</CardDescription>
            <CardTitle className="text-3xl text-blue-600">82.1%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">+5.4% from last period</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg. Efficiency Score</CardDescription>
            <CardTitle className="text-3xl">88.6</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">+1.8 from last period</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Task Completion Trend</CardTitle>
            <CardDescription>Tasks completed vs delayed over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      borderRadius: "8px",
                    }}
                  />
                  <Line type="monotone" dataKey="completed" stroke="#3b82f6" strokeWidth={2} name="Completed" />
                  <Line type="monotone" dataKey="onTime" stroke="#10b981" strokeWidth={2} name="On Time" />
                  <Line type="monotone" dataKey="delayed" stroke="#ef4444" strokeWidth={2} name="Delayed" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Task Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Task Distribution by Category</CardTitle>
            <CardDescription>Breakdown of tasks across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {taskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Department Performance Analysis</CardTitle>
          <CardDescription>Efficiency scores and task completion by department</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" domain={[0, 100]} stroke="#9ca3af" />
                <YAxis dataKey="name" type="category" width={120} stroke="#9ca3af" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="efficiency" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Efficiency %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Lecturer Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Individual Performance Report</CardTitle>
          <CardDescription>Detailed lecturer performance metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lecturer</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-center">Tasks Completed</TableHead>
                <TableHead className="text-center">Avg. Score</TableHead>
                <TableHead className="text-center">Performance</TableHead>
                <TableHead className="text-center">Trend</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lecturerPerformance.map((lecturer) => (
                <TableRow key={lecturer.name}>
                  <TableCell className="font-medium">{lecturer.name}</TableCell>
                  <TableCell>{lecturer.department}</TableCell>
                  <TableCell className="text-center">{lecturer.tasksCompleted}</TableCell>
                  <TableCell className="text-center">{lecturer.avgScore}%</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={lecturer.avgScore} className="h-2" />
                      <Badge
                        variant={
                          lecturer.avgScore >= 90 ? "default" : lecturer.avgScore >= 80 ? "secondary" : "outline"
                        }
                      >
                        {lecturer.avgScore >= 90 ? "Excellent" : lecturer.avgScore >= 80 ? "Good" : "Average"}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{getTrendIcon(lecturer.trend)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Custom Report</CardTitle>
          <CardDescription>Select report type and download</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button variant="outline" className="h-24 flex-col gap-2 bg-transparent">
              <FileSpreadsheet className="h-8 w-8" />
              <span>Monthly Summary</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2 bg-transparent">
              <FileText className="h-8 w-8" />
              <span>Department Report</span>
            </Button>
            <Button variant="outline" className="h-24 flex-col gap-2 bg-transparent">
              <Download className="h-8 w-8" />
              <span>Full Analytics Export</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
