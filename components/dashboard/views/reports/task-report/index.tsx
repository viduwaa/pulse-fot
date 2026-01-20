'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
    Calendar,
    Filter,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    FileText,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Timer,
    Download,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

import { useTaskReport, type TaskReportOptions, type TaskReportItem, type TaskReportResponse, type Department } from '@/lib/hooks/api/use-reports'
import { TaskReportTable } from './task-report-table'
import { TaskReportDetailModal } from './task-report-detail-modal'
import { TaskReportExport } from './task-report-export'

interface TaskReportViewProps {
    userRole?: string
    departments?: Department[]
    userDepartmentId?: string | null
}

export function TaskReportView({
    userRole = 'admin',
    departments = [],
    userDepartmentId = null,
}: TaskReportViewProps) {
    // Filter state
    const [filters, setFilters] = useState<TaskReportOptions>({
        page: 1,
        pageSize: 25,
        period: 'month',
        departmentId: userRole === 'super_admin' ? undefined : userDepartmentId || undefined,
        status: undefined,
        priority: undefined,
        search: '',
        sortBy: 'created_at',
        sortOrder: 'desc',
    })

    // Search input (debounced)
    const [searchInput, setSearchInput] = useState('')

    // Selected tasks for export
    const [selectedTasks, setSelectedTasks] = useState<string[]>([])

    // Task detail modal
    const [selectedTask, setSelectedTask] = useState<TaskReportItem | null>(null)

    // Fetch task report data
    const {
        data,
        isLoading,
        isFetching,
        error,
        refetch,
    } = useTaskReport(filters)

    const reportData = data as TaskReportResponse | undefined
    const tasks: TaskReportItem[] = reportData?.tasks || []
    const summary = reportData?.summary
    const pagination = reportData?.pagination

    // Handle search with debounce
    const handleSearchChange = (value: string) => {
        setSearchInput(value)
        // Simple debounce - in production use useDebouncedValue
        setTimeout(() => {
            setFilters(prev => ({ ...prev, search: value, page: 1 }))
        }, 300)
    }

    // Handle filter changes
    const handleFilterChange = (key: keyof TaskReportOptions, value: string | number | undefined) => {
        setFilters(prev => ({
            ...prev,
            [key]: value === 'all' ? undefined : value,
            page: 1, // Reset to first page on filter change
        }))
    }

    // Handle sort change
    const handleSortChange = (sortBy: string) => {
        setFilters(prev => ({
            ...prev,
            sortBy,
            sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'desc' ? 'asc' : 'desc',
        }))
    }

    // Handle page change
    const handlePageChange = (page: number) => {
        setFilters(prev => ({ ...prev, page }))
    }

    // Handle task selection for export
    const handleTaskSelect = (taskId: string, selected: boolean) => {
        setSelectedTasks(prev =>
            selected
                ? [...prev, taskId]
                : prev.filter(id => id !== taskId)
        )
    }

    const handleSelectAll = (selected: boolean) => {
        setSelectedTasks(selected ? tasks.map(t => t.id) : [])
    }

    // Get selected task items for export
    const selectedTaskItems = useMemo(() => {
        return tasks.filter(t => selectedTasks.includes(t.id))
    }, [tasks, selectedTasks])

    // Stats cards data
    const statsCards = [
        {
            label: 'Total Tasks',
            value: summary?.totalTasks || 0,
            icon: FileText,
            color: 'text-blue-500',
            bgColor: 'bg-blue-500/10',
        },
        {
            label: 'Completed',
            value: summary?.completedTasks || 0,
            icon: CheckCircle2,
            color: 'text-emerald-500',
            bgColor: 'bg-emerald-500/10',
        },
        {
            label: 'On Time',
            value: summary?.onTimeTasks || 0,
            icon: Clock,
            color: 'text-green-500',
            bgColor: 'bg-green-500/10',
        },
        {
            label: 'Delayed',
            value: summary?.delayedTasks || 0,
            icon: AlertTriangle,
            color: 'text-amber-500',
            bgColor: 'bg-amber-500/10',
        },
        {
            label: 'Avg Duration',
            value: `${summary?.avgDurationHours?.toFixed(1) || 0}h`,
            icon: Timer,
            color: 'text-purple-500',
            bgColor: 'bg-purple-500/10',
        },
    ]

    return (
        <div className="space-y-6">
            {/* Stats Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {statsCards.map((stat) => (
                    <Card key={stat.label} className="p-4">
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                                <stat.icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{stat.value}</p>
                                <p className="text-xs text-muted-foreground">{stat.label}</p>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Filters Card */}
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <CardTitle className="text-lg">Task Reports</CardTitle>
                            <CardDescription>
                                Detailed analysis of individual tasks with timing and assignment data
                            </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            {selectedTasks.length > 0 && (
                                <TaskReportExport
                                    tasks={selectedTaskItems}
                                    selectedCount={selectedTasks.length}
                                />
                            )}
                            <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
                                <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
                                Refresh
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-4 mb-4">
                        {/* Search */}
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search tasks..."
                                value={searchInput}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                className="pl-9"
                            />
                        </div>

                        {/* Period Filter */}
                        <Select
                            value={filters.period || 'month'}
                            onValueChange={(v) => handleFilterChange('period', v)}
                        >
                            <SelectTrigger className="w-[140px]">
                                <Calendar className="h-4 w-4 mr-2" />
                                <SelectValue placeholder="Period" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="week">This Week</SelectItem>
                                <SelectItem value="month">This Month</SelectItem>
                                <SelectItem value="quarter">This Quarter</SelectItem>
                                <SelectItem value="year">This Year</SelectItem>
                                <SelectItem value="all">All Time</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Department Filter (super_admin only) */}
                        {userRole === 'super_admin' && departments.length > 0 && (
                            <Select
                                value={filters.departmentId || 'all'}
                                onValueChange={(v) => handleFilterChange('departmentId', v)}
                            >
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="All Departments" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Departments</SelectItem>
                                    {departments.map((dept) => (
                                        <SelectItem key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}

                        {/* Status Filter */}
                        <Select
                            value={filters.status || 'all'}
                            onValueChange={(v) => handleFilterChange('status', v)}
                        >
                            <SelectTrigger className="w-[140px]">
                                <Filter className="h-4 w-4 mr-2" />
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="overdue">Overdue</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Priority Filter */}
                        <Select
                            value={filters.priority || 'all'}
                            onValueChange={(v) => handleFilterChange('priority', v)}
                        >
                            <SelectTrigger className="w-[140px]">
                                <SelectValue placeholder="Priority" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Priority</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="urgent">Urgent</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Table */}
                    {isLoading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Skeleton key={i} className="h-16 w-full" />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-destructive" />
                            <p>Failed to load task report</p>
                            <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2">
                                Retry
                            </Button>
                        </div>
                    ) : (
                        <TaskReportTable
                            tasks={tasks}
                            selectedTasks={selectedTasks}
                            onTaskSelect={handleTaskSelect}
                            onSelectAll={handleSelectAll}
                            onTaskClick={setSelectedTask}
                            sortBy={filters.sortBy}
                            sortOrder={filters.sortOrder}
                            onSortChange={handleSortChange}
                        />
                    )}

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <div className="flex items-center justify-between mt-4 pt-4 border-t">
                            <p className="text-sm text-muted-foreground">
                                Showing {((pagination.page - 1) * pagination.pageSize) + 1} to{' '}
                                {Math.min(pagination.page * pagination.pageSize, pagination.totalCount)} of{' '}
                                {pagination.totalCount} tasks
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                    disabled={pagination.page <= 1 || isFetching}
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    Previous
                                </Button>
                                <div className="flex items-center gap-1">
                                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                        const page = i + 1
                                        return (
                                            <Button
                                                key={page}
                                                variant={pagination.page === page ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => handlePageChange(page)}
                                                disabled={isFetching}
                                                className="w-8"
                                            >
                                                {page}
                                            </Button>
                                        )
                                    })}
                                    {pagination.totalPages > 5 && (
                                        <>
                                            <span className="px-2">...</span>
                                            <Button
                                                variant={pagination.page === pagination.totalPages ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => handlePageChange(pagination.totalPages)}
                                                disabled={isFetching}
                                                className="w-8"
                                            >
                                                {pagination.totalPages}
                                            </Button>
                                        </>
                                    )}
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                    disabled={pagination.page >= pagination.totalPages || isFetching}
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Task Detail Modal */}
            <TaskReportDetailModal
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
            />
        </div>
    )
}
