"use client"

import { useState } from "react"
import {
  ArrowLeft,
  Calendar,
  FileText,
  Upload,
  Plus,
  MoreHorizontal,
  Paperclip,
  Link2,
  Copy,
  Trash2,
  Edit2,
  Send,
  AtSign,
  Smile,
  History,
  ChevronDown,
  ChevronRight,
  X,
  GitBranch,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { cn } from "@/lib/utils"
import { AssignmentChain } from "@/components/dashboard/shared/assignment-chain"
import { getTaskStatusColor, getTaskStatusStyles } from "@/lib/types"
import type { TaskAssignment, AssignmentStatus, DelegationType, UserRole, Subtask } from "@/lib/types"

interface TaskDetailViewProps {
  taskId: string | null
  onBack: () => void
  currentUserId?: string
  currentUserRole?: UserRole
}

interface Comment {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  createdAt: string
  reactions?: { emoji: string; count: number }[]
  isEdited?: boolean
}

interface ActivityItem {
  id: string
  type: string
  user: string
  description: string
  timestamp: string
}

interface Attachment {
  id: string
  name: string
  size: string
  type: string
  uploadedBy: string
  uploadedAt: string
}

const taskData = {
  id: "1",
  title: "Final Year Research Supervision",
  category: "Research",
  deadline: "Dec 15, 2025",
  deadlineDate: new Date("2025-12-15"),
  status: "in-progress" as const,
  priority: "high" as const,
  description:
    "Supervise final year ICT students on their research projects including proposal review, methodology guidance, and thesis evaluation.",
  assignedTo: ["Dr. Silva", "Dr. Perera"],
  createdAt: "Oct 1, 2025",
  createdBy: "Admin",
  labels: ["Research", "Q4", "Priority"],
  isDelayed: false,
}

const initialSubtasks: Subtask[] = [
  {
    id: "s1",
    title: "Review student proposals",
    completed: true,
    assignedTo: "Dr. Silva",
    dueDate: "2025-11-15",
    completionComment: "All proposals reviewed and feedback provided",
    completedAt: "2025-11-14",
  },
  {
    id: "s2",
    title: "Schedule weekly meetings with students",
    completed: true,
    assignedTo: "Dr. Silva",
    dueDate: "2025-11-20",
    completionComment: "Meeting schedule finalized",
    completedAt: "2025-11-18",
  },
  {
    id: "s3",
    title: "Provide feedback on literature review",
    completed: false,
    assignedTo: "Dr. Perera",
    dueDate: "2025-12-05",
  },
  { id: "s4", title: "Review methodology chapters", completed: false, assignedTo: "Dr. Silva", dueDate: "2025-12-10" },
  {
    id: "s5",
    title: "Evaluate final thesis drafts",
    completed: false,
    assignedTo: "Dr. Perera",
    dueDate: "2025-12-14",
  },
]

const initialComments: Comment[] = [
  {
    id: "c1",
    userId: "u1",
    userName: "Dr. Silva",
    content:
      "I have started reviewing the student proposals. Most of them need significant improvements in their research objectives.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    reactions: [{ emoji: "👍", count: 2 }],
  },
  {
    id: "c2",
    userId: "u2",
    userName: "Dr. Perera",
    content:
      "@Dr. Silva I can help with the literature review section. Let me know which students need the most guidance.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: "c3",
    userId: "u1",
    userName: "Dr. Silva",
    content: "Thanks @Dr. Perera! K.A.N. Perera and M.D. Fernando need the most help with their literature reviews.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    isEdited: true,
  },
]

const activityLog: ActivityItem[] = [
  {
    id: "a1",
    type: "status",
    user: "Dr. Silva",
    description: 'changed status from "To Do" to "In Progress"',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
  {
    id: "a2",
    type: "subtask",
    user: "Dr. Silva",
    description: 'completed subtask "Review student proposals"',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: "a3",
    type: "assignee",
    user: "Admin",
    description: "added Dr. Perera as assignee",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
  },
  {
    id: "a4",
    type: "comment",
    user: "Dr. Perera",
    description: "added a comment",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: "a5",
    type: "file",
    user: "Dr. Silva",
    description: 'uploaded "student_proposals.zip"',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  },
]

const initialAttachments: Attachment[] = [
  {
    id: "att1",
    name: "student_proposals.zip",
    size: "15.2 MB",
    type: "zip",
    uploadedBy: "Dr. Silva",
    uploadedAt: "Nov 10, 2025",
  },
  {
    id: "att2",
    name: "supervision_guidelines.pdf",
    size: "2.4 MB",
    type: "pdf",
    uploadedBy: "Admin",
    uploadedAt: "Oct 5, 2025",
  },
  {
    id: "att3",
    name: "meeting_schedule.xlsx",
    size: "156 KB",
    type: "xlsx",
    uploadedBy: "Dr. Silva",
    uploadedAt: "Nov 5, 2025",
  },
]

const priorityColors = {
  low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  medium: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  high: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  urgent: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
}

const statusColors = {
  pending: "bg-slate-500",
  "in-progress": "bg-blue-500",
  review: "bg-amber-500",
  completed: "bg-emerald-500",
  overdue: "bg-red-500",
  delayed: "bg-red-600",
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return date.toLocaleDateString()
}

const mockAssignments: TaskAssignment[] = [
  {
    id: "a1",
    taskId: "1",
    userId: "dean1",
    userName: "Prof. Wickramasinghe",
    userRole: "super_admin",
    userDepartment: "IT",
    status: "delegated",
    assignedBy: "superadmin",
    assignedByName: "Dean Faculty of Technology",
    assignedByRole: "super_admin",
    assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
    canDelegate: true,
    individualProgress: 100,
    chainDepth: 1,
    delegationType: "supervision",
    childAssignments: [
      {
        id: "a2",
        taskId: "1",
        userId: "l1",
        userName: "Dr. Silva",
        userRole: "team_member",
        userDepartment: "IT",
        lecturerType: "senior",
        status: "in_progress",
        assignedBy: "dean1",
        assignedByName: "Prof. Wickramasinghe",
        assignedByRole: "super_admin",
        assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60 * 46).toISOString(),
        parentAssignmentId: "a1",
        delegationType: "partial",
        delegationNote: "Please handle the 4th year students' proposals",
        canDelegate: true,
        individualProgress: 65,
        chainDepth: 2,
        childAssignments: [
          {
            id: "a4",
            taskId: "1",
            userId: "l3",
            userName: "Mr. Fernando",
            userRole: "team_member",
            userDepartment: "IT",
            lecturerType: "temporary",
            status: "in_progress",
            assignedBy: "l1",
            assignedByName: "Dr. Silva",
            assignedByRole: "team_member",
            assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
            acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
            parentAssignmentId: "a2",
            delegationType: "full",
            delegationNote: "Handle 2 students from the list",
            canDelegate: false,
            individualProgress: 30,
            chainDepth: 3,
          },
        ],
      },
      {
        id: "a3",
        taskId: "1",
        userId: "l2",
        userName: "Dr. Perera",
        userRole: "team_member",
        userDepartment: "IT",
        lecturerType: "junior",
        status: "accepted",
        assignedBy: "dean1",
        assignedByName: "Prof. Wickramasinghe",
        assignedByRole: "super_admin",
        assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        acknowledgedAt: new Date(Date.now() - 1000 * 60 * 60 * 44).toISOString(),
        parentAssignmentId: "a1",
        delegationType: "partial",
        delegationNote: "Focus on literature review guidance",
        canDelegate: false,
        individualProgress: 25,
        chainDepth: 2,
      },
    ],
  },
]

export function TaskDetailView({
  taskId,
  onBack,
  currentUserId = "l1",
  currentUserRole = "team_member",
}: TaskDetailViewProps) {
  const { toast } = useToast()
  const [subtasks, setSubtasks] = useState<Subtask[]>(initialSubtasks)
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [attachments] = useState<Attachment[]>(initialAttachments)
  const [newComment, setNewComment] = useState("")
  const [newSubtask, setNewSubtask] = useState("")
  const [isAddingSubtask, setIsAddingSubtask] = useState(false)
  const [showSubtasks, setShowSubtasks] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [assignments, setAssignments] = useState<TaskAssignment[]>(mockAssignments)

  const [completionDialogOpen, setCompletionDialogOpen] = useState(false)
  const [subtaskToComplete, setSubtaskToComplete] = useState<Subtask | null>(null)
  const [completionComment, setCompletionComment] = useState("")

  const completedSubtasks = subtasks.filter((s) => s.completed).length

  const hasDelayedSubtask = subtasks.some((s) => {
    if (s.completed || !s.dueDate) return false
    const dueDate = new Date(s.dueDate)
    return dueDate < new Date()
  })

  const getSubtaskStatus = (subtask: Subtask) => {
    if (!subtask) return "ongoing"

    // If completed, check if it was completed before or after due date
    if (subtask.completed) {
      if (!subtask.dueDate) return "completed" // No due date = just completed (grey)

      const dueDate = new Date(subtask.dueDate)
      // Use completedAt if available, otherwise use current date for comparison
      const completedDate = subtask.completedAt ? new Date(subtask.completedAt) : new Date()

      // If completed after due date, show as delayed (red)
      if (completedDate > dueDate) return "delayed"
      // Completed on time = grey
      return "completed"
    }

    // Not completed yet - check current status based on due date
    if (!subtask.dueDate) return "ongoing"
    return getTaskStatusColor(subtask.dueDate, false, false)
  }

  const getSubtaskRowStyles = (subtask: Subtask) => {
    const status = getSubtaskStatus(subtask)
    const styles = getTaskStatusStyles(status)
    return cn(styles.bg, styles.border)
  }

  const isSubtaskDelayed = (subtask: Subtask | null | undefined) => {
    if (!subtask || !subtask.dueDate) return false
    const dueDate = new Date(subtask.dueDate)
    return dueDate < new Date()
  }

  const isSubtaskNearDeadline = (subtask: Subtask | null | undefined) => {
    if (!subtask || !subtask.dueDate) return false
    const dueDate = new Date(subtask.dueDate)
    const now = new Date()
    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntilDue <= 3 && daysUntilDue >= 0
  }

  const handleSubtaskComplete = (subtask: Subtask) => {
    if (subtask.completed) {
      // Uncomplete - just toggle
      setSubtasks((prev) =>
        prev.map((s) =>
          s.id === subtask.id ? { ...s, completed: false, completionComment: undefined, completedAt: undefined } : s,
        ),
      )
      return
    }

    // Open completion dialog
    setSubtaskToComplete(subtask)
    setCompletionComment("")
    setCompletionDialogOpen(true)
  }

  const submitSubtaskCompletion = () => {
    if (!subtaskToComplete) return

    const delayed = isSubtaskDelayed(subtaskToComplete)
    if (delayed && !completionComment.trim()) {
      toast({
        title: "Comment Required",
        description: "This subtask is delayed. Please provide a comment explaining the delay.",
        variant: "destructive",
      })
      return
    }

    setSubtasks((prev) =>
      prev.map((s) =>
        s.id === subtaskToComplete.id
          ? {
              ...s,
              completed: true,
              completionComment: completionComment.trim() || undefined,
              completedAt: new Date().toISOString(),
            }
          : s,
      ),
    )

    toast({ title: "Subtask Completed", description: `"${subtaskToComplete.title}" marked as complete` })
    setCompletionDialogOpen(false)
    setSubtaskToComplete(null)
    setCompletionComment("")
  }

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return
    const newItem: Subtask = {
      id: `s${Date.now()}`,
      title: newSubtask,
      completed: false,
    }
    setSubtasks([...subtasks, newItem])
    setNewSubtask("")
    setIsAddingSubtask(false)
    toast({ title: "Subtask Added", description: "New subtask has been added" })
  }

  const handleDeleteSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id))
    toast({ title: "Subtask Deleted" })
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return
    const comment: Comment = {
      id: `c${Date.now()}`,
      userId: "u1",
      userName: "Dr. Silva",
      content: newComment,
      createdAt: new Date().toISOString(),
    }
    setComments([...comments, comment])
    setNewComment("")
    toast({ title: "Comment Added" })
  }

  const handleDelegate = (parentAssignmentId: string, delegateeId: string, type: DelegationType, note?: string) => {
    toast({
      title: "Delegation Successful",
      description: "The assignee has been notified via email and chat.",
    })
  }

  const handleAssignmentStatusChange = (assignmentId: string, status: AssignmentStatus) => {
    setAssignments((prev) => {
      const updateStatus = (items: TaskAssignment[]): TaskAssignment[] => {
        return items.map((item) => {
          if (item.id === assignmentId) {
            return { ...item, status }
          }
          if (item.childAssignments) {
            return { ...item, childAssignments: updateStatus(item.childAssignments) }
          }
          return item
        })
      }
      return updateStatus(prev)
    })
    toast({
      title: "Status Updated",
      description: `Assignment status changed to ${status}`,
    })
  }

  const handleRemoveAssignee = (assignmentId: string) => {
    toast({
      title: "Assignee Removed",
      description: "The assignee has been removed from this task.",
    })
  }

  const taskStatusColor = getTaskStatusColor(taskData.deadlineDate, taskData.isDelayed || hasDelayedSubtask, false)
  const taskStatusStyles = getTaskStatusStyles(taskStatusColor)

  return (
    <div className="h-full flex flex-col">
      <Toaster />

      {/* Header - with status highlighting */}
      <div className={cn("flex-shrink-0 p-6 border-b border-border bg-background", taskStatusStyles.bg)}>
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="mt-1">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold">{taskData.title}</h1>
              <Badge className={cn(priorityColors[taskData.priority], "capitalize")}>{taskData.priority}</Badge>
              <Badge variant="outline" className="capitalize">
                {taskData.category}
              </Badge>
              {(taskData.isDelayed || hasDelayedSubtask) && (
                <Badge className="bg-red-600 text-white">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Delayed
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span>
                Created by {taskData.createdBy} on {taskData.createdAt}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Link2 className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy link</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Edit2 className="w-4 h-4 mr-2" />
                  Edit Task
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            <div className="border-b border-border bg-muted/30">
              <TabsList className="h-12 bg-transparent px-6 gap-4">
                <TabsTrigger value="overview" className="data-[state=active]:bg-background">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="assignments" className="data-[state=active]:bg-background">
                  <GitBranch className="w-4 h-4 mr-1" />
                  Assignments
                </TabsTrigger>
                <TabsTrigger value="activity" className="data-[state=active]:bg-background">
                  Activity
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Overview Tab */}
            <TabsContent value="overview" className="p-6 space-y-6 m-0">
              {/* Description */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{taskData.description}</p>
                </CardContent>
              </Card>

              {/* Subtasks with color highlighting */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setShowSubtasks(!showSubtasks)} className="hover:bg-muted rounded p-1">
                        {showSubtasks ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                      <CardTitle className="text-base">Subtasks</CardTitle>
                      <Badge variant="secondary">
                        {completedSubtasks}/{subtasks.length}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setIsAddingSubtask(true)}>
                      <Plus className="w-4 h-4 mr-1" />
                      Add
                    </Button>
                  </div>
                  {/* Status Legend */}
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded bg-red-600" />
                      <span>Delayed</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded bg-amber-500" />
                      <span>Near Deadline</span>
                    </div>
                  </div>
                </CardHeader>
                {showSubtasks && (
                  <CardContent className="space-y-2">
                    {subtasks.map((subtask) => (
                      <div
                        key={subtask.id}
                        className={cn(
                          "flex items-start gap-3 p-3 rounded-md group transition-colors",
                          getSubtaskRowStyles(subtask),
                          subtask.completed && "opacity-70",
                        )}
                      >
                        <button
                          onClick={() => handleSubtaskComplete(subtask)}
                          className={cn(
                            "mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors",
                            subtask.completed
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : "border-muted-foreground/50 hover:border-primary",
                          )}
                        >
                          {subtask.completed && <CheckCircle2 className="w-3 h-3" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <span
                            className={cn(
                              "text-sm font-medium",
                              subtask.completed && "line-through text-muted-foreground",
                            )}
                          >
                            {subtask.title}
                          </span>
                          <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                            {subtask.assignedTo && (
                              <span className="flex items-center gap-1">
                                <Avatar className="w-4 h-4">
                                  <AvatarFallback className="text-[8px]">
                                    {subtask.assignedTo
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")}
                                  </AvatarFallback>
                                </Avatar>
                                {subtask.assignedTo}
                              </span>
                            )}
                            {subtask.dueDate && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span className="font-medium">Due:</span>
                                {new Date(subtask.dueDate).toLocaleDateString()}
                              </span>
                            )}
                            {subtask.completed && subtask.completedAt && (
                              <span
                                className={cn(
                                  "flex items-center gap-1",
                                  subtask.dueDate && new Date(subtask.completedAt) > new Date(subtask.dueDate)
                                    ? "text-red-600 dark:text-red-400 font-medium"
                                    : "text-emerald-600 dark:text-emerald-400",
                                )}
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span className="font-medium">Completed:</span>
                                {new Date(subtask.completedAt).toLocaleDateString()}
                                {subtask.dueDate && new Date(subtask.completedAt) > new Date(subtask.dueDate) && (
                                  <span className="ml-1">(Late)</span>
                                )}
                              </span>
                            )}
                          </div>
                          {subtask.completionComment && (
                            <div className="mt-2 p-2 bg-muted/50 rounded text-xs">
                              <span className="font-medium">Completion note:</span> {subtask.completionComment}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100"
                          onClick={() => handleDeleteSubtask(subtask.id)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}

                    {isAddingSubtask && (
                      <div className="flex items-center gap-2 p-2">
                        <Input
                          placeholder="What needs to be done?"
                          value={newSubtask}
                          onChange={(e) => setNewSubtask(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
                          autoFocus
                        />
                        <Button size="sm" onClick={handleAddSubtask}>
                          Add
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setIsAddingSubtask(false)}>
                          Cancel
                        </Button>
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>

              {/* Comments */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Comments</CardTitle>
                    <Badge variant="secondary">{comments.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="text-xs">
                          {comment.userName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{comment.userName}</span>
                          <span className="text-xs text-muted-foreground">{formatTimeAgo(comment.createdAt)}</span>
                          {comment.isEdited && <span className="text-xs text-muted-foreground">(edited)</span>}
                        </div>
                        <p className="text-sm mt-1">{comment.content}</p>
                        {comment.reactions && comment.reactions.length > 0 && (
                          <div className="flex gap-1 mt-2">
                            {comment.reactions.map((reaction, idx) => (
                              <button
                                key={idx}
                                className="flex items-center gap-1 px-2 py-0.5 bg-muted rounded-full text-xs hover:bg-muted/80"
                              >
                                <span>{reaction.emoji}</span>
                                <span>{reaction.count}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Add Comment */}
                  <div className="flex gap-3 pt-4 border-t">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">DS</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <Textarea
                        placeholder="Write a comment... Use @ to mention someone"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        rows={2}
                      />
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <AtSign className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Smile className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Paperclip className="w-4 h-4" />
                          </Button>
                        </div>
                        <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()}>
                          <Send className="w-4 h-4 mr-1" />
                          Comment
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Attachments */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Attachments</CardTitle>
                    <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4 mr-1" />
                      Upload
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {attachments.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {file.size} - {file.uploadedAt}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="assignments" className="p-6 m-0">
              <AssignmentChain
                taskId={taskId || "1"}
                taskTitle={taskData.title}
                assignments={assignments}
                currentUserId={currentUserId}
                currentUserRole={currentUserRole}
                currentUserDepartment="IT"
                onDelegate={handleDelegate}
                onStatusChange={handleAssignmentStatusChange}
                onRemoveAssignee={handleRemoveAssignee}
              />
            </TabsContent>

            {/* Activity Tab */}
            <TabsContent value="activity" className="p-6 m-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Activity Log</CardTitle>
                  <CardDescription>Recent changes and updates to this task</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activityLog.map((activity, idx) => (
                      <div key={activity.id} className="flex gap-3">
                        <div className="relative">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                            <History className="w-4 h-4 text-muted-foreground" />
                          </div>
                          {idx < activityLog.length - 1 && (
                            <div className="absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-border" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <p className="text-sm">
                            <span className="font-medium">{activity.user}</span>{" "}
                            <span className="text-muted-foreground">{activity.description}</span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{formatTimeAgo(activity.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Sidebar - Task Details */}
        <div className="w-80 border-l border-border p-4 space-y-6 overflow-auto">
          {/* Status */}
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Status</Label>
            <Select defaultValue={taskData.status}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">To Do</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="review">In Review</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Priority */}
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Priority</Label>
            <Select defaultValue={taskData.priority}>
              <SelectTrigger className="mt-2">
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

          <Separator />

          {/* Assignees */}
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Assignees</Label>
            <div className="mt-3 space-y-2">
              {taskData.assignedTo.map((assignee, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback className="text-xs">
                      {assignee
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{assignee}</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Due Date */}
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Due Date</Label>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span>{taskData.deadline}</span>
            </div>
          </div>

          <Separator />

          {/* Labels */}
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Labels</Label>
            <div className="mt-3 flex flex-wrap gap-2">
              {taskData.labels.map((label, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {label}
                </Badge>
              ))}
              <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                <Plus className="w-3 h-3 mr-1" />
                Add
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={completionDialogOpen} onOpenChange={setCompletionDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              Complete Subtask
            </DialogTitle>
            <DialogDescription>
              {subtaskToComplete && (
                <>
                  Mark &quot;{subtaskToComplete.title}&quot; as complete.
                  {isSubtaskDelayed(subtaskToComplete) && (
                    <span className="block mt-2 text-red-600 font-medium">
                      This subtask is delayed. A comment explaining the delay is required.
                    </span>
                  )}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="completion-comment" className="text-sm font-medium">
              Completion Comment {isSubtaskDelayed(subtaskToComplete!) ? "(Required)" : "(Optional)"}
            </Label>
            <Textarea
              id="completion-comment"
              placeholder="Add any notes about completing this subtask..."
              value={completionComment}
              onChange={(e) => setCompletionComment(e.target.value)}
              className="mt-2"
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompletionDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitSubtaskCompletion}>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
