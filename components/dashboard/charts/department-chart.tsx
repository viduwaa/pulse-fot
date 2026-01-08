"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"

const departmentData = [
  { department: "IT", completed: 45, inProgress: 32, delayed: 8 },
  { department: "MTT", completed: 28, inProgress: 22, delayed: 10 },
  { department: "BPT", completed: 52, inProgress: 18, delayed: 5 },
  { department: "FDT", completed: 35, inProgress: 25, delayed: 6 },
  { department: "EET", completed: 38, inProgress: 28, delayed: 12 },
]

export function DepartmentChart() {
  const [timeRange, setTimeRange] = useState("month")

  return (
    <Card className="border-0 bg-card shadow-sm h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-xl font-[family-name:var(--font-display)]">Department Analytics</CardTitle>
          <CardDescription>Task breakdown by completion status</CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[140px] bg-muted/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="semester">This Semester</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departmentData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" vertical={false} />
              <XAxis
                dataKey="department"
                tick={{ fontSize: 12, fontWeight: 500 }}
                tickLine={false}
                axisLine={false}
                className="fill-muted-foreground"
              />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} className="fill-muted-foreground" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                }}
                labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
              />
              <Legend
                wrapperStyle={{ paddingTop: "20px" }}
                formatter={(value) => <span className="text-sm font-medium">{value}</span>}
              />
              <Bar dataKey="completed" name="Completed" fill="oklch(0.72 0.19 145)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="inProgress" name="In Progress" fill="oklch(0.72 0.17 192)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="delayed" name="Delayed" fill="oklch(0.62 0.22 25)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
