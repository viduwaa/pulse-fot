"use client"

import { useState, useMemo } from "react"
import {
  Search,
  Filter,
  Calendar,
  Plus,
  Building2,
  Tag,
  AlertCircle,
  CheckCircle2,
  Circle,
  Timer,
  Loader2,
  ListTodo,
  MoreHorizontal,
  Users,
  ClipboardList,
  Clock,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"
import { type UserRole, type Department } from "@/lib/access"
import { getDepartmentInfo } from "@/lib/types/department"
import { getTaskStatusColor } from "@/lib/types/task"
import { format, isAfter } from "date-fns"
import { useTasks } from "@/lib/hooks/api"
import { useQueryClient } from "@tanstack/react-query"
import { RefreshButton } from "@/components/ui/refresh-button"

interface TasksViewProps {
  onTaskSelect: (taskId: string) => void
  currentUserRole?: UserRole
}

interface TaskData {
  id: string
  title: string
  description?: string
  status: string
  priority: string
  due_date: string
  department?: { id: string; code: string; name: string }
  category?: { id: string; name: string; color?: string }
  team?: { id: string; name: string }
  created_by_user?: { id: string; first_name: string; last_name: string; avatar_url?: string }
  assignees?: Array<{
    id: string
    user: { id: string; first_name: string; last_name: string; avatar_url?: string }
  }>
  subtasks?: Array<{ id: string; is_completed: boolean }>
}

export function TasksView({ onTaskSelect, currentUserRole = "admin" }: TasksViewProps) {
  const { data: tasks = [], isLoading, error: tasksError, refetch, isFetching } = useTasks()
  const queryClient = useQueryClient()
  const error = tasksError ? (tasksError instanceof Error ? tasksError.message : 'An error occurred') : null

  const [activeTab, setActiveTab] = useState<"ongoing" | "completed">("ongoing")
  const [searchQuery, setSearchQuery] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Transform and filter tasks
  const processedTasks = useMemo(() => {
    return (tasks as TaskData[]).map(t => {
      const subtaskCount = t.subtasks?.length || 0
      const completedSubtasks = t.subtasks?.filter(s => s.is_completed).length || 0
      const isDelayed = t.status === 'delayed' || (t.status !== 'completed' && isAfter(new Date(), new Date(t.due_date)))

      return {
        ...t,
        subtaskCount,
        completedSubtasks,
        isDelayed,
        deadlineDate: new Date(t.due_date),
        formattedDeadline: format(new Date(t.due_date), "MMM d, yyyy"),
      }
    })
  }, [tasks])

  // Calculate stats
  const totalTasks = processedTasks.length
  const ongoingCount = processedTasks.filter(t => t.status !== "completed").length
  const completedCount = processedTasks.filter(t => t.status === "completed").length
  const overdueCount = processedTasks.filter(t => t.isDelayed && t.status !== "completed").length

  // Filter by tab
  const tabFilteredTasks = useMemo(() => {
    return processedTasks.filter(task => {
      if (activeTab === "completed") {
        return task.status === "completed"
      }
      return task.status !== "completed"
    })
  }, [processedTasks, activeTab])

  // Apply search and filters
  const filteredTasks = useMemo(() => {
    return tabFilteredTasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
      const matchesDepartment = departmentFilter === "all" || task.department?.code === departmentFilter
      const matchesCategory = categoryFilter === "all" || task.category?.name === categoryFilter
      return matchesSearch && matchesDepartment && matchesCategory
    })
  }, [tabFilteredTasks, searchQuery, departmentFilter, categoryFilter])

  // Sort tasks: delayed first, then by deadline
  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      if (a.isDelayed && !b.isDelayed) return -1
      if (!a.isDelayed && b.isDelayed) return 1
      return a.deadlineDate.getTime() - b.deadlineDate.getTime()
    })
  }, [filteredTasks])

  const getStatusIcon = (task: typeof sortedTasks[0]) => {
    const statusColor = getTaskStatusColor(
      task.deadlineDate,
      task.isDelayed,
      task.status === "completed"
    )

    switch (statusColor) {
      case "delayed": return <AlertCircle className="w-4 h-4 text-destructive" />
      case "near-deadline": return <Timer className="w-4 h-4 text-warning" />
      case "ongoing": return <Circle className="w-4 h-4 text-primary" />
      case "completed": return <CheckCircle2 className="w-4 h-4 text-success" />
      default: return <Circle className="w-4 h-4 text-muted-foreground" />
    }
  }

  const getRowStyle = (task: typeof sortedTasks[0]) => {
    const statusColor = getTaskStatusColor(
      task.deadlineDate,
      task.isDelayed,
      task.status === "completed"
    )

    switch (statusColor) {
      case "delayed": return "border-l-destructive bg-destructive/5 hover:bg-destructive/10"
      case "near-deadline": return "border-l-warning bg-warning/5 hover:bg-warning/10"
      case "ongoing": return "border-l-primary bg-primary/5 hover:bg-primary/10"
      case "completed": return "border-l-success bg-success/5 hover:bg-success/10"
      default: return "border-l-muted hover:bg-muted/50"
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-24 space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Loading tasks...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-destructive" />
            <div>
              <h3 className="text-lg font-bold text-destructive">Error Loading Tasks</h3>
              <p className="text-muted-foreground">{error}</p>
            </div>
            <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ['tasks'] })}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="shrink-0 p-6 border-b border-border bg-background">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold">Task Management</h1>
            <p className="text-muted-foreground text-sm">
              Manage and track all tasks efficiently
            </p>
          </div>
          <div className="flex items-center gap-2">
            <RefreshButton
              onRefresh={() => { refetch() }}
              isRefreshing={isFetching}
              tooltip="Refresh tasks"
            />
            {["admin", "super_admin", "project_leader"].includes(currentUserRole) && (
              <Button onClick={() => setIsCreateModalOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                New Task
              </Button>
            )}
          </div>
        </div>

        {/* Stats Tiles */}
        <div className="grid grid-cols-4 gap-4 mb-5 stagger-grid">
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <ClipboardList className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalTasks}</p>
                <p className="text-xs text-muted-foreground">Total Tasks</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <ListTodo className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{ongoingCount}</p>
                <p className="text-xs text-muted-foreground">Ongoing</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-destructive/10">
                <Clock className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{overdueCount}</p>
                <p className="text-xs text-muted-foreground">Overdue</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedCount}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Legend */}
        <div className="flex items-center gap-6 mb-4 text-sm">
          <span className="text-muted-foreground font-medium">Status:</span>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-sm bg-red-500" />
            <span className="text-foreground">Delayed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-sm bg-orange-500" />
            <span className="text-foreground">Near Deadline</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-sm bg-emerald-500" />
            <span className="text-foreground">Ongoing</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-sm bg-slate-500" />
            <span className="text-foreground">Completed</span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "ongoing" | "completed")}>
          <TabsList className="grid w-full max-w-sm grid-cols-2">
            <TabsTrigger value="ongoing" className="gap-2">
              <ListTodo className="w-4 h-4" />
              Ongoing
              <Badge variant="secondary" className="ml-1 text-xs">{ongoingCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="completed" className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Completed
              <Badge variant="secondary" className="ml-1 text-xs">{completedCount}</Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Filters */}
      <div className="shrink-0 px-6 py-3 border-b border-border bg-muted/30">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              className="pl-10 h-9 bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger className="w-[130px] h-9 bg-background">
                <Building2 className="w-3 h-3 mr-1" />
                <SelectValue placeholder="Dept" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Depts</SelectItem>
                <SelectItem value="ITT">ITT</SelectItem>
                <SelectItem value="BPT">BPT</SelectItem>
                <SelectItem value="MTT">MTT</SelectItem>
                <SelectItem value="EET">EET</SelectItem>
                <SelectItem value="FDT">FDT</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[130px] h-9 bg-background">
                <Tag className="w-3 h-3 mr-1" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Academic">Academic</SelectItem>
                <SelectItem value="Administrative">Administrative</SelectItem>
                <SelectItem value="Research">Research</SelectItem>
                <SelectItem value="Event">Event</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Badge variant="outline" className="text-xs ml-auto">
            {sortedTasks.length} tasks
          </Badge>
        </div>
      </div>

      {/* Task List - Table Header */}
      <div className="shrink-0 px-6 py-2 border-b border-border bg-muted/20">
        <div className="grid grid-cols-12 gap-4 text-xs font-medium text-muted-foreground">
          <div className="col-span-1"></div>
          <div className="col-span-4">Task</div>
          <div className="col-span-1">Dept</div>
          <div className="col-span-2">Deadline</div>
          <div className="col-span-1">Subtasks</div>
          <div className="col-span-1">Creator</div>
          <div className="col-span-1">Assignees</div>
          <div className="col-span-1"></div>
        </div>
      </div>

      {/* Task List - Rows */}
      <div className="flex-1 overflow-auto">
        {sortedTasks.length > 0 ? (
          <div key={activeTab} className="divide-y divide-border/50 stagger-rows">
            {sortedTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onTaskSelect(task.id)}
                className={cn(
                  "group grid grid-cols-12 gap-4 px-6 py-3.5 border-l-4 cursor-pointer items-center",
                  "transition-all duration-150 hover:translate-x-1",
                  getRowStyle(task)
                )}
              >
                {/* Status Icon */}
                <div className="col-span-1 flex justify-center">
                  {getStatusIcon(task)}
                </div>

                {/* Task Title + Progress */}
                <div className="col-span-4 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">{task.title}</span>
                    {task.isDelayed && (
                      <Badge variant="destructive" className="text-[10px] px-1.5 py-0 shrink-0">
                        Overdue
                      </Badge>
                    )}
                  </div>
                  {task.subtaskCount > 0 && (
                    <div className="flex items-center gap-2 mt-1.5">
                      <Progress
                        value={(task.completedSubtasks / task.subtaskCount) * 100}
                        className="h-1.5 w-20"
                      />
                      <span className="text-[10px] text-muted-foreground">
                        {Math.round((task.completedSubtasks / task.subtaskCount) * 100)}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Department */}
                <div className="col-span-1">
                  <Badge
                    variant="outline"
                    className="text-[10px] font-normal"
                    style={{
                      borderLeftWidth: "3px",
                      borderLeftColor: getDepartmentInfo(task.department?.code as Department)?.color || "#6b7280"
                    }}
                  >
                    {task.department?.code || "—"}
                  </Badge>
                </div>

                {/* Deadline */}
                <div className="col-span-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{task.formattedDeadline}</span>
                    </div>
                    {task.team && (
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3 h-3 text-indigo-500" />
                        <span className="text-[10px] font-medium text-indigo-500 truncate max-w-[100px]">
                          {task.team.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Subtasks Count */}
                <div className="col-span-1">
                  <span className="text-sm text-muted-foreground">
                    {task.completedSubtasks}/{task.subtaskCount}
                  </span>
                </div>

                {/* Creator */}
                <div className="col-span-1 flex justify-center">
                  {task.created_by_user && (
                    <Avatar className="w-7 h-7 border border-border" title={task.created_by_user.first_name}>
                      {task.created_by_user.avatar_url && (
                        <AvatarImage src={task.created_by_user.avatar_url} />
                      )}
                      <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                        {task.created_by_user.first_name[0]}{task.created_by_user.last_name?.[0] || ""}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>

                {/* Assignees */}
                <div className="col-span-1 flex justify-center">
                  {task.assignees && task.assignees.length > 0 ? (
                    <div className="flex -space-x-2">
                      {task.assignees.slice(0, 3).map((a) => (
                        <Avatar
                          key={a.id}
                          className="w-7 h-7 border-2 border-background"
                          title={`${a.user.first_name} ${a.user.last_name}`}
                        >
                          {a.user.avatar_url && (
                            <AvatarImage src={a.user.avatar_url} />
                          )}
                          <AvatarFallback className="text-[10px] bg-accent">
                            {a.user.first_name[0]}{a.user.last_name?.[0] || ""}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                      {task.assignees.length > 3 && (
                        <div className="w-7 h-7 rounded-full bg-muted border-2 border-background flex items-center justify-center">
                          <span className="text-[10px] text-muted-foreground">
                            +{task.assignees.length - 3}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-muted/50 flex items-center justify-center">
                      <Users className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="col-span-1 flex justify-end">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onTaskSelect(task.id)}>
                        View Details
                      </DropdownMenuItem>
                      {["admin", "super_admin", "project_leader"].includes(currentUserRole) && (
                        <>
                          <DropdownMenuItem>Edit Task</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-1">No tasks found</h3>
            <p className="text-sm text-muted-foreground">
              {activeTab === "completed"
                ? "No completed tasks yet"
                : "Try adjusting your filters"}
            </p>
          </div>
        )}
      </div>

      {/* Create Task Modal */}
      <CreateTaskModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
      />
    </div>
  )
}
