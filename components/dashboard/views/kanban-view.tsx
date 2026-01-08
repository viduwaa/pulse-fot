"use client"

import { useState, useMemo } from "react"
import { Calendar, Flag, User, Users, Building2, ListTodo } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { getTaskStatusColor, getTaskStatusStyles, type UserRole, type Department, ROLE_INFO } from "@/lib/types"
import type { Task } from "@/lib/types"

interface KanbanViewProps {
  onTaskSelect: (taskId: string) => void
  userRole?: UserRole
  userDepartment?: Department
  userId?: string
}

const statusColumns = {
  delayed: {
    id: "delayed",
    title: "Delayed",
    color: "bg-destructive",
    dotColor: "bg-destructive",
    description: "Tasks past their due date",
  },
  "near-deadline": {
    id: "near-deadline",
    title: "Near Deadline",
    color: "bg-warning",
    dotColor: "bg-warning",
    description: "Tasks due within 3 days",
  },
  ongoing: {
    id: "ongoing",
    title: "Ongoing",
    color: "bg-success",
    dotColor: "bg-success",
    description: "Tasks in progress",
  },
  completed: {
    id: "completed",
    title: "Completed",
    color: "bg-primary",
    dotColor: "bg-primary",
    description: "Finished tasks",
  },
}

const mockUsers = [
  {
    id: "1",
    name: "Dr. Silva",
    email: "silva@university.edu",
    department: "IT" as Department,
    role: "project_leader" as UserRole,
  },
  {
    id: "2",
    name: "Dr. Perera",
    email: "perera@university.edu",
    department: "IT" as Department,
    role: "team_member" as UserRole,
  },
  {
    id: "3",
    name: "Dr. Fernando",
    email: "fernando@university.edu",
    department: "MTT" as Department,
    role: "team_member" as UserRole,
  },
  {
    id: "4",
    name: "Dr. Kumari",
    email: "kumari@university.edu",
    department: "BPT" as Department,
    role: "project_leader" as UserRole,
  },
  {
    id: "5",
    name: "Dr. Jayawardena",
    email: "jayawardena@university.edu",
    department: "FDT" as Department,
    role: "team_member" as UserRole,
  },
]

const mockTasks: Task[] = [
  {
    id: "1",
    title: "Complete Semester Report",
    description: "Prepare and submit the end-of-semester academic report",
    category: "Academic",
    status: "in-progress",
    priority: "high",
    dueDate: "2025-06-15",
    assignedTo: ["Dr. Silva", "Dr. Perera"],
    questions: [],
    labels: ["Documentation", "Q2"],
    department: "IT",
    subtasks: [
      { id: "s1", title: "Gather data from departments", completed: true },
      { id: "s2", title: "Analyze student performance", completed: true },
      { id: "s3", title: "Write executive summary", completed: false },
    ],
    createdAt: "2025-05-01",
    updatedAt: "2025-06-10",
    createdBy: "admin",
    isDelayed: true,
    delayCount: 1,
  },
  {
    id: "2",
    title: "Update Course Materials",
    description: "Review and update all course materials for the upcoming semester",
    category: "Teaching",
    status: "pending",
    priority: "medium",
    dueDate: "2025-12-20",
    assignedTo: ["Dr. Fernando"],
    questions: [],
    labels: ["Teaching"],
    department: "MTT",
    createdAt: "2025-06-01",
    updatedAt: "2025-06-01",
    createdBy: "admin",
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "3",
    title: "Research Paper Review",
    description: "Review submitted research papers for the faculty journal",
    category: "Research",
    status: "in-progress",
    priority: "high",
    dueDate: "2025-12-18",
    assignedTo: ["Dr. Perera"],
    questions: [],
    labels: ["Research", "Priority"],
    department: "IT",
    createdAt: "2025-05-15",
    updatedAt: "2025-06-08",
    createdBy: "admin",
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "4",
    title: "Faculty Meeting Preparation",
    description: "Prepare agenda and materials for monthly faculty meeting",
    category: "Administrative",
    status: "completed",
    priority: "low",
    dueDate: "2025-06-05",
    assignedTo: ["Dr. Silva"],
    questions: [],
    department: "IT",
    createdAt: "2025-05-28",
    updatedAt: "2025-06-05",
    createdBy: "admin",
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "5",
    title: "Student Evaluation Forms",
    description: "Collect and process student evaluation forms for all courses",
    category: "Academic",
    status: "in-progress",
    priority: "urgent",
    dueDate: "2025-12-19",
    assignedTo: ["Dr. Kumari", "Dr. Silva"],
    questions: [],
    labels: ["Urgent", "Students"],
    department: "BPT",
    subtasks: [
      { id: "s4", title: "Distribute forms", completed: true },
      { id: "s5", title: "Collect responses", completed: false },
      { id: "s6", title: "Analyze results", completed: false },
    ],
    createdAt: "2025-05-20",
    updatedAt: "2025-06-09",
    createdBy: "admin",
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "6",
    title: "Lab Equipment Inventory",
    description: "Complete annual inventory of laboratory equipment",
    category: "Administrative",
    status: "pending",
    priority: "medium",
    dueDate: "2025-06-10",
    assignedTo: ["Dr. Fernando"],
    questions: [],
    department: "MTT",
    createdAt: "2025-06-05",
    updatedAt: "2025-06-05",
    createdBy: "admin",
    isDelayed: true,
    delayCount: 1,
  },
  {
    id: "7",
    title: "Grant Proposal Submission",
    description: "Finalize and submit research grant proposal to funding agency",
    category: "Research",
    status: "in-progress",
    priority: "urgent",
    dueDate: "2025-12-14",
    assignedTo: ["Dr. Perera", "Dr. Kumari"],
    questions: [],
    labels: ["Research", "Funding", "Priority"],
    department: "IT",
    createdAt: "2024-04-01",
    updatedAt: "2025-06-12",
    createdBy: "admin",
    isDelayed: false,
    delayCount: 0,
  },
  {
    id: "8",
    title: "Curriculum Review Meeting",
    description: "Annual curriculum review for department courses",
    category: "Academic",
    status: "completed",
    priority: "high",
    dueDate: "2025-12-01",
    assignedTo: ["Dr. Jayawardena"],
    questions: [],
    department: "FDT",
    createdAt: "2025-05-01",
    updatedAt: "2025-06-01",
    createdBy: "admin",
    isDelayed: true,
    delayCount: 0,
  },
]

const priorityStyles = {
  low: "text-muted-foreground bg-muted",
  medium: "text-primary bg-primary/10",
  high: "text-warning bg-warning/10 dark:text-warning-foreground",
  urgent: "text-destructive bg-destructive/10 dark:text-destructive-foreground",
}

function TaskCard({ task, onSelect }: { task: Task; onSelect: () => void }) {
  const statusColor = getTaskStatusColor(task.dueDate, task.isDelayed, task.status === "completed")
  const statusStyles = getTaskStatusStyles(statusColor)

  const completedSubtasks = task.subtasks?.filter((s) => s.completed).length || 0
  const totalSubtasks = task.subtasks?.length || 0

  return (
    <Card
      className={cn("cursor-pointer hover:shadow-md transition-all group", statusStyles.bg, statusStyles.border)}
      onClick={onSelect}
    >
      <CardContent className="p-4 space-y-3">
        {/* Labels */}
        {task.labels && task.labels.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {task.labels.slice(0, 2).map((label) => (
              <span key={label} className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary font-medium">
                {label}
              </span>
            ))}
            {task.labels.length > 2 && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                +{task.labels.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h4 className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">{task.title}</h4>

        {/* Department Badge */}
        {task.department && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Building2 className="w-3.5 h-3.5" />
            <span>{task.department}</span>
          </div>
        )}

        {/* Subtasks Progress */}
        {totalSubtasks > 0 && (
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
        )}

        {/* Meta Info */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-3">
            {/* Priority */}
            <div
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                priorityStyles[task.priority],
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
                statusColor === "ongoing" && "text-success dark:text-success-foreground",
                statusColor === "completed" && "text-muted-foreground",
              )}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
            </div>
          </div>

          {/* Assignees */}
          <div className="flex -space-x-2">
            {task.assignedTo.slice(0, 2).map((assignee, idx) => (
              <Avatar key={idx} className="w-6 h-6 border-2 border-background">
                <AvatarFallback className="text-[10px] bg-accent text-accent-foreground font-medium">
                  {assignee
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
            ))}
            {task.assignedTo.length > 2 && (
              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium border-2 border-background">
                +{task.assignedTo.length - 2}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function KanbanColumn({
  column,
  tasks,
  onTaskSelect,
}: {
  column: (typeof statusColumns)["delayed"]
  tasks: Task[]
  onTaskSelect: (taskId: string) => void
}) {
  return (
    <div className="flex-shrink-0 w-80">
      <div className="flex items-center gap-3 mb-4 px-1">
        <div className={cn("w-3 h-3 rounded-full", column.dotColor)} />
        <div className="flex-1">
          <h3 className="font-semibold text-sm">{column.title}</h3>
          <p className="text-xs text-muted-foreground">{column.description}</p>
        </div>
        <Badge variant="secondary" className="text-xs font-semibold">
          {tasks.length}
        </Badge>
      </div>

      <div
        className={cn(
          "space-y-3 min-h-[300px] p-3 rounded-xl border shadow-sm",
          column.id === "delayed" && "bg-destructive/5 border-destructive/20",
          column.id === "near-deadline" && "bg-warning/5 border-warning/20",
          column.id === "ongoing" && "bg-success/5 border-success/20",
          column.id === "completed" && "bg-primary/5 border-primary/20",
        )}
      >
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onSelect={() => onTaskSelect(task.id)} />
        ))}

        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-3", column.color + "/10")}>
              <div className={cn("w-4 h-4 rounded-full", column.dotColor)} />
            </div>
            <p className="text-sm font-medium">No tasks</p>
            <p className="text-xs">Tasks will appear here</p>
          </div>
        )}
      </div>
    </div>
  )
}

function UserListItem({
  user,
  taskCount,
  department,
}: {
  user: string
  taskCount: number
  department: string
}) {
  return (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-muted/60 transition-colors">
      <Avatar className="w-6 h-6 border border-border flex-shrink-0">
        <AvatarFallback className="bg-accent text-accent-foreground text-[10px] font-semibold">
          {user
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </AvatarFallback>
      </Avatar>
      <span className="flex-1 text-xs font-medium truncate">{user}</span>
      <span className="text-[10px] text-muted-foreground">{department}</span>
      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 flex-shrink-0">
        {taskCount}
      </Badge>
    </div>
  )
}

function UserKanbanColumn({
  column,
  users,
}: {
  column: (typeof statusColumns)["delayed"]
  users: { name: string; taskCount: number; department: string; email: string }[]
}) {
  return (
    <div className="flex-shrink-0 w-80">
      <div className="flex items-center gap-3 mb-4 px-1">
        <div className={cn("w-3 h-3 rounded-full", column.dotColor)} />
        <div className="flex-1">
          <h3 className="font-semibold text-sm">{column.title}</h3>
          <p className="text-xs text-muted-foreground">{column.description}</p>
        </div>
        <Badge variant="secondary" className="text-xs font-semibold">
          {users.length}
        </Badge>
      </div>

      <div
        className={cn(
          "flex flex-col gap-1 min-h-[300px] p-2 rounded-xl border shadow-sm",
          column.id === "delayed" && "bg-destructive/5 border-destructive/20",
          column.id === "near-deadline" && "bg-warning/5 border-warning/20",
          column.id === "ongoing" && "bg-success/5 border-success/20",
          column.id === "completed" && "bg-primary/5 border-primary/20",
        )}
      >
        {users.map((user) => (
          <UserListItem key={user.name} user={user.name} taskCount={user.taskCount} department={user.department} />
        ))}

        {users.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center mb-3", column.color + "/10")}>
              <User className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium">No users</p>
            <p className="text-xs">Users will appear here</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function KanbanView({
  onTaskSelect,
  userRole = "super_admin",
  userDepartment = "IT",
  userId = "1",
}: KanbanViewProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterUser, setFilterUser] = useState<string>("all")
  const [filterDepartment, setFilterDepartment] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"tasks" | "users">("tasks")

  const roleInfo = ROLE_INFO[userRole]

  const roleFilteredTasks = useMemo(() => {
    return mockTasks.filter((task) => {
      if (roleInfo.isSuperAdmin) return true
      if (roleInfo.isAdmin && !roleInfo.isSuperAdmin) {
        return task.department === userDepartment
      }
      if (roleInfo.isProjectLeader) {
        return (
          task.department === userDepartment ||
          task.assignedTo.some((a) => {
            const user = mockUsers.find((u) => u.name === a)
            return user?.id === userId
          })
        )
      }
      if (roleInfo.isTeamMember) {
        const currentUser = mockUsers.find((u) => u.id === userId)
        return currentUser ? task.assignedTo.includes(currentUser.name) : false
      }
      return false
    })
  }, [userRole, userDepartment, userId, roleInfo])

  const availableUsers = useMemo(() => {
    const users = new Set<string>()
    roleFilteredTasks.forEach((task) => {
      task.assignedTo.forEach((user) => users.add(user))
    })
    return Array.from(users).sort()
  }, [roleFilteredTasks])

  const availableDepartments = useMemo(() => {
    const depts = new Set<string>()
    roleFilteredTasks.forEach((task) => {
      if (task.department) depts.add(task.department)
    })
    return Array.from(depts).sort()
  }, [roleFilteredTasks])

  const filteredTasks = useMemo(() => {
    return roleFilteredTasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesUser = filterUser === "all" || task.assignedTo.includes(filterUser)
      const matchesDepartment = filterDepartment === "all" || task.department === filterDepartment
      return matchesSearch && matchesUser && matchesDepartment
    })
  }, [roleFilteredTasks, searchQuery, filterUser, filterDepartment])

  const getColumnTasks = (columnId: string) => {
    return filteredTasks.filter((task) => {
      const statusColor = getTaskStatusColor(task.dueDate, task.isDelayed, task.status === "completed")
      return statusColor === columnId
    })
  }

  const usersByStatus = useMemo(() => {
    const result: Record<string, { name: string; taskCount: number; department: string; email: string }[]> = {
      delayed: [],
      "near-deadline": [],
      ongoing: [],
      completed: [],
    }

    const userTaskCounts: Record<string, Record<string, { count: number; department: string; email: string }>> = {}

    // Filter users based on role
    const filteredUsers = mockUsers.filter((user) => {
      if (roleInfo.isSuperAdmin) return true
      if (roleInfo.isAdmin && !roleInfo.isSuperAdmin) return user.department === userDepartment
      if (roleInfo.isProjectLeader) return user.department === userDepartment
      if (roleInfo.isTeamMember) return user.id === userId
      return false
    })

    // Apply search filter for users
    const searchFilteredUsers = filteredUsers.filter((user) => {
      if (!searchQuery) return true
      return (
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })

    // Apply department filter for users
    const deptFilteredUsers = searchFilteredUsers.filter((user) => {
      if (filterDepartment === "all") return true
      return user.department === filterDepartment
    })

    // Initialize counts for each user
    deptFilteredUsers.forEach((user) => {
      userTaskCounts[user.name] = {
        delayed: { count: 0, department: user.department, email: user.email },
        "near-deadline": { count: 0, department: user.department, email: user.email },
        ongoing: { count: 0, department: user.department, email: user.email },
        completed: { count: 0, department: user.department, email: user.email },
      }
    })

    // Count tasks per user per status
    filteredTasks.forEach((task) => {
      const statusColor = getTaskStatusColor(task.dueDate, task.isDelayed, task.status === "completed")
      task.assignedTo.forEach((userName) => {
        if (userTaskCounts[userName] && userTaskCounts[userName][statusColor]) {
          userTaskCounts[userName][statusColor].count++
        }
      })
    })

    // Organize users into columns based on where they have tasks
    Object.entries(userTaskCounts).forEach(([userName, statuses]) => {
      Object.entries(statuses).forEach(([status, data]) => {
        if (data.count > 0) {
          result[status].push({
            name: userName,
            taskCount: data.count,
            department: data.department,
            email: data.email,
          })
        }
      })
    })

    return result
  }, [filteredTasks, roleInfo, userDepartment, userId, searchQuery, filterDepartment])

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-border">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold">Task Board</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {roleInfo.isSuperAdmin && "Viewing all tasks across departments"}
              {roleInfo.isAdmin && !roleInfo.isSuperAdmin && `Viewing ${userDepartment} department tasks`}
              {roleInfo.isProjectLeader && "Viewing your project tasks"}
              {roleInfo.isTeamMember && "Viewing your assigned tasks"}
            </p>
          </div>
          <div className="flex items-center gap-2 p-1 bg-muted rounded-lg">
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
        </div>

        {/* Status Legend */}
        <div className="flex items-center gap-6 mb-5 p-3 bg-muted/50 rounded-lg">
          <span className="text-sm font-medium text-muted-foreground">Status:</span>
          {Object.values(statusColumns).map((col) => (
            <div key={col.id} className="flex items-center gap-2">
              <div className={cn("w-4 h-4 rounded", col.dotColor)} />
              <span className="text-sm font-medium">{col.title}</span>
              <span className="text-xs text-muted-foreground">({getColumnTasks(col.id).length})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6 bg-muted/30">
        {viewMode === "tasks" ? (
          <div className="flex gap-6 min-w-max">
            {Object.values(statusColumns).map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={getColumnTasks(column.id)}
                onTaskSelect={onTaskSelect}
              />
            ))}
          </div>
        ) : (
          <div className="flex gap-6 min-w-max">
            {Object.values(statusColumns).map((column) => (
              <UserKanbanColumn key={column.id} column={column} users={usersByStatus[column.id]} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
