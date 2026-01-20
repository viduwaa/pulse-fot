'use client'

import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import type { UserReportTask } from '@/lib/hooks/api/use-reports'
import {
    ListTodo,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Timer,
    ChevronLeft,
    ChevronRight,
    Filter,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserReportTasksProps {
    tasks: UserReportTask[]
}

const ITEMS_PER_PAGE = 10

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    completed: {
        label: 'Completed',
        color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    },
    in_progress: {
        label: 'In Progress',
        color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
        icon: <Clock className="h-3.5 w-3.5" />,
    },
    pending: {
        label: 'Pending',
        color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
        icon: <Clock className="h-3.5 w-3.5" />,
    },
    overdue: {
        label: 'Overdue',
        color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
        icon: <AlertTriangle className="h-3.5 w-3.5" />,
    },
}

const priorityConfig: Record<string, { label: string; color: string }> = {
    urgent: { label: 'Urgent', color: 'bg-red-100 text-red-700 border-red-200' },
    high: { label: 'High', color: 'bg-orange-100 text-orange-700 border-orange-200' },
    medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
    low: { label: 'Low', color: 'bg-green-100 text-green-700 border-green-200' },
}

const onTimeConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    on_time: {
        label: 'On Time',
        color: 'text-emerald-600 dark:text-emerald-400',
        icon: <CheckCircle2 className="h-4 w-4" />,
    },
    delayed: {
        label: 'Delayed',
        color: 'text-amber-600 dark:text-amber-400',
        icon: <Timer className="h-4 w-4" />,
    },
    pending: {
        label: 'Pending',
        color: 'text-slate-500 dark:text-slate-400',
        icon: <Clock className="h-4 w-4" />,
    },
    overdue: {
        label: 'Overdue',
        color: 'text-red-600 dark:text-red-400',
        icon: <AlertTriangle className="h-4 w-4" />,
    },
}

export function UserReportTasks({ tasks }: UserReportTasksProps) {
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [currentPage, setCurrentPage] = useState(1)

    const filteredTasks = useMemo(() => {
        if (statusFilter === 'all') return tasks
        return tasks.filter(task => {
            if (statusFilter === 'overdue') {
                return task.onTimeStatus === 'overdue'
            }
            return task.status === statusFilter
        })
    }, [tasks, statusFilter])

    const totalPages = Math.ceil(filteredTasks.length / ITEMS_PER_PAGE)
    const paginatedTasks = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE
        return filteredTasks.slice(start, start + ITEMS_PER_PAGE)
    }, [filteredTasks, currentPage])

    const handleFilterChange = (value: string) => {
        setStatusFilter(value)
        setCurrentPage(1) // Reset to first page when filter changes
    }

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-'
        return format(new Date(dateStr), 'MMM d, yyyy')
    }

    return (
        <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-b">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <ListTodo className="h-5 w-5 text-slate-500" />
                        Assigned Tasks
                        <Badge variant="secondary" className="ml-2">
                            {filteredTasks.length}
                        </Badge>
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <Select value={statusFilter} onValueChange={handleFilterChange}>
                            <SelectTrigger className="w-[150px] h-9">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Tasks</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="overdue">Overdue</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                {paginatedTasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
                            <ListTodo className="h-8 w-8 text-slate-400" />
                        </div>
                        <p className="text-muted-foreground">No tasks found</p>
                        {statusFilter !== 'all' && (
                            <Button
                                variant="link"
                                size="sm"
                                onClick={() => setStatusFilter('all')}
                                className="mt-2"
                            >
                                Clear filter
                            </Button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-slate-50/50 dark:bg-slate-800/50">
                                        <TableHead className="w-[40%]">Task</TableHead>
                                        <TableHead>Priority</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead>Timing</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedTasks.map((task) => {
                                        const status = statusConfig[task.status] || statusConfig.pending
                                        const priority = priorityConfig[task.priority] || priorityConfig.medium
                                        const onTime = onTimeConfig[task.onTimeStatus]

                                        return (
                                            <TableRow
                                                key={task.id}
                                                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
                                            >
                                                <TableCell>
                                                    <div className="space-y-1">
                                                        <p className="font-medium line-clamp-1">{task.title}</p>
                                                        {task.category && (
                                                            <Badge variant="outline" className="text-xs">
                                                                {task.category}
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn('text-xs', priority.color)}>
                                                        {priority.label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={cn('text-xs gap-1', status.color)}>
                                                        {status.icon}
                                                        {status.label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {formatDate(task.dueDate)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className={cn('flex items-center gap-1.5 text-sm', onTime.color)}>
                                                        {onTime.icon}
                                                        <span>{onTime.label}</span>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t bg-slate-50/50 dark:bg-slate-800/50">
                                <p className="text-sm text-muted-foreground">
                                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to{' '}
                                    {Math.min(currentPage * ITEMS_PER_PAGE, filteredTasks.length)} of{' '}
                                    {filteredTasks.length} tasks
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft className="h-4 w-4 mr-1" />
                                        Previous
                                    </Button>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                            let pageNum: number
                                            if (totalPages <= 5) {
                                                pageNum = i + 1
                                            } else if (currentPage <= 3) {
                                                pageNum = i + 1
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + i
                                            } else {
                                                pageNum = currentPage - 2 + i
                                            }
                                            return (
                                                <Button
                                                    key={pageNum}
                                                    variant={currentPage === pageNum ? 'default' : 'outline'}
                                                    size="sm"
                                                    className="w-9 h-9 p-0"
                                                    onClick={() => setCurrentPage(pageNum)}
                                                >
                                                    {pageNum}
                                                </Button>
                                            )
                                        })}
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </CardContent>
        </Card>
    )
}
