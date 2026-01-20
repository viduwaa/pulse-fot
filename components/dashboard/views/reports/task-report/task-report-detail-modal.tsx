'use client'

import { format, formatDistanceToNow } from 'date-fns'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
    Clock,
    Calendar,
    User,
    Users,
    Timer,
    CheckCircle2,
    AlertTriangle,
    ListTodo,
    Mail,
    Tag,
    Building,
    ArrowRight,
    RefreshCw,
} from 'lucide-react'
import type { TaskReportItem } from '@/lib/hooks/api/use-reports'

interface TaskReportDetailModalProps {
    task: TaskReportItem | null
    onClose: () => void
}

// Status color mapping
const statusColors: Record<string, string> = {
    pending: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
    completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
    overdue: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
}

const priorityColors: Record<string, string> = {
    low: 'bg-green-100 text-green-700 border-green-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    urgent: 'bg-red-100 text-red-700 border-red-200',
}

const onTimeStatusConfig: Record<string, { icon: typeof CheckCircle2; color: string; label: string; bg: string }> = {
    on_time: { icon: CheckCircle2, color: 'text-emerald-600', label: 'Completed On Time', bg: 'bg-emerald-50' },
    delayed: { icon: AlertTriangle, color: 'text-amber-600', label: 'Completed with Delay', bg: 'bg-amber-50' },
    overdue: { icon: AlertTriangle, color: 'text-red-600', label: 'Currently Overdue', bg: 'bg-red-50' },
    pending: { icon: Clock, color: 'text-slate-600', label: 'In Progress', bg: 'bg-slate-50' },
}

export function TaskReportDetailModal({ task, onClose }: TaskReportDetailModalProps) {
    if (!task) return null

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-'
        return format(new Date(dateStr), 'MMM d, yyyy h:mm a')
    }

    const formatDuration = (hours: number | null) => {
        if (hours === null) return '-'
        if (hours < 24) return `${hours.toFixed(1)} hours`
        const days = Math.floor(hours / 24)
        const remainingHours = hours % 24
        return `${days} days ${remainingHours.toFixed(0)} hours`
    }

    const timeStatus = onTimeStatusConfig[task.onTimeStatus]
    const TimeStatusIcon = timeStatus.icon

    return (
        <Dialog open={!!task} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-5xl w-[95vw] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2 flex-1">
                            <DialogTitle className="text-xl">{task.title}</DialogTitle>
                            <DialogDescription className="flex flex-wrap items-center gap-2">
                                <Badge className={statusColors[task.status]}>
                                    {task.status.replace('_', ' ')}
                                </Badge>
                                <Badge variant="outline" className={priorityColors[task.priority]}>
                                    {task.priority}
                                </Badge>
                                {task.category && (
                                    <Badge
                                        variant="outline"
                                        style={{
                                            borderColor: task.categoryColor || undefined,
                                            color: task.categoryColor || undefined,
                                        }}
                                    >
                                        <Tag className="h-3 w-3 mr-1" />
                                        {task.category}
                                    </Badge>
                                )}
                                {task.department && (
                                    <Badge variant="secondary">
                                        <Building className="h-3 w-3 mr-1" />
                                        {task.department}
                                    </Badge>
                                )}
                            </DialogDescription>
                            {/* Description - Compact at top */}
                            {task.description && (
                                <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                                    {task.description}
                                </p>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-4 mt-2">
                    {/* Timing Status Banner */}
                    <div className={`p-4 rounded-lg ${timeStatus.bg} flex items-center gap-3`}>
                        <TimeStatusIcon className={`h-6 w-6 ${timeStatus.color}`} />
                        <div>
                            <p className={`font-medium ${timeStatus.color}`}>{timeStatus.label}</p>
                            {task.daysOverdue > 0 && (
                                <p className="text-sm text-muted-foreground">
                                    {task.daysOverdue} day{task.daysOverdue !== 1 ? 's' : ''} overdue
                                </p>
                            )}
                        </div>
                        {task.delayCount > 0 && (
                            <Badge variant="outline" className="ml-auto">
                                <RefreshCw className="h-3 w-3 mr-1" />
                                {task.delayCount} delay request{task.delayCount !== 1 ? 's' : ''}
                            </Badge>
                        )}
                    </div>

                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <Card className="p-4">
                            <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                <Timer className="h-4 w-4" />
                                <span className="text-xs">Duration</span>
                            </div>
                            <p className="text-lg font-semibold">{formatDuration(task.durationHours)}</p>
                        </Card>
                        <Card className="p-4">
                            <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                <Users className="h-4 w-4" />
                                <span className="text-xs">Assignees</span>
                            </div>
                            <p className="text-lg font-semibold">{task.assignees.length}</p>
                        </Card>
                        <Card className="p-4">
                            <div className="flex items-center gap-2 text-muted-foreground mb-1">
                                <ListTodo className="h-4 w-4" />
                                <span className="text-xs">Subtasks</span>
                            </div>
                            <p className="text-lg font-semibold">
                                {task.subtaskProgress.completed}/{task.subtaskProgress.total}
                            </p>
                        </Card>
                    </div>

                    {/* Timeline */}
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                Timeline
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-24 text-xs text-muted-foreground">Created</div>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                    <div className="text-sm">{formatDate(task.createdAt)}</div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-24 text-xs text-muted-foreground">Due Date</div>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                    <div className="text-sm">{formatDate(task.dueDate)}</div>
                                </div>
                                {task.completedAt && (
                                    <div className="flex items-center gap-4">
                                        <div className="w-24 text-xs text-muted-foreground">Completed</div>
                                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                        <div className="text-sm">{formatDate(task.completedAt)}</div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Created By */}
                    {task.createdBy && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Created By
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-10 w-10">
                                        <AvatarFallback>
                                            {task.createdBy.name.split(' ').map(n => n[0]).join('')}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{task.createdBy.name}</p>
                                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                                            <Mail className="h-3 w-3" />
                                            {task.createdBy.email}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Assignees */}
                    {task.assignees.length > 0 && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <Users className="h-4 w-4" />
                                    Assignees ({task.assignees.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {task.assignees.map((assignee) => (
                                        <div
                                            key={assignee.id}
                                            className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg"
                                        >
                                            <Avatar className="h-6 w-6">
                                                <AvatarFallback className="text-xs">
                                                    {assignee.name.split(' ').map(n => n[0]).join('')}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium text-sm">{assignee.name}</p>
                                            </div>
                                            {assignee.completedAt && (
                                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Subtasks with Details */}
                    {task.subtaskProgress.total > 0 && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium flex items-center gap-2">
                                    <ListTodo className="h-4 w-4" />
                                    Subtasks ({task.subtaskProgress.completed}/{task.subtaskProgress.total})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {/* Progress Bar */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Progress</span>
                                            <span className="font-medium">{task.subtaskProgress.percentage}%</span>
                                        </div>
                                        <Progress value={task.subtaskProgress.percentage} className="h-2" />
                                    </div>

                                    {/* Subtask List */}
                                    <div className="space-y-2 mt-4">
                                        {task.subtaskProgress.subtasks?.map((subtask) => (
                                            <div
                                                key={subtask.id}
                                                className={`flex items-center justify-between p-3 rounded-lg border ${subtask.isCompleted
                                                    ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
                                                    : 'bg-slate-50 border-slate-200 dark:bg-slate-900/50 dark:border-slate-700'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    {subtask.isCompleted ? (
                                                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                                                    ) : (
                                                        <div className="h-5 w-5 rounded-full border-2 border-slate-300 shrink-0" />
                                                    )}
                                                    <div>
                                                        <p className={`text-sm font-medium ${subtask.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                                                            {subtask.title}
                                                        </p>
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                                                            {subtask.assignee && (
                                                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                                    <User className="h-3 w-3" />
                                                                    Assigned: {subtask.assignee.name}
                                                                </p>
                                                            )}
                                                            {subtask.isCompleted && subtask.completedBy && (
                                                                <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                                    <CheckCircle2 className="h-3 w-3" />
                                                                    Completed by: {subtask.completedBy.name}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    {subtask.isCompleted && subtask.completedAt && (
                                                        <p className="text-xs text-emerald-600 dark:text-emerald-400">
                                                            {format(new Date(subtask.completedAt), 'MMM d, h:mm a')}
                                                        </p>
                                                    )}
                                                    {!subtask.isCompleted && (
                                                        <Badge variant="outline" className="text-xs">
                                                            Pending
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
