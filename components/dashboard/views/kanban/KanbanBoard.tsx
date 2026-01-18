"use client"

import { TaskColumn, UserColumn } from "./KanbanColumn"
import { STATUS_COLUMNS, type KanbanTask, type KanbanUserData, type StatusColumnId } from "./types"

interface KanbanBoardProps {
    viewMode: "tasks" | "users"
    tasksByStatus: Record<StatusColumnId, KanbanTask[]>
    usersByStatus: Record<StatusColumnId, KanbanUserData[]>
    onTaskSelect: (taskId: string) => void
}

export function KanbanBoard({ viewMode, tasksByStatus, usersByStatus, onTaskSelect }: KanbanBoardProps) {
    return (
        <div className="flex gap-6 min-w-max">
            {Object.values(STATUS_COLUMNS).map((column) => (
                viewMode === "tasks" ? (
                    <TaskColumn
                        key={column.id}
                        column={column}
                        tasks={tasksByStatus[column.id as StatusColumnId] || []}
                        onTaskSelect={onTaskSelect}
                    />
                ) : (
                    <UserColumn
                        key={column.id}
                        column={column}
                        users={usersByStatus[column.id as StatusColumnId] || []}
                    />
                )
            ))}
        </div>
    )
}
