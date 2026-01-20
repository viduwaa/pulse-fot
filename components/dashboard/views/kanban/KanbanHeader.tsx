"use client"

import { ListTodo, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { STATUS_COLUMNS, type KanbanViewMode, type StatusColumnId } from "./types"
import type { UserRole } from "@/lib/types"

interface KanbanHeaderProps {
    viewMode: KanbanViewMode
    setViewMode: (mode: KanbanViewMode) => void
    roleDescription: string
    getColumnTaskCount: (columnId: StatusColumnId) => number
    userRole?: UserRole
}

export function KanbanHeader({ viewMode, setViewMode, roleDescription, getColumnTaskCount, userRole = 'super_admin' }: KanbanHeaderProps) {
    const showUserViewToggle = userRole !== 'team_member' && userRole !== 'project_leader'
    return (
        <div className="shrink-0 px-6 py-5 border-b border-border bg-background">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Task Board</h1>
                    <p className="text-muted-foreground text-sm mt-1">{roleDescription}</p>
                </div>

                {/* View Mode Toggle - Only show for admins */}
                {showUserViewToggle && (
                    <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
                        <Button
                            variant={viewMode === "tasks" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setViewMode("tasks")}
                            className="gap-2"
                        >
                            <ListTodo className="w-4 h-4" />
                            Tasks
                        </Button>
                        <Button
                            variant={viewMode === "users" ? "default" : "ghost"}
                            size="sm"
                            onClick={() => setViewMode("users")}
                            className="gap-2"
                        >
                            <Users className="w-4 h-4" />
                            Users
                        </Button>
                    </div>
                )}
            </div>

            {/* Status Legend */}
            <div className="flex items-center gap-5 mt-4">
                {Object.values(STATUS_COLUMNS).map((col) => (
                    <div key={col.id} className="flex items-center gap-2">
                        <div className={cn("w-3 h-3 rounded-full", col.dotColor)} />
                        <span className="text-sm font-medium">{col.title}</span>
                        <span className="text-xs text-muted-foreground">({getColumnTaskCount(col.id as StatusColumnId)})</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
