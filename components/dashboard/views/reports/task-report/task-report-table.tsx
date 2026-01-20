'use client'

import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Clock,
    CheckCircle2,
    AlertTriangle,
    Timer,
    Users,
    Eye,
} from 'lucide-react'
import type { TaskReportItem } from '@/lib/hooks/api/use-reports'

interface TaskReportTableProps {
    tasks: TaskReportItem[]
    selectedTasks: string[]
    onTaskSelect: (taskId: string, selected: boolean) => void
    onSelectAll: (selected: boolean) => void
    onTaskClick: (task: TaskReportItem) => void
    sortBy?: string
    sortOrder?: string
    onSortChange: (field: string) => void
}

// Status badge variants
const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; className: string }> = {
        pending: { variant: 'secondary', className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
        in_progress: { variant: 'default', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
        completed: { variant: 'default', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300' },
        overdue: { variant: 'destructive', className: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
    }
    const { variant, className } = variants[status] || variants.pending
    return (
        <Badge variant={variant} className={className}>
            {status.replace('_', ' ')}
        </Badge>
    )
}

// Priority badge
const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
        low: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
        medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300',
        high: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
        urgent: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    }
    return (
        <Badge variant="outline" className={colors[priority] || colors.medium}>
            {priority}
        </Badge>
    )
}

// On-time status indicator
const getOnTimeIndicator = (status: TaskReportItem['onTimeStatus']) => {
    const indicators = {
        on_time: { icon: CheckCircle2, color: 'text-emerald-500', label: 'On Time' },
        delayed: { icon: AlertTriangle, color: 'text-amber-500', label: 'Delayed' },
        overdue: { icon: AlertTriangle, color: 'text-red-500', label: 'Overdue' },
        pending: { icon: Clock, color: 'text-slate-400', label: 'Pending' },
    }
    const { icon: Icon, color, label } = indicators[status]
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger>
                    <Icon className={`h-4 w-4 ${color}`} />
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}

// Sort header component
const SortableHeader = ({
    label,
    field,
    currentSort,
    currentOrder,
    onSort,
}: {
    label: string
    field: string
    currentSort?: string
    currentOrder?: string
    onSort: (field: string) => void
}) => {
    const isActive = currentSort === field
    return (
        <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 data-[state=open]:bg-accent"
            onClick={() => onSort(field)}
        >
            {label}
            {isActive ? (
                currentOrder === 'asc' ? (
                    <ArrowUp className="ml-2 h-4 w-4" />
                ) : (
                    <ArrowDown className="ml-2 h-4 w-4" />
                )
            ) : (
                <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />
            )}
        </Button>
    )
}

export function TaskReportTable({
    tasks,
    selectedTasks,
    onTaskSelect,
    onSelectAll,
    onTaskClick,
    sortBy,
    sortOrder,
    onSortChange,
}: TaskReportTableProps) {
    const allSelected = tasks.length > 0 && selectedTasks.length === tasks.length
    const someSelected = selectedTasks.length > 0 && selectedTasks.length < tasks.length

    // Format duration display
    const formatDuration = (hours: number | null) => {
        if (hours === null) return '-'
        if (hours < 24) return `${hours.toFixed(1)}h`
        const days = Math.floor(hours / 24)
        const remainingHours = hours % 24
        return `${days}d ${remainingHours.toFixed(0)}h`
    }

    // Format date display
    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-'
        return format(new Date(dateStr), 'MMM d, yyyy')
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px]">
                            <Checkbox
                                checked={allSelected}
                                onCheckedChange={onSelectAll}
                                aria-label="Select all"
                                className={someSelected ? 'data-[state=checked]:bg-muted' : ''}
                            />
                        </TableHead>
                        <TableHead className="min-w-[250px]">
                            <SortableHeader
                                label="Task"
                                field="title"
                                currentSort={sortBy}
                                currentOrder={sortOrder}
                                onSort={onSortChange}
                            />
                        </TableHead>
                        <TableHead className="w-[100px]">
                            <SortableHeader
                                label="Status"
                                field="status"
                                currentSort={sortBy}
                                currentOrder={sortOrder}
                                onSort={onSortChange}
                            />
                        </TableHead>
                        <TableHead className="w-[100px]">
                            <SortableHeader
                                label="Priority"
                                field="priority"
                                currentSort={sortBy}
                                currentOrder={sortOrder}
                                onSort={onSortChange}
                            />
                        </TableHead>
                        <TableHead className="w-[120px]">
                            <SortableHeader
                                label="Created"
                                field="created_at"
                                currentSort={sortBy}
                                currentOrder={sortOrder}
                                onSort={onSortChange}
                            />
                        </TableHead>
                        <TableHead className="w-[120px]">
                            <SortableHeader
                                label="Due Date"
                                field="due_date"
                                currentSort={sortBy}
                                currentOrder={sortOrder}
                                onSort={onSortChange}
                            />
                        </TableHead>
                        <TableHead className="w-[100px]">Assignees</TableHead>
                        <TableHead className="w-[100px]">Duration</TableHead>
                        <TableHead className="w-[60px]">Timing</TableHead>
                        <TableHead className="w-[60px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {tasks.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                                No tasks found for the selected filters
                            </TableCell>
                        </TableRow>
                    ) : (
                        tasks.map((task) => (
                            <TableRow
                                key={task.id}
                                className="hover:bg-muted/50 cursor-pointer"
                                onClick={() => onTaskClick(task)}
                            >
                                <TableCell onClick={(e) => e.stopPropagation()}>
                                    <Checkbox
                                        checked={selectedTasks.includes(task.id)}
                                        onCheckedChange={(checked) => onTaskSelect(task.id, !!checked)}
                                        aria-label={`Select ${task.title}`}
                                    />
                                </TableCell>
                                <TableCell>
                                    <div className="space-y-1">
                                        <p className="font-medium line-clamp-1">{task.title}</p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            {task.category && (
                                                <Badge
                                                    variant="outline"
                                                    className="text-xs"
                                                    style={{
                                                        borderColor: task.categoryColor || undefined,
                                                        color: task.categoryColor || undefined,
                                                    }}
                                                >
                                                    {task.category}
                                                </Badge>
                                            )}
                                            {task.createdBy && (
                                                <span>by {task.createdBy.name}</span>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>{getStatusBadge(task.status)}</TableCell>
                                <TableCell>{getPriorityBadge(task.priority)}</TableCell>
                                <TableCell className="text-sm">{formatDate(task.createdAt)}</TableCell>
                                <TableCell className="text-sm">
                                    <div className="flex items-center gap-1">
                                        {formatDate(task.dueDate)}
                                        {task.daysOverdue > 0 && (
                                            <Badge variant="destructive" className="text-xs ml-1">
                                                +{task.daysOverdue}d
                                            </Badge>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div className="flex items-center gap-1">
                                                    <Users className="h-4 w-4 text-muted-foreground" />
                                                    <span>{task.assignees.length}</span>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <div className="space-y-1">
                                                    {task.assignees.map((a) => (
                                                        <div key={a.id} className="text-xs">
                                                            {a.name} - {a.status}
                                                        </div>
                                                    ))}
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </TableCell>
                                <TableCell>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <div className="flex items-center gap-1">
                                                    <Timer className="h-4 w-4 text-muted-foreground" />
                                                    <span className="text-sm">{formatDuration(task.durationHours)}</span>
                                                </div>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <div className="text-xs">
                                                    Duration: {formatDuration(task.durationHours)}
                                                </div>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </TableCell>
                                <TableCell className="text-center">
                                    {getOnTimeIndicator(task.onTimeStatus)}
                                </TableCell>
                                <TableCell onClick={(e) => e.stopPropagation()}>
                                    <Button variant="ghost" size="icon" onClick={() => onTaskClick(task)}>
                                        <Eye className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
