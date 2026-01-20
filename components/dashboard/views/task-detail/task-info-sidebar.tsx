"use client"

import {
    Calendar as CalendarIcon,
    Plus,
    X,
    Building2,
    Loader2,
    Crown,
    User,
} from "lucide-react"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface UserInfo {
    id: string
    first_name: string
    last_name: string
    full_name: string
}

interface Assignee {
    id: string
    user: {
        id: string
        full_name: string
    }
}

interface TaskInfoSidebarProps {
    task: {
        id: string
        status: string
        priority: string
        due_date: string
        department?: { name: string; code: string } | null
        assignees?: Assignee[]
        labels?: string[]
        progress_percentage: number
        created_by_user?: { id: string; full_name: string } | null
    }
    taskId: string | null
    users: UserInfo[]
    completedSubtasks: number
    totalSubtasks: number
    canEditTask: boolean
    canEditTaskFully: boolean  // For due date, priority, assignees (excludes project leaders)
    currentUserRole: string
    isUpdating: boolean
    onStatusChange: (status: string) => void
    onPriorityChange: (priority: string) => void
    onDueDateChange: (date: Date) => void
    onAssignUser: (userId: string) => void
    onUnassignUser: (userId: string) => void
}

export function TaskInfoSidebar({
    task,
    taskId,
    users,
    completedSubtasks,
    totalSubtasks,
    canEditTask,
    canEditTaskFully,
    currentUserRole,
    isUpdating,
    onStatusChange,
    onPriorityChange,
    onDueDateChange,
    onAssignUser,
    onUnassignUser,
}: TaskInfoSidebarProps) {
    const isTeamMember = currentUserRole === 'team_member'
    return (
        <div className="w-80 border-l border-border p-4 space-y-5 overflow-auto bg-muted/5">
            {/* Status - Team members cannot change status directly */}
            <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Status</Label>
                <div className="relative">
                    <Select
                        defaultValue={task.status}
                        onValueChange={onStatusChange}
                        disabled={isUpdating || isTeamMember}
                    >
                        <SelectTrigger className="mt-2 bg-background border-border/50">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="pending">To Do</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="in_review">In Review</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                    {isUpdating && (
                        <div className="absolute right-10 top-1/2 -translate-y-1/2">
                            <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
                        </div>
                    )}
                </div>
            </div>

            {/* Department */}
            {task.department && (
                <div>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Department</Label>
                    <div className="flex items-center gap-2 mt-2 p-2 bg-background border border-border/50 rounded-md">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{task.department.name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase">{task.department.code}</p>
                        </div>
                    </div>
                </div>
            )}

            <Separator className="opacity-50" />

            {/* Due Date - Only full editors can change (not project leaders) */}
            <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Due Date</Label>
                {canEditTaskFully ? (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full mt-2 justify-start text-left font-normal border-border/50",
                                    !task.due_date && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {task.due_date ? format(new Date(task.due_date), "PPP") : <span>Pick a date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 z-50" align="start" sideOffset={8}>
                            <Calendar
                                mode="single"
                                selected={task.due_date ? new Date(task.due_date) : undefined}
                                onSelect={(date) => {
                                    if (date) onDueDateChange(date)
                                }}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                ) : (
                    <div className="mt-2 flex items-center gap-2 p-2 px-3 bg-background border border-border/50 rounded-md">
                        <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{task.due_date ? format(new Date(task.due_date), "PPP") : "No due date"}</span>
                    </div>
                )}
            </div>

            {/* Priority - Only full editors and admins can change (not project leaders or team members) */}
            <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Priority</Label>
                <Select
                    defaultValue={task.priority}
                    onValueChange={onPriorityChange}
                    disabled={isUpdating || !canEditTaskFully}
                >
                    <SelectTrigger className="mt-2 bg-background border-border/50">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <Separator className="opacity-50" />

            {/* Delegation Chain: Creator → Assignees */}
            <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Delegation Chain</Label>
                <div className="mt-3 space-y-3">
                    {/* Task Creator */}
                    {task.created_by_user && (
                        <div className="flex items-center gap-2 p-2 bg-primary/5 border border-primary/20 rounded-lg">
                            <Avatar className="w-7 h-7 border-2 border-primary/30">
                                <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-bold">
                                    {task.created_by_user.full_name
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold truncate">{task.created_by_user.full_name}</p>
                            </div>
                            <Badge className="text-[9px] px-1.5 py-0 h-4 bg-primary text-primary-foreground">
                                <Crown className="w-2.5 h-2.5 mr-0.5" />
                                Creator
                            </Badge>
                        </div>
                    )}

                    {/* Arrow connector */}
                    {task.created_by_user && (task.assignees || []).length > 0 && (
                        <div className="flex justify-center">
                            <div className="w-px h-3 bg-border" />
                        </div>
                    )}

                    {/* Assignees - Project leaders CAN manage assignees (their main role) */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Assignees</span>
                            {canEditTask && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-5 w-5 rounded-full hover:bg-primary/10 hover:text-primary">
                                            <Plus className="w-3 h-3" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56 max-h-64 overflow-auto scrollbar-thin">
                                        {users
                                            .filter(u => !(task.assignees || []).some(a => a.user.id === u.id))
                                            .map(user => (
                                                <DropdownMenuItem
                                                    key={user.id}
                                                    onClick={() => onAssignUser(user.id)}
                                                >
                                                    <Avatar className="w-5 h-5 mr-2">
                                                        <AvatarFallback className="text-[10px]">{user.first_name[0]}{user.last_name[0]}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="text-xs">{user.full_name}</span>
                                                </DropdownMenuItem>
                                            ))}
                                        {users.filter(u => !(task.assignees || []).some(a => a.user.id === u.id)).length === 0 && (
                                            <p className="p-2 text-xs text-muted-foreground text-center">No more users available</p>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            {(task.assignees || []).map((assignee) => (
                                <div key={assignee.id} className="flex items-center justify-between p-1.5 hover:bg-muted/50 rounded-lg transition-colors group">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Avatar className="w-6 h-6">
                                            <AvatarFallback className="text-[10px]">
                                                {assignee.user.full_name
                                                    .split(" ")
                                                    .map((n) => n[0])
                                                    .join("")}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-xs font-medium truncate">{assignee.user.full_name}</span>
                                        <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                                            <User className="w-2 h-2 mr-0.5" />
                                            Assignee
                                        </Badge>
                                    </div>
                                    {canEditTask && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-5 w-5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                                            onClick={() => onUnassignUser(assignee.user.id)}
                                        >
                                            <X className="w-3 h-3" />
                                        </Button>
                                    )}
                                </div>
                            ))}
                            {(task.assignees || []).length === 0 && (
                                <p className="text-xs text-muted-foreground italic pl-1.5">No assignees yet</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Separator className="opacity-50" />

            {/* Progress */}
            <div>
                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Overall Progress</Label>
                <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium">
                        <span>{task.progress_percentage}%</span>
                        <span className="text-muted-foreground">{completedSubtasks}/{totalSubtasks} subtasks</span>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary transition-all duration-500 ease-out"
                            style={{ width: `${task.progress_percentage}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
