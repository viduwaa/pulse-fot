"use client"

import { Calendar, Flag } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { getTaskStatusColor } from "@/lib/types"
import type { KanbanTask, KanbanUserData } from "./types"
import { PRIORITY_STYLES } from "./types"

interface TaskCardProps {
    task: KanbanTask
    onSelect: () => void
}

export function TaskCard({ task, onSelect }: TaskCardProps) {
    const statusColor = getTaskStatusColor(task.dueDate, task.isDelayed, task.status === "completed")

    const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0
    const totalSubtasks = task.subtasks?.length || 0

    return (
        <div
            className="cursor-pointer group bg-card/80 backdrop-blur-sm border border-border/40 rounded-lg p-3.5 hover:bg-card hover:shadow-md hover:border-border/60 transition-all"
            onClick={onSelect}
        >
            {/* Top row: Title + Assignees */}
            <div className="flex items-start gap-2">
                <h4 className="flex-1 font-medium text-sm leading-snug group-hover:text-primary transition-colors line-clamp-2">
                    {task.title}
                </h4>
                {/* Assignees */}
                {task.assignees.length > 0 && (
                    <div className="flex -space-x-1.5 shrink-0">
                        {task.assignees.slice(0, 2).map((assignee) => (
                            <Avatar key={assignee.id} className="w-6 h-6 border-2 border-background">
                                <AvatarFallback className="text-[10px] bg-accent text-accent-foreground font-semibold">
                                    {assignee.name.split(" ").map((n) => n[0]).join("")}
                                </AvatarFallback>
                            </Avatar>
                        ))}
                        {task.assignees.length > 2 && (
                            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium border-2 border-background">
                                +{task.assignees.length - 2}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Subtasks Progress */}
            {totalSubtasks > 0 && (
                <div className="flex items-center gap-2 mt-2.5">
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary/70 rounded-full transition-all"
                            style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
                        />
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">
                        {completedSubtasks}/{totalSubtasks}
                    </span>
                </div>
            )}

            {/* Bottom row: Priority + Due Date + Department */}
            <div className="flex items-center gap-2.5 mt-2.5">
                {/* Priority badge */}
                <div
                    className={cn(
                        "flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold",
                        PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium,
                    )}
                >
                    <Flag className="w-3 h-3" />
                    <span className="capitalize">{task.priority}</span>
                </div>

                {/* Due Date */}
                <div
                    className={cn(
                        "flex items-center gap-1 text-xs font-medium",
                        statusColor === "delayed" && "text-destructive",
                        statusColor === "near-deadline" && "text-warning dark:text-warning-foreground",
                        statusColor === "ongoing" && "text-muted-foreground",
                        statusColor === "completed" && "text-muted-foreground",
                    )}
                >
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                </div>

                {/* Department - right aligned */}
                {task.departmentCode && (
                    <span className="ml-auto text-xs text-muted-foreground font-medium">
                        {task.departmentCode}
                    </span>
                )}
            </div>
        </div>
    )
}

interface UserListItemProps {
    user: KanbanUserData
}

export function UserListItem({ user }: UserListItemProps) {
    return (
        <div className="flex items-center gap-2.5 py-2 px-2.5 rounded-md bg-card/60 hover:bg-card transition-colors">
            <Avatar className="w-7 h-7 border border-border shrink-0">
                <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
                    {user.name.split(" ").map((n) => n[0]).join("")}
                </AvatarFallback>
            </Avatar>
            <span className="flex-1 text-sm font-medium truncate">{user.name}</span>
            <span className="text-xs text-muted-foreground">{user.department}</span>
            <Badge variant="secondary" className="text-xs px-2 py-0.5 shrink-0">
                {user.taskCount}
            </Badge>
        </div>
    )
}
