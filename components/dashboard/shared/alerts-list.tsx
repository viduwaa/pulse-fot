"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { ChartContainer } from "@/components/ui/chart"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

// Department task data
const departmentData = [
  { name: "BPT", ongoing: 12, delayed: 3, nearDeadline: 4 },
  { name: "MTT", ongoing: 8, delayed: 1, nearDeadline: 2 },
  { name: "IT", ongoing: 15, delayed: 5, nearDeadline: 3 },
  { name: "EET", ongoing: 10, delayed: 2, nearDeadline: 5 },
  { name: "FDT", ongoing: 6, delayed: 4, nearDeadline: 1 },
]

// Colors for departments
const DEPARTMENT_COLORS = [
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ec4899", // pink
]

type FilterType = "ongoing" | "delayed" | "nearDeadline"

export function AlertsList() {
  const [filter, setFilter] = useState<FilterType>("ongoing")

  // Get filtered data based on selection
  const getFilteredData = () => {
    return departmentData.map((dept) => ({
      name: dept.name,
      value: dept[filter],
    }))
  }

  const filteredData = getFilteredData()
  const total = filteredData.reduce((sum, item) => sum + item.value, 0)

  // Get filter label
  const getFilterLabel = () => {
    switch (filter) {
      case "ongoing":
        return "Ongoing"
      case "delayed":
        return "Delayed"
      case "nearDeadline":
        return "Near Deadline"
    }
  }

  const getFilterBadgeStyle = () => {
    switch (filter) {
      case "ongoing":
        return "bg-emerald-500/20 text-emerald-700 border-emerald-500/30"
      case "delayed":
        return "bg-red-500/20 text-red-700 border-red-500/30"
      case "nearDeadline":
        return "bg-orange-500/20 text-orange-700 border-orange-500/30"
    }
  }

  return (
    <Card className="border-0 bg-card shadow-sm h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-[family-name:var(--font-display)]">Department Summary</CardTitle>
            <CardDescription>Task distribution by department</CardDescription>
          </div>
          <Badge variant="outline" className={`text-xs font-semibold ${getFilterBadgeStyle()}`}>
            {total} {getFilterLabel()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Filter Toggle - Updated colors to match system palette */}
        <div className="mb-4">
          <ToggleGroup
            type="single"
            value={filter}
            onValueChange={(value) => value && setFilter(value as FilterType)}
            className="justify-start gap-1"
          >
            <ToggleGroupItem
              value="ongoing"
              size="sm"
              className="text-xs data-[state=on]:bg-emerald-500/20 data-[state=on]:text-emerald-700"
            >
              Ongoing
            </ToggleGroupItem>
            <ToggleGroupItem
              value="delayed"
              size="sm"
              className="text-xs data-[state=on]:bg-red-500/20 data-[state=on]:text-red-700"
            >
              Delayed
            </ToggleGroupItem>
            <ToggleGroupItem
              value="nearDeadline"
              size="sm"
              className="text-xs data-[state=on]:bg-orange-500/20 data-[state=on]:text-orange-700"
            >
              Near Deadline
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Pie Chart */}
        <ChartContainer
          config={{
            value: {
              label: getFilterLabel(),
            },
          }}
          className="h-[250px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={filteredData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                nameKey="name"
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={false}
              >
                {filteredData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length]}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-md">
                        <p className="text-sm font-medium">{payload[0].name}</p>
                        <p className="text-sm text-muted-foreground">
                          {getFilterLabel()}: <span className="font-semibold text-foreground">{payload[0].value}</span>
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>

        {/* Legend */}
        <div className="flex flex-wrap gap-2 justify-center mt-2">
          {filteredData.map((dept, index) => (
            <div key={dept.name} className="flex items-center gap-1.5 text-xs">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: DEPARTMENT_COLORS[index % DEPARTMENT_COLORS.length] }}
              />
              <span className="text-muted-foreground">{dept.name}</span>
              <span className="font-medium">{dept.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
