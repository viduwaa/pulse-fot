"use client"

import { useState, useMemo } from "react"
import {
  Search,
  Filter,
  Calendar,
  Clock,
  ArrowUpDown,
  MoreHorizontal,
  Plus,
  Building2,
  Tag,
  User,
  AlertCircle,
  CheckCircle2,
  Circle,
  Timer,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { CreateTaskModal } from "@/components/dashboard/shared/create-task-modal"
import { TaskStatusLegend, type TaskCardData } from "@/components/dashboard/shared/task-card"
import { type Department, getDepartmentInfo, getTaskStatusColor } from "@/lib/types"
import { Separator } from "@/components/ui/separator"

interface TasksViewProps {
  onTaskSelect: (taskId: string) => void
  userRole?: "admin" | "team-member"
}

const allTasks: TaskCardData[] = [
  {
    id: "1",
    title: "Final Year Research Evaluation",
    department: "IT" as Department,
    category: "Academic",
    priority: "critical",
    status: "in-progress",
    dueDate: "Dec 10, 2025",
    deadlineDate: new Date("2025-12-10"),
    assignee: { name: "Dr. Perera", avatar: "DP" },
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "2",
    title: "Semester 1 Paper Marking - CS301",
    department: "IT" as Department,
    category: "Academic",
    priority: "high",
    status: "delayed",
    dueDate: "Dec 12, 2025",
    deadlineDate: new Date("2025-12-12"),
    assignee: { name: "Dr. Silva", avatar: "DS" },
    isDelayed: true,
    delayCount: 2,
  },
  {
    id: "3",
    title: "Lab Equipment Inventory Report",
    department: "EET" as Department,
    category: "Administrative",
    priority: "high",
    status: "in-progress",
    dueDate: "Dec 8, 2025",
    deadlineDate: new Date("2025-12-08"),
    assignee: { name: "Prof. Fernando", avatar: "PF" },
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "4",
    title: "Research Grant Proposal Submission",
    department: "BPT" as Department,
    category: "Research",
    priority: "critical",
    status: "pending",
    dueDate: "Dec 9, 2025",
    deadlineDate: new Date("2025-12-09"),
    assignee: { name: "Dr. Kumari", avatar: "DK" },
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "5",
    title: "Curriculum Review Meeting Prep",
    department: "MTT" as Department,
    category: "Academic",
    priority: "medium",
    status: "in-progress",
    dueDate: "Dec 11, 2025",
    deadlineDate: new Date("2025-12-11"),
    assignee: { name: "Prof. Bandara", avatar: "PB" },
    isDelayed: true,
    delayCount: 1,
  },
  {
    id: "6",
    title: "Student Attendance Report - Nov 2024",
    department: "FDT" as Department,
    category: "Administrative",
    priority: "low",
    status: "completed",
    dueDate: "Dec 5, 2025",
    deadlineDate: new Date("2025-12-05"),
    assignee: { name: "Ms. Wijesinghe", avatar: "MW" },
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "7",
    title: "Department Budget Review",
    department: "IT" as Department,
    category: "Administrative",
    priority: "high",
    status: "in-progress",
    dueDate: "Dec 15, 2025",
    deadlineDate: new Date("2025-12-15"),
    assignee: { name: "Dr. Jayasinghe", avatar: "DJ" },
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "8",
    title: "Workshop Planning - AI in Education",
    department: "IT" as Department,
    category: "Event",
    priority: "medium",
    status: "pending",
    dueDate: "Dec 20, 2025",
    deadlineDate: new Date("2025-12-20"),
    assignee: { name: "Dr. Perera", avatar: "DP" },
    isDelayed: false,
    delayCount: 0,
  },
]

export function TasksView({ onTaskSelect, userRole = "admin" }: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [assigneeFilter, setAssigneeFilter] = useState("all")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [delayDialogOpen, setDelayDialogOpen] = useState(false)
  const [selectedTaskForDelay, setSelectedTaskForDelay] = useState<TaskCardData | null>(null)
  const [delayReason, setDelayReason] = useState("")
  const [newDeadline, setNewDeadline] = useState("")

  const uniqueAssignees = Array.from(new Set(allTasks.map((t) => t.assignee?.name).filter(Boolean)))

  const filteredTasks = allTasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDepartment = departmentFilter === "all" || task.department === departmentFilter
    const matchesCategory = categoryFilter === "all" || task.category === categoryFilter
    const matchesAssignee = assigneeFilter === "all" || task.assignee?.name === assigneeFilter

    let matchesStatus = true
    if (statusFilter !== "all") {
      const deadlineDate = task.deadlineDate instanceof Date ? task.deadlineDate : new Date(task.deadlineDate)
      const statusColor = getTaskStatusColor(
        deadlineDate,
        task.isDelayed || task.status === "delayed",
        task.status === "completed",
      )
      if (statusFilter === "delayed") matchesStatus = statusColor === "delayed"
      else if (statusFilter === "near") matchesStatus = statusColor === "near"
      else if (statusFilter === "ongoing") matchesStatus = statusColor === "ongoing"
      else if (statusFilter === "completed") matchesStatus = statusColor === "completed"
    }

    return matchesSearch && matchesDepartment && matchesCategory && matchesStatus && matchesAssignee
  })

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      const statusOrder = { delayed: 0, near: 1, ongoing: 2, completed: 3 }

      const aDeadline = a.deadlineDate instanceof Date ? a.deadlineDate : new Date(a.deadlineDate)
      const aStatusColor = getTaskStatusColor(
        aDeadline,
        a.isDelayed || a.status === "delayed",
        a.status === "completed",
      )

      const bDeadline = b.deadlineDate instanceof Date ? b.deadlineDate : new Date(b.deadlineDate)
      const bStatusColor = getTaskStatusColor(
        bDeadline,
        b.isDelayed || b.status === "delayed",
        b.status === "completed",
      )

      return (
        (statusOrder[aStatusColor as keyof typeof statusOrder] || 0) -
        (statusOrder[bStatusColor as keyof typeof statusOrder] || 0)
      )
    })
  }, [filteredTasks])

  const handleRequestDelay = (task: TaskCardData) => {
    setSelectedTaskForDelay(task)
    setDelayDialogOpen(true)
  }

  const handleSubmitDelay = () => {
    console.log("Delay requested:", {
      taskId: selectedTaskForDelay?.id,
      reason: delayReason,
      newDeadline,
    })
    setDelayDialogOpen(false)
    setDelayReason("")
    setNewDeadline("")
    setSelectedTaskForDelay(null)
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
      case "critical":
        return "bg-destructive/10 text-destructive border-destructive/30"
      case "medium":
        return "bg-warning/10 text-warning border-warning/30"
      case "low":
        return "bg-accent/10 text-accent-foreground border-accent/30"
      default:
        return "bg-muted/10 text-muted-foreground border-muted/30"
    }
  }

  const getRowStatusHighlight = (task: TaskCardData) => {
    const deadlineDate = task.deadlineDate instanceof Date ? task.deadlineDate : new Date(task.deadlineDate)
    const statusColor = getTaskStatusColor(
      deadlineDate,
      task.isDelayed || task.status === "delayed",
      task.status === "completed",
    )

    // Use semantic colors for better visibility
    switch (statusColor) {
      case "delayed":
        return "bg-destructive/5 border-l-destructive hover:bg-destructive/10"
      case "near":
        return "bg-warning/5 border-l-warning hover:bg-warning/10"
      case "ongoing":
        return "bg-primary/5 border-l-primary hover:bg-primary/10"
      case "completed":
        return "bg-success/5 border-l-success hover:bg-success/10"
      default:
        return "bg-card border-l-border hover:bg-muted/30"
    }
  }

  const UnifiedTaskTable = () => (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full">
        <thead className="bg-muted/50 sticky top-0 z-10">
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground w-12">
              <span className="sr-only">Status</span>
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
              <Button variant="ghost" size="sm" className="h-auto p-0 font-medium hover:text-foreground">
                Task <ArrowUpDown className="ml-1 h-3 w-3" />
              </Button>
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Assignee</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Department</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Category</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Priority</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Deadline</th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {sortedTasks.map((task) => {
            const deadlineDate = task.deadlineDate instanceof Date ? task.deadlineDate : new Date(task.deadlineDate)
            const statusColor = getTaskStatusColor(
              deadlineDate,
              task.isDelayed || task.status === "delayed",
              task.status === "completed",
            )

            return (
              <tr
                key={task.id}
                className={cn("cursor-pointer transition-all border-l-4", getRowStatusHighlight(task))}
                onClick={() => onTaskSelect(task.id)}
              >
                {/* Status Indicator Column */}
                <td className="py-4 px-4">
                  <div className="flex items-center justify-center">
                    {statusColor === "delayed" && <AlertCircle className="w-5 h-5 text-destructive" />}
                    {statusColor === "near" && <Timer className="w-5 h-5 text-warning" />}
                    {statusColor === "ongoing" && <Circle className="w-5 h-5 text-primary" />}
                    {statusColor === "completed" && <CheckCircle2 className="w-5 h-5 text-success" />}
                  </div>
                </td>

                {/* Task Title */}
                <td className="py-4 px-4">
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-medium text-foreground leading-tight">{task.title}</span>
                    {task.isDelayed && task.delayCount && task.delayCount > 0 && (
                      <span className="text-xs text-destructive flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Delayed {task.delayCount} time{task.delayCount > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </td>

                {/* Assignee */}
                <td className="py-4 px-4">
                  {task.assignee && (
                    <div className="flex items-center gap-2">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="text-xs bg-accent text-accent-foreground font-medium border border-border">
                          {task.assignee.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{task.assignee.name}</span>
                    </div>
                  )}
                </td>

                {/* Department */}
                <td className="py-4 px-4">
                  {task.department && (
                    <Badge
                      variant="outline"
                      className="font-normal text-xs"
                      style={{
                        borderLeftWidth: "3px",
                        borderLeftColor: getDepartmentInfo(task.department)?.color || "#6b7280",
                      }}
                    >
                      {getDepartmentInfo(task.department)?.name || task.department}
                    </Badge>
                  )}
                </td>

                {/* Category */}
                <td className="py-4 px-4">
                  <Badge variant="outline" className="font-normal text-xs">
                    {task.category}
                  </Badge>
                </td>

                {/* Priority */}
                <td className="py-4 px-4">
                  <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>{task.priority}</Badge>
                </td>

                {/* Deadline */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {task.dueDate}
                  </div>
                </td>

                {/* Actions */}
                <td className="py-4 px-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onTaskSelect(task.id)}>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Edit Task</DropdownMenuItem>
                      <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRequestDelay(task)
                        }}
                        className="text-warning"
                      >
                        <Clock className="w-4 h-4 mr-2" />
                        Request Delay
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">Delete Task</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground font-[family-name:var(--font-display)]">Task Management</h1>
          <p className="text-muted-foreground mt-1">Manage and track all university tasks efficiently</p>
        </div>
        {userRole === "admin" && (
          <Button className="gap-2 shadow-sm" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        )}
      </div>

      {/* Status Legend */}
      <TaskStatusLegend />

      {/* Filters */}
      <Card className="border shadow-sm">
        <CardContent className="p-5">
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks by title, assignee, or description..."
                className="pl-10 h-11 bg-background"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <Separator />

            {/* Filter Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                <Filter className="w-4 h-4" />
                Filters:
              </span>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="delayed">Delayed</SelectItem>
                  <SelectItem value="near">Near Deadline</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-[150px] bg-background">
                  <Building2 className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="BPT">BPT</SelectItem>
                  <SelectItem value="MTT">MTT</SelectItem>
                  <SelectItem value="EET">EET</SelectItem>
                  <SelectItem value="FDT">FDT</SelectItem>
                </SelectContent>
              </Select>

              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[150px] bg-background">
                  <Tag className="w-4 h-4 mr-2" />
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

              <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                <SelectTrigger className="w-[160px] bg-background">
                  <User className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Assignee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assignees</SelectItem>
                  {uniqueAssignees.map((name) => (
                    <SelectItem key={name} value={name as string}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardHeader className="pb-4 border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">All Tasks</CardTitle>
            <Badge variant="secondary" className="text-sm px-3 py-1">
              {sortedTasks.length} tasks
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {sortedTasks.length > 0 ? (
            <UnifiedTaskTable />
          ) : (
            <div className="p-12 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <Search className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-1">No tasks found</h3>
                  <p className="text-sm text-muted-foreground">Try adjusting your filters or search query</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Task Modal */}
      <CreateTaskModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onCreateTask={(task) => {
          console.log("Task created:", task)
          setIsCreateModalOpen(false)
        }}
      />

      {/* Delay Request Dialog */}
      <Dialog open={delayDialogOpen} onOpenChange={setDelayDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Deadline Extension</DialogTitle>
            <DialogDescription>
              Submit a request to extend the deadline for "{selectedTaskForDelay?.title}"
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Extension</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for the deadline extension..."
                value={delayReason}
                onChange={(e) => setDelayReason(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newDeadline">Proposed New Deadline</Label>
              <Input
                id="newDeadline"
                type="date"
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDelayDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitDelay} disabled={!delayReason || !newDeadline}>
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
