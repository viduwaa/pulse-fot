"use client"

import {
    Calendar as CalendarIcon,
    Plus,
    Trash2,
    Edit2,
    Check,
    CheckCircle2,
    Loader2,
    User,
    Clock,
    AlertTriangle,
} from "lucide-react"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { getTaskStatusColor } from "@/lib/types"
import type { Subtask } from "@/lib/types"
import type { EditingSubtask } from "./types"

interface User {
    id: string
    first_name: string
    last_name: string
    full_name: string
}

interface TaskSubtasksCardProps {
    subtasks: Subtask[]
    completedSubtasks: number
    users: User[]
    canEditTask: boolean
    currentUserId: string
    currentUserRole: string
    isAddingSubtask: boolean
    newSubtask: string
    newSubtaskDueDate?: Date
    newSubtaskAssignee?: string
    isCreating: boolean
    editingSubtask: EditingSubtask | null
    isUpdating: boolean
    isDeleting: boolean
    onToggleAddSubtask: () => void
    onNewSubtaskChange: (value: string) => void
    onNewSubtaskDueDateChange: (date: Date | undefined) => void
    onNewSubtaskAssigneeChange: (value: string | undefined) => void
    onAddSubtask: () => void
    onCancelAddSubtask: () => void
    onSubtaskComplete: (subtask: Subtask) => void
    onEditSubtaskStart: (subtask: Subtask) => void
    onEditSubtaskChange: (subtask: EditingSubtask) => void
    onSaveSubtaskEdit: () => void
    onCancelSubtaskEdit: () => void
    onDeleteSubtask: (id: string) => void
}

function getSubtaskStatusInfo(subtask: Subtask): { status: string; label: string; color: string } {
    if (!subtask) return { status: "ongoing", label: "", color: "" }

    if (subtask.completed) {
        if (!subtask.dueDate) return { status: "completed", label: "Done", color: "bg-primary text-primary-foreground" }
        const dueDate = new Date(subtask.dueDate)
        const completedDate = subtask.completedAt ? new Date(subtask.completedAt) : new Date()
        if (completedDate > dueDate) return { status: "delayed", label: "Late", color: "bg-destructive text-destructive-foreground" }
        return { status: "completed", label: "Done", color: "bg-primary text-primary-foreground" }
    }

    if (!subtask.dueDate) return { status: "ongoing", label: "", color: "" }

    const statusColor = getTaskStatusColor(subtask.dueDate, false, false)
    if (statusColor === "delayed") return { status: "delayed", label: "Overdue", color: "bg-destructive text-destructive-foreground" }
    if (statusColor === "near-deadline") return { status: "near-deadline", label: "Due Soon", color: "bg-warning text-warning-foreground" }
    return { status: "ongoing", label: "", color: "" }
}

export function TaskSubtasksCard({
    subtasks,
    completedSubtasks,
    users,
    canEditTask,
    currentUserId,
    currentUserRole,
    isAddingSubtask,
    newSubtask,
    newSubtaskDueDate,
    newSubtaskAssignee,
    isCreating,
    editingSubtask,
    isUpdating,
    isDeleting,
    onToggleAddSubtask,
    onNewSubtaskChange,
    onNewSubtaskDueDateChange,
    onNewSubtaskAssigneeChange,
    onAddSubtask,
    onCancelAddSubtask,
    onSubtaskComplete,
    onEditSubtaskStart,
    onEditSubtaskChange,
    onSaveSubtaskEdit,
    onCancelSubtaskEdit,
    onDeleteSubtask,
}: TaskSubtasksCardProps) {
    const isTeamMember = currentUserRole === 'team_member'
    return (
        <Card className="border-2 border-primary/20">
            <CardHeader className="py-4 px-5 bg-primary/5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <CardTitle className="text-lg font-bold">Subtasks</CardTitle>
                        <Badge variant="secondary" className="text-sm font-bold">
                            {completedSubtasks}/{subtasks.length}
                        </Badge>
                    </div>
                    {/* Only show Add Subtask button if user can edit */}
                    {canEditTask && (
                        <Button
                            variant="default"
                            size="sm"
                            onClick={onToggleAddSubtask}
                        >
                            <Plus className="w-4 h-4 mr-1.5" />
                            Add Subtask
                        </Button>
                    )}
                </div>
                {/* Progress bar */}
                <div className="mt-3 h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: subtasks.length > 0 ? `${(completedSubtasks / subtasks.length) * 100}%` : '0%' }}
                    />
                </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
                {isAddingSubtask && (
                    <div className="space-y-3 p-4 bg-muted/50 rounded-xl border border-border animate-in fade-in slide-in-from-top-1">
                        <Input
                            placeholder="What needs to be done?"
                            value={newSubtask}
                            onChange={(e) => onNewSubtaskChange(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && onAddSubtask()}
                            autoFocus
                            className="bg-background text-sm"
                            disabled={isCreating}
                        />
                        <div className="flex flex-wrap items-center gap-2">
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className={cn(
                                            "h-8 text-xs px-3 justify-start font-normal bg-background",
                                            !newSubtaskDueDate && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                                        {newSubtaskDueDate ? format(newSubtaskDueDate, "MMM d, yyyy") : <span>Due date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 z-50" align="start" sideOffset={8}>
                                    <Calendar
                                        mode="single"
                                        selected={newSubtaskDueDate}
                                        onSelect={onNewSubtaskDueDateChange}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>

                            <Select
                                value={newSubtaskAssignee || "unassigned"}
                                onValueChange={(val) => onNewSubtaskAssigneeChange(val === "unassigned" ? undefined : val)}
                            >
                                <SelectTrigger className="h-8 text-xs w-[140px] bg-background">
                                    <SelectValue placeholder="Assignee" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                    {users.map(u => (
                                        <SelectItem key={u.id} value={u.id}>
                                            <div className="flex items-center gap-2">
                                                <Avatar className="w-4 h-4">
                                                    <AvatarFallback className="text-[8px]">{u.first_name[0]}{u.last_name[0]}</AvatarFallback>
                                                </Avatar>
                                                <span>{u.full_name}</span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <div className="ml-auto flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 text-xs"
                                    onClick={onCancelAddSubtask}
                                    disabled={isCreating}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={onAddSubtask}
                                    size="sm"
                                    className="h-8 text-xs"
                                    disabled={!newSubtask.trim() || isCreating}
                                >
                                    {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Add"}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    {subtasks.map((subtask) => {
                        const statusInfo = getSubtaskStatusInfo(subtask)

                        return (
                            <div
                                key={subtask.id}
                                className={cn(
                                    "flex items-start gap-3 p-3 rounded-lg border-2 bg-card transition-all group",
                                    statusInfo.status === "delayed" && !subtask.completed && "border-destructive/50 bg-destructive/5",
                                    statusInfo.status === "near-deadline" && !subtask.completed && "border-warning/50 bg-warning/5",
                                    subtask.completed && "border-primary/30 bg-primary/5",
                                    !subtask.completed && statusInfo.status === "ongoing" && "border-border hover:border-primary/50",
                                    editingSubtask?.id === subtask.id && "ring-2 ring-primary/30"
                                )}
                            >
                                {/* Large Checkbox - Team members can only complete their own assigned subtasks */}
                                {(canEditTask || subtask.assigned_to === currentUserId) ? (
                                    <button
                                        onClick={() => onSubtaskComplete(subtask)}
                                        className={cn(
                                            "mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all",
                                            subtask.completed
                                                ? "bg-primary border-primary text-primary-foreground"
                                                : "border-muted-foreground/40 hover:border-primary hover:bg-primary/10",
                                        )}
                                    >
                                        {subtask.completed && <Check className="w-4 h-4" strokeWidth={3} />}
                                    </button>
                                ) : (
                                    <div
                                        className={cn(
                                            "mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0",
                                            subtask.completed
                                                ? "bg-primary border-primary text-primary-foreground"
                                                : "border-muted-foreground/20",
                                        )}
                                    >
                                        {subtask.completed && <Check className="w-4 h-4" strokeWidth={3} />}
                                    </div>
                                )}

                                {editingSubtask?.id === subtask.id ? (
                                    <div className="flex-1 space-y-2">
                                        <Input
                                            value={editingSubtask.title}
                                            onChange={(e) => onEditSubtaskChange({ ...editingSubtask, title: e.target.value })}
                                            className="h-8 text-sm"
                                            autoFocus
                                        />
                                        <div className="flex items-center gap-2">
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button variant="outline" size="sm" className="h-7 text-xs px-2">
                                                        <CalendarIcon className="mr-1.5 h-3 w-3" />
                                                        {editingSubtask.dueDate ? format(new Date(editingSubtask.dueDate), "MMM d") : "Date"}
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0 z-50" align="start" sideOffset={8}>
                                                    <Calendar
                                                        mode="single"
                                                        selected={editingSubtask.dueDate ? new Date(editingSubtask.dueDate) : undefined}
                                                        onSelect={(date) => onEditSubtaskChange({ ...editingSubtask, dueDate: date?.toISOString() })}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>

                                            <Select
                                                value={editingSubtask.assigned_to || "unassigned"}
                                                onValueChange={(val) => onEditSubtaskChange({ ...editingSubtask, assigned_to: val === "unassigned" ? undefined : val })}
                                            >
                                                <SelectTrigger className="h-7 text-xs w-[110px]">
                                                    <SelectValue placeholder="Assignee" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="unassigned">Unassigned</SelectItem>
                                                    {users.map(u => (
                                                        <SelectItem key={u.id} value={u.id}>{u.full_name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <div className="ml-auto flex items-center gap-1">
                                                <Button size="sm" className="h-7 text-xs" onClick={onSaveSubtaskEdit} disabled={isUpdating}>
                                                    {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                                                </Button>
                                                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={onCancelSubtaskEdit}>
                                                    Cancel
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className={cn(
                                                    "text-sm font-semibold",
                                                    subtask.completed && "line-through text-muted-foreground"
                                                )}>
                                                    {subtask.title}
                                                </p>
                                                {statusInfo.label && (
                                                    <Badge className={cn("text-[10px] px-1.5 py-0 h-4", statusInfo.color)}>
                                                        {statusInfo.status === "delayed" && <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />}
                                                        {statusInfo.status === "near-deadline" && <Clock className="w-2.5 h-2.5 mr-0.5" />}
                                                        {statusInfo.label}
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 mt-1">
                                                {subtask.assignedTo && (
                                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                        <User className="w-3 h-3" />
                                                        <span>{subtask.assignedTo}</span>
                                                    </div>
                                                )}
                                                {subtask.dueDate && !subtask.completed && (
                                                    <div className={cn(
                                                        "flex items-center gap-1 text-xs",
                                                        statusInfo.status === "delayed" ? "text-destructive font-medium" : "text-muted-foreground"
                                                    )}>
                                                        <CalendarIcon className="w-3 h-3" />
                                                        <span>Due: {format(new Date(subtask.dueDate), "MMM d")}</span>
                                                    </div>
                                                )}
                                                {/* Show completed date for completed subtasks */}
                                                {subtask.completed && subtask.completedAt && (
                                                    <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        <span>Completed: {format(new Date(subtask.completedAt), "MMM d, yyyy")}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {/* Edit button - only for users with edit rights */}
                                            {canEditTask && (
                                                <Button variant="ghost" size="icon" className="w-7 h-7" onClick={() => onEditSubtaskStart(subtask)}>
                                                    <Edit2 className="w-3.5 h-3.5" />
                                                </Button>
                                            )}
                                            {/* Delete button - only for users with edit task permission */}
                                            {canEditTask && (
                                                <Button variant="ghost" size="icon" className="w-7 h-7 text-muted-foreground hover:text-destructive" onClick={() => onDeleteSubtask(subtask.id)}>
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </Button>
                                            )}
                                        </div>
                                    </>
                                )
                                }
                            </div>
                        )
                    })}

                    {subtasks.length === 0 && !isAddingSubtask && (
                        <div className="text-center py-8 text-muted-foreground">
                            <p className="text-sm">No subtasks yet</p>
                            <p className="text-xs mt-1">Click "Add Subtask" to create one</p>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card >
    )
}
