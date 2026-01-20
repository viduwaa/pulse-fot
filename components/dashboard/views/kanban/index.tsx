"use client"

import { useState, useMemo } from "react"
import { Loader2 } from "lucide-react"
import { useTasks } from "@/lib/hooks/api/use-tasks"
import { ROLE_INFO, getTaskStatusColor, type UserRole, type Department } from "@/lib/types"
import { KanbanHeader } from "./KanbanHeader"
import { KanbanBoard } from "./KanbanBoard"
import type { KanbanViewProps, KanbanTask, KanbanUserData, StatusColumnId, KanbanViewMode } from "./types"

export function KanbanView({
    onTaskSelect,
    userRole = "super_admin",
    userDepartment = "ITT",
    userId = "",
}: KanbanViewProps) {
    const [viewMode, setViewMode] = useState<KanbanViewMode>("tasks")

    const roleInfo = ROLE_INFO[userRole]

    // Fetch tasks from backend
    const { data: rawTasks, isLoading, error } = useTasks()

    // Transform API tasks to KanbanTask format
    const tasks: KanbanTask[] = useMemo(() => {
        if (!rawTasks) return []

        return rawTasks.map((task) => ({
            id: task.id,
            title: task.title,
            description: task.description || "",
            priority: task.priority as KanbanTask["priority"],
            status: task.status,
            dueDate: task.due_date,
            department: task.department?.name,
            departmentCode: task.department?.code,
            categoryName: task.category?.name,
            labels: [], // Labels not returned from API currently
            isDelayed: Boolean(task.status === "delayed" || (task.due_date && new Date(task.due_date) < new Date() && task.status !== "completed")),
            delayCount: 0,
            assignees: task.assignees?.map((a) => ({
                id: a.user?.id || a.id,
                name: a.user ? `${a.user.first_name} ${a.user.last_name}` : "Unknown",
                avatarUrl: a.user?.avatar_url,
            })) || [],
            subtasks: [], // Subtasks can be added if API provides them
        }))
    }, [rawTasks])

    // Get role-based description
    const roleDescription = useMemo(() => {
        if (roleInfo.isSuperAdmin) return "Viewing all tasks across departments"
        if (roleInfo.isAdmin && !roleInfo.isSuperAdmin) return `Viewing ${userDepartment} department tasks`
        if (roleInfo.isProjectLeader) return "Viewing your project tasks"
        if (roleInfo.isTeamMember) return "Viewing your assigned tasks"
        return "Viewing tasks"
    }, [roleInfo, userDepartment])

    // Group tasks by status column
    const tasksByStatus = useMemo(() => {
        const result: Record<StatusColumnId, KanbanTask[]> = {
            delayed: [],
            "near-deadline": [],
            ongoing: [],
            completed: [],
        }

        tasks.forEach((task) => {
            const statusColor = getTaskStatusColor(task.dueDate, task.isDelayed, task.status === "completed")
            if (result[statusColor]) {
                result[statusColor].push(task)
            }
        })

        return result
    }, [tasks])

    // Group users by their task status for "Users" view mode
    const usersByStatus = useMemo(() => {
        const result: Record<StatusColumnId, KanbanUserData[]> = {
            delayed: [],
            "near-deadline": [],
            ongoing: [],
            completed: [],
        }

        // Build a map of users and their task counts per status
        const userTaskCounts: Record<string, Record<StatusColumnId, { count: number; user: KanbanUserData }>> = {}

        tasks.forEach((task) => {
            const statusColor = getTaskStatusColor(task.dueDate, task.isDelayed, task.status === "completed")

            task.assignees.forEach((assignee) => {
                if (!userTaskCounts[assignee.id]) {
                    userTaskCounts[assignee.id] = {
                        delayed: { count: 0, user: { id: assignee.id, name: assignee.name, email: "", department: task.departmentCode || "", role: "team_member", taskCount: 0 } },
                        "near-deadline": { count: 0, user: { id: assignee.id, name: assignee.name, email: "", department: task.departmentCode || "", role: "team_member", taskCount: 0 } },
                        ongoing: { count: 0, user: { id: assignee.id, name: assignee.name, email: "", department: task.departmentCode || "", role: "team_member", taskCount: 0 } },
                        completed: { count: 0, user: { id: assignee.id, name: assignee.name, email: "", department: task.departmentCode || "", role: "team_member", taskCount: 0 } },
                    }
                }
                userTaskCounts[assignee.id][statusColor].count++
            })
        })

        // Populate result with users who have tasks in each status
        Object.entries(userTaskCounts).forEach(([userId, statuses]) => {
            Object.entries(statuses).forEach(([status, data]) => {
                if (data.count > 0) {
                    result[status as StatusColumnId].push({
                        ...data.user,
                        taskCount: data.count,
                    })
                }
            })
        })

        return result
    }, [tasks])

    // Get task count for a specific column
    const getColumnTaskCount = (columnId: StatusColumnId): number => {
        return tasksByStatus[columnId]?.length || 0
    }

    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">Loading tasks...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="h-full flex items-center justify-center bg-background">
                <div className="text-center">
                    <p className="text-destructive font-medium">Failed to load tasks</p>
                    <p className="text-sm text-muted-foreground mt-1">Please try again later</p>
                </div>
            </div>
        )
    }

    return (
        <div className="h-full flex flex-col bg-background">
            <KanbanHeader
                viewMode={viewMode}
                setViewMode={setViewMode}
                roleDescription={roleDescription}
                getColumnTaskCount={getColumnTaskCount}
                userRole={userRole}
            />

            {/* Content */}
            <div className="flex-1 overflow-auto p-6 bg-muted/30">
                <KanbanBoard
                    viewMode={viewMode}
                    tasksByStatus={tasksByStatus}
                    usersByStatus={usersByStatus}
                    onTaskSelect={onTaskSelect}
                />
            </div>
        </div>
    )
}
