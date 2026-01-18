"use client"

import { User } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { TaskCard, UserListItem } from "./KanbanCard"
import type { KanbanTask, KanbanUserData, StatusColumn } from "./types"

// Gradient backgrounds for each column status
const COLUMN_GRADIENTS = {
    delayed: "bg-linear-to-b from-destructive/15 via-destructive/8 to-destructive/3",
    "near-deadline": "bg-linear-to-b from-warning/15 via-warning/8 to-warning/3",
    ongoing: "bg-linear-to-b from-success/15 via-success/8 to-success/3",
    completed: "bg-linear-to-b from-primary/15 via-primary/8 to-primary/3",
} as const

const COLUMN_BORDERS = {
    delayed: "border-destructive/30",
    "near-deadline": "border-warning/30",
    ongoing: "border-success/30",
    completed: "border-primary/30",
} as const

interface TaskColumnProps {
    column: StatusColumn
    tasks: KanbanTask[]
    onTaskSelect: (taskId: string) => void
}

export function TaskColumn({ column, tasks, onTaskSelect }: TaskColumnProps) {
    return (
        <div className="shrink-0 w-80">
            {/* Column Header */}
            <div className="flex items-center gap-2.5 mb-3 px-1">
                <div className={cn("w-3 h-3 rounded-full", column.dotColor)} />
                <h3 className="font-semibold text-sm flex-1">{column.title}</h3>
                <Badge
                    variant="outline"
                    className={cn("text-xs font-bold px-2.5 py-0.5", COLUMN_BORDERS[column.id as keyof typeof COLUMN_BORDERS])}
                >
                    {tasks.length}
                </Badge>
            </div>

            {/* Column Content */}
            <div
                className={cn(
                    "space-y-2.5 min-h-[450px] p-3 rounded-xl border",
                    COLUMN_GRADIENTS[column.id as keyof typeof COLUMN_GRADIENTS],
                    COLUMN_BORDERS[column.id as keyof typeof COLUMN_BORDERS],
                )}
            >
                {tasks.map((task) => (
                    <TaskCard key={task.id} task={task} onSelect={() => onTaskSelect(task.id)} />
                ))}

                {tasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground/60">
                        <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-3", column.color + "/20")}>
                            <div className={cn("w-4 h-4 rounded-full opacity-60", column.dotColor)} />
                        </div>
                        <p className="text-sm font-medium">No tasks</p>
                    </div>
                )}
            </div>
        </div>
    )
}

interface UserColumnProps {
    column: StatusColumn
    users: KanbanUserData[]
}

export function UserColumn({ column, users }: UserColumnProps) {
    return (
        <div className="shrink-0 w-80">
            {/* Column Header */}
            <div className="flex items-center gap-2.5 mb-3 px-1">
                <div className={cn("w-3 h-3 rounded-full", column.dotColor)} />
                <h3 className="font-semibold text-sm flex-1">{column.title}</h3>
                <Badge
                    variant="outline"
                    className={cn("text-xs font-bold px-2.5 py-0.5", COLUMN_BORDERS[column.id as keyof typeof COLUMN_BORDERS])}
                >
                    {users.length}
                </Badge>
            </div>

            {/* Column Content */}
            <div
                className={cn(
                    "flex flex-col gap-2 min-h-[450px] p-3 rounded-xl border",
                    COLUMN_GRADIENTS[column.id as keyof typeof COLUMN_GRADIENTS],
                    COLUMN_BORDERS[column.id as keyof typeof COLUMN_BORDERS],
                )}
            >
                {users.map((user) => (
                    <UserListItem key={user.id} user={user} />
                ))}

                {users.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground/60">
                        <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-3", column.color + "/20")}>
                            <User className="w-5 h-5 opacity-60" />
                        </div>
                        <p className="text-sm font-medium">No users</p>
                    </div>
                )}
            </div>
        </div>
    )
}
