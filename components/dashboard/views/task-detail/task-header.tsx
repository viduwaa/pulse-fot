import {
    ArrowLeft,
    AlertCircle,
    Clock,
    CheckCircle2,
    Loader2,
    Zap,
    Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshButton } from "@/components/ui/refresh-button"
import { cn } from "@/lib/utils"
import { priorityColors } from "./types"

// Status-based header gradient backgrounds
const STATUS_HEADER_STYLES = {
    delayed: "bg-gradient-to-r from-red-500/15 via-red-500/8 to-transparent border-b-red-500/40",
    "near-deadline": "bg-gradient-to-r from-amber-500/15 via-amber-500/8 to-transparent border-b-amber-500/40",
    ongoing: "bg-gradient-to-r from-emerald-500/15 via-emerald-500/8 to-transparent border-b-emerald-500/40",
    completed: "bg-gradient-to-r from-blue-500/15 via-blue-500/8 to-transparent border-b-blue-500/40",
} as const

// Status badge styles matching the header
const STATUS_BADGE_STYLES = {
    delayed: {
        className: "bg-red-500/15 text-red-600 border-red-500/30 dark:text-red-400",
        label: "Delayed",
        icon: AlertCircle,
    },
    "near-deadline": {
        className: "bg-amber-500/15 text-amber-600 border-amber-500/30 dark:text-amber-400",
        label: "Due Soon",
        icon: Clock,
    },
    ongoing: {
        className: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
        label: "In Progress",
        icon: Zap,
    },
    completed: {
        className: "bg-blue-500/15 text-blue-600 border-blue-500/30 dark:text-blue-400",
        label: "Completed",
        icon: CheckCircle2,
    },
} as const

interface TaskHeaderProps {
    task: {
        title: string
        priority: string
        category?: { name: string } | null
        is_delayed?: boolean
        status?: string
        due_date?: string
        team?: { name: string } | null
        created_by_user?: { full_name: string } | null
        created_at: string
    }
    hasDelayedSubtask: boolean
    taskStatusColor: "delayed" | "near-deadline" | "ongoing" | "completed"
    isUpdating: boolean
    canEditTask: boolean
    onBack: () => void
    onRefresh: () => void
    isRefreshing: boolean
}

export function TaskHeader({
    task,
    hasDelayedSubtask,
    taskStatusColor,
    isUpdating,
    canEditTask,
    onBack,
    onRefresh,
    isRefreshing,
}: TaskHeaderProps) {
    const headerStyle = STATUS_HEADER_STYLES[taskStatusColor] || STATUS_HEADER_STYLES.ongoing
    const statusBadge = STATUS_BADGE_STYLES[taskStatusColor] || STATUS_BADGE_STYLES.ongoing
    const StatusIcon = statusBadge.icon

    return (
        <div className={cn("shrink-0 p-5 border-b-2 bg-background", headerStyle)}>
            <div className="flex items-start gap-3">
                <Button variant="ghost" size="icon" onClick={onBack} className="mt-0.5 shrink-0">
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <h1 className="text-xl font-bold">{task.title}</h1>
                        {isUpdating && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                        <Badge className={cn(priorityColors[task.priority], "capitalize text-xs")}>
                            {task.priority}
                        </Badge>
                        <Badge variant="outline" className="capitalize text-xs">
                            {task.category?.name || 'Uncategorized'}
                        </Badge>
                        <Badge variant="outline" className={cn("text-xs font-medium", statusBadge.className)}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusBadge.label}
                        </Badge>
                        {task.team && (
                            <Badge variant="outline" className="text-xs bg-indigo-500/5 text-indigo-500 border-indigo-500/20">
                                <Users className="w-3 h-3 mr-1 text-indigo-500" />
                                {task.team.name}
                            </Badge>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">
                        Created by {task.created_by_user?.full_name || 'Unknown'} • {new Date(task.created_at).toLocaleDateString()}
                    </p>
                </div>
                <RefreshButton
                    onRefresh={onRefresh}
                    isRefreshing={isRefreshing}
                    tooltip="Refresh task data"
                    size="md"
                />
            </div>
        </div>
    )
}
