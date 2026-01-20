"use client"

import { Search } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DEPARTMENTS, type Department } from "@/lib/types"

interface UsersFiltersProps {
    searchQuery: string
    onSearchChange: (value: string) => void
    roleFilter: string
    onRoleFilterChange: (value: string) => void
    departmentFilter: Department | "all"
    onDepartmentFilterChange: (value: Department | "all") => void
    performanceFilter: "all" | "high" | "medium" | "low"
    onPerformanceFilterChange: (value: "all" | "high" | "medium" | "low") => void
    statusFilter: string
    onStatusFilterChange: (value: string) => void
    viewMode: "cards" | "table"
    onViewModeChange: (mode: "cards" | "table") => void
    showDepartmentFilter: boolean
}

export function UsersFilters({
    searchQuery,
    onSearchChange,
    roleFilter,
    onRoleFilterChange,
    departmentFilter,
    onDepartmentFilterChange,
    performanceFilter,
    onPerformanceFilterChange,
    statusFilter,
    onStatusFilterChange,
    viewMode,
    onViewModeChange,
    showDepartmentFilter,
}: UsersFiltersProps) {
    return (
        <>
            <Card className="border-border/50">
                <CardContent className="pt-6">
                    <div className="flex flex-wrap items-center gap-4">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Search users..."
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="pl-10"
                            />
                        </div>

                        <Select value={roleFilter} onValueChange={onRoleFilterChange}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Roles</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="staff_admin">Staff Admin</SelectItem>
                                <SelectItem value="project_leader">Project Leader</SelectItem>
                                <SelectItem value="team_member">Team Member</SelectItem>
                            </SelectContent>
                        </Select>

                        {showDepartmentFilter && (
                            <Select
                                value={departmentFilter}
                                onValueChange={(value) => onDepartmentFilterChange(value as Department | "all")}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Filter by department" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Departments</SelectItem>
                                    {DEPARTMENTS.map((dept) => (
                                        <SelectItem key={dept.code} value={dept.code}>
                                            {dept.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}

                        <Select value={performanceFilter} onValueChange={(value) => onPerformanceFilterChange(value as "all" | "high" | "medium" | "low")}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by performance" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Performance</SelectItem>
                                <SelectItem value="high">High (≥85%)</SelectItem>
                                <SelectItem value="medium">Medium (70-84%)</SelectItem>
                                <SelectItem value="low">Low (&lt;70%)</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={statusFilter} onValueChange={onStatusFilterChange}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Button variant={viewMode === "cards" ? "default" : "outline"} size="sm" onClick={() => onViewModeChange("cards")}>
                        Cards
                    </Button>
                    <Button variant={viewMode === "table" ? "default" : "outline"} size="sm" onClick={() => onViewModeChange("table")}>
                        Table
                    </Button>
                </div>
            </div>
        </>
    )
}
