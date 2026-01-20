"use client"

import { useState } from "react"
import { ArrowLeft, AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { AssignmentChain } from "@/components/dashboard/shared/assignment-chain"
import { getTaskStatusColor, getTaskStatusStyles } from "@/lib/types"
import type { Subtask } from "@/lib/types"
import {
    useTaskDetail,
    useUpdateTask,
    useDeleteTask,
    useCreateSubtask,
    useUpdateSubtask,
    useDeleteSubtask,
    useCreateComment,
    useDeleteComment,
    useAssignTask,
    useUnassignTask,
    useActiveUsers,
    useCreateAttachment,
    useDeleteAttachment,
} from "@/lib/hooks/api"

// Local components
import { TaskHeader } from "./task-header"
import { TaskOverviewTab } from "./task-overview-tab"
import { TaskSubtasksCard } from "./task-subtasks-card"
import { TaskAttachmentsCard } from "./task-attachments-card"
import { TaskCommentsSidebar } from "./task-comments-sidebar"
import { TaskInfoSidebar } from "./task-info-sidebar"
import { TaskActivityTab } from "./task-activity-tab"
import { SubtaskCompletionDialog, DeleteTaskDialog } from "./task-dialogs"
import {
    type TaskDetailViewProps,
    type Comment,
    type Attachment,
    type EditingSubtask,
    formatFileSize,
    isSubtaskDelayed,
    buildAssignmentTree,
} from "./types"

export function TaskDetailView({
    taskId,
    onBack,
    currentUserId = "l1",
    currentUserRole = "team_member",
}: TaskDetailViewProps) {
    const { toast } = useToast()

    // ============ API HOOKS ============
    const { data: task, isLoading, error, refetch, isFetching } = useTaskDetail(taskId)
    const updateTaskMutation = useUpdateTask()
    const deleteTaskMutation = useDeleteTask()
    const createSubtaskMutation = useCreateSubtask()
    const updateSubtaskMutation = useUpdateSubtask()
    const deleteSubtaskMutation = useDeleteSubtask()
    const createCommentMutation = useCreateComment()
    const deleteCommentMutation = useDeleteComment()
    const assignTaskMutation = useAssignTask()
    const unassignTaskMutation = useUnassignTask()
    const createAttachmentMutation = useCreateAttachment()
    const deleteAttachmentMutation = useDeleteAttachment()
    const { data: users = [] } = useActiveUsers()

    // ============ LOCAL UI STATE ============
    const [activeTab, setActiveTab] = useState("overview")
    const [newComment, setNewComment] = useState("")

    // Subtask add state
    const [isAddingSubtask, setIsAddingSubtask] = useState(false)
    const [newSubtask, setNewSubtask] = useState("")
    const [newSubtaskDueDate, setNewSubtaskDueDate] = useState<Date | undefined>(undefined)
    const [newSubtaskAssignee, setNewSubtaskAssignee] = useState<string | undefined>(undefined)

    // Subtask edit state
    const [editingSubtask, setEditingSubtask] = useState<EditingSubtask | null>(null)

    // Subtask completion dialog state
    const [completionDialogOpen, setCompletionDialogOpen] = useState(false)
    const [subtaskToComplete, setSubtaskToComplete] = useState<Subtask | null>(null)
    const [completionComment, setCompletionComment] = useState("")

    // Description editing state
    const [isEditingDescription, setIsEditingDescription] = useState(false)
    const [editedDescription, setEditedDescription] = useState("")

    // Delete confirm state
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

    // ============ COMPUTED VALUES ============
    // Check if current user is assigned to this task
    const isAssignedToTask = (task?.assignees || []).some(
        (a) => a.user?.id === currentUserId
    )

    // Permission: Full task editing (due date, priority, assignees, delete)
    const canEditTaskFully =
        currentUserRole === 'super_admin' ||
        currentUserRole === 'admin' ||
        task?.created_by === currentUserId

    // Permission: Project leader can edit description, attachments, and subtasks (but NOT due date)
    const isProjectLeaderAssigned = currentUserRole === 'project_leader' && isAssignedToTask

    // Combined permission for subtasks, description, attachments
    const canEditTask = canEditTaskFully || isProjectLeaderAssigned

    // ============ HANDLERS ============
    const handleSaveDescription = () => {
        if (taskId) {
            updateTaskMutation.mutate({
                taskId,
                data: { description: editedDescription }
            }, {
                onSuccess: () => setIsEditingDescription(false)
            })
        }
    }

    const handleDeleteTask = () => {
        if (taskId) {
            deleteTaskMutation.mutate(taskId, {
                onSuccess: () => {
                    onBack()
                    toast({
                        title: "Task deleted",
                        description: "The task has been successfully removed.",
                    })
                }
            })
        }
    }

    const handleSubtaskComplete = (subtask: Subtask) => {
        // Completed subtasks cannot be uncompleted - this action is irreversible
        if (subtask.completed) {
            toast({
                title: "Already Completed",
                description: "This subtask has already been completed and cannot be undone.",
                variant: "default",
            })
            return
        }
        setSubtaskToComplete(subtask)
        setCompletionComment("")
        setCompletionDialogOpen(true)
    }

    const submitSubtaskCompletion = () => {
        if (!subtaskToComplete || !taskId) return

        const delayed = isSubtaskDelayed(subtaskToComplete)
        if (delayed && !completionComment.trim()) {
            toast({
                title: "Comment Required",
                description: "This subtask is delayed. Please provide a comment explaining the delay.",
                variant: "destructive",
            })
            return
        }

        updateSubtaskMutation.mutate(
            {
                taskId,
                data: {
                    subtask_id: subtaskToComplete.id,
                    is_completed: true,
                    completion_comment: completionComment.trim() || undefined,
                },
            },
            {
                onSuccess: () => {
                    toast({ title: "Subtask Completed", description: `"${subtaskToComplete.title}" marked as complete` })
                    setCompletionDialogOpen(false)
                    setSubtaskToComplete(null)
                    setCompletionComment("")
                },
                onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
            }
        )
    }

    const handleAddSubtask = () => {
        if (!newSubtask.trim() || !taskId) return

        createSubtaskMutation.mutate(
            {
                taskId,
                data: {
                    title: newSubtask.trim(),
                    due_date: newSubtaskDueDate?.toISOString(),
                    assigned_to: newSubtaskAssignee
                }
            },
            {
                onSuccess: () => {
                    setNewSubtask("")
                    setNewSubtaskDueDate(undefined)
                    setNewSubtaskAssignee(undefined)
                    setIsAddingSubtask(false)
                    toast({ title: "Subtask Added", description: "New subtask has been added" })
                },
                onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
            }
        )
    }

    const handleCancelAddSubtask = () => {
        setIsAddingSubtask(false)
        setNewSubtask("")
        setNewSubtaskDueDate(undefined)
        setNewSubtaskAssignee(undefined)
    }

    const handleSaveSubtaskEdit = () => {
        if (!editingSubtask || !taskId) return

        updateSubtaskMutation.mutate(
            {
                taskId,
                data: {
                    subtask_id: editingSubtask.id,
                    title: editingSubtask.title,
                    due_date: editingSubtask.dueDate,
                    assigned_to: editingSubtask.assigned_to,
                },
            },
            {
                onSuccess: () => {
                    setEditingSubtask(null)
                    toast({ title: "Subtask updated" })
                },
                onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
            }
        )
    }

    const handleDeleteSubtask = (id: string) => {
        if (!taskId) return

        deleteSubtaskMutation.mutate(
            { taskId, subtaskId: id },
            {
                onSuccess: () => toast({ title: "Subtask Deleted" }),
                onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
            }
        )
    }

    const handleAddComment = () => {
        if (!newComment.trim() || !taskId) return

        createCommentMutation.mutate(
            { taskId, data: { content: newComment.trim() } },
            {
                onSuccess: () => {
                    setNewComment("")
                    toast({ title: "Comment Added" })
                },
                onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
            }
        )
    }

    const handleDeleteComment = (commentId: string) => {
        if (!task) return
        deleteCommentMutation.mutate({ taskId: task.id, commentId })
    }

    // ============ LOADING STATE ============
    if (isLoading) {
        return (
            <div className="h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    // ============ ERROR STATE ============
    if (error || !task) {
        return (
            <div className="h-full flex flex-col items-center justify-center gap-4">
                <AlertCircle className="w-12 h-12 text-destructive" />
                <p className="text-muted-foreground">{error?.message || "Task not found"}</p>
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Go Back
                </Button>
            </div>
        )
    }

    // ============ DATA TRANSFORMATIONS ============
    const subtasks: Subtask[] = (task.subtasks || []).map(s => ({
        id: s.id,
        title: s.title,
        completed: s.is_completed,
        assignedTo: s.assignee?.full_name,
        assigned_to: s.assignee?.id,
        dueDate: s.due_date,
        completionComment: s.completion_comment,
        completedAt: s.completed_at,
    }))

    const comments: Comment[] = (task.comments || []).map(c => ({
        id: c.id,
        userId: c.user.id,
        userName: c.user.full_name,
        userAvatar: c.user.avatar_url,
        content: c.content,
        createdAt: c.created_at,
        isEdited: c.is_edited,
    }))

    const attachments = (task.attachments || []).map(a => ({
        id: a.id,
        name: a.file.original_name || a.file.file_name,
        url: a.file.file_url || '',
        addedAt: new Date(a.created_at).toLocaleDateString(),
    }))

    const completedSubtasks = subtasks.filter((s) => s.completed).length

    const hasDelayedSubtask = subtasks.some((s) => {
        if (s.completed || !s.dueDate) return false
        return new Date(s.dueDate) < new Date()
    })

    const assignmentTree = buildAssignmentTree(task.assignees || [], task)

    const taskStatusColor = getTaskStatusColor(
        new Date(task.due_date),
        task.is_delayed || hasDelayedSubtask,
        task.status === 'completed'
    )
    const taskStatusStyles = getTaskStatusStyles(taskStatusColor)

    // ============ RENDER ============
    return (
        <div className="h-full flex flex-col">
            <Toaster />

            {/* Header */}
            <TaskHeader
                task={task}
                hasDelayedSubtask={hasDelayedSubtask}
                taskStatusColor={taskStatusColor}
                isUpdating={updateTaskMutation.isPending}
                canEditTask={canEditTask}
                onBack={onBack}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            <div className="flex-1 flex overflow-hidden">
                {/* Main Content */}
                <div className="flex-1 overflow-auto bg-background/50">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
                        <div className="px-6 border-b border-border bg-background">
                            <TabsList className="h-12 bg-transparent gap-6 p-0">
                                <TabsTrigger
                                    value="overview"
                                    className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2"
                                >
                                    Overview
                                </TabsTrigger>
                                <TabsTrigger
                                    value="assignments"
                                    className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2"
                                >
                                    Delegation Chain
                                </TabsTrigger>
                                <TabsTrigger
                                    value="activity"
                                    className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-2"
                                >
                                    Activity Log
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <div className="flex-1 overflow-auto">
                            <TabsContent value="overview" className="p-6 m-0 space-y-6">
                                <TaskOverviewTab
                                    task={task}
                                    canEditTask={canEditTask}
                                    isEditingDescription={isEditingDescription}
                                    editedDescription={editedDescription}
                                    isUpdating={updateTaskMutation.isPending}
                                    onEditDescriptionStart={() => {
                                        setEditedDescription(task.description || "")
                                        setIsEditingDescription(true)
                                    }}
                                    onEditDescriptionChange={setEditedDescription}
                                    onSaveDescription={handleSaveDescription}
                                    onCancelDescription={() => setIsEditingDescription(false)}
                                />

                                <TaskSubtasksCard
                                    subtasks={subtasks}
                                    completedSubtasks={completedSubtasks}
                                    users={users}
                                    canEditTask={canEditTask}
                                    currentUserId={currentUserId}
                                    currentUserRole={currentUserRole}
                                    isAddingSubtask={isAddingSubtask}
                                    newSubtask={newSubtask}
                                    newSubtaskDueDate={newSubtaskDueDate}
                                    newSubtaskAssignee={newSubtaskAssignee}
                                    isCreating={createSubtaskMutation.isPending}
                                    editingSubtask={editingSubtask}
                                    isUpdating={updateSubtaskMutation.isPending}
                                    isDeleting={deleteSubtaskMutation.isPending}
                                    onToggleAddSubtask={() => setIsAddingSubtask(!isAddingSubtask)}
                                    onNewSubtaskChange={setNewSubtask}
                                    onNewSubtaskDueDateChange={setNewSubtaskDueDate}
                                    onNewSubtaskAssigneeChange={setNewSubtaskAssignee}
                                    onAddSubtask={handleAddSubtask}
                                    onCancelAddSubtask={handleCancelAddSubtask}
                                    onSubtaskComplete={handleSubtaskComplete}
                                    onEditSubtaskStart={(subtask) => setEditingSubtask({
                                        id: subtask.id,
                                        title: subtask.title,
                                        dueDate: subtask.dueDate,
                                        assigned_to: subtask.assigned_to
                                    })}
                                    onEditSubtaskChange={setEditingSubtask}
                                    onSaveSubtaskEdit={handleSaveSubtaskEdit}
                                    onCancelSubtaskEdit={() => setEditingSubtask(null)}
                                    onDeleteSubtask={handleDeleteSubtask}
                                />

                                <TaskAttachmentsCard
                                    attachments={attachments}
                                    canEditTask={canEditTask}
                                    isAdding={createAttachmentMutation.isPending}
                                    onAddLink={(name, url) => {
                                        if (taskId) {
                                            createAttachmentMutation.mutate(
                                                { taskId, data: { name, url } },
                                                {
                                                    onSuccess: () => toast({ title: "Link added", description: "Attachment link saved successfully" }),
                                                    onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
                                                }
                                            )
                                        }
                                    }}
                                    onDeleteLink={(attachmentId) => {
                                        if (taskId) {
                                            deleteAttachmentMutation.mutate(
                                                { taskId, attachmentId },
                                                {
                                                    onSuccess: () => toast({ title: "Link removed" }),
                                                    onError: (err) => toast({ title: "Error", description: err.message, variant: "destructive" }),
                                                }
                                            )
                                        }
                                    }}
                                />
                            </TabsContent>

                            <TabsContent value="assignments" className="p-6 m-0">
                                <AssignmentChain
                                    taskId={task.id}
                                    taskTitle={task.title}
                                    assignments={assignmentTree}
                                    currentUserId={currentUserId}
                                    currentUserRole={currentUserRole}
                                />
                            </TabsContent>

                            <TabsContent value="activity" className="p-6 m-0">
                                <TaskActivityTab activities={task.activities || []} />
                            </TabsContent>
                        </div>
                    </Tabs>
                </div>

                {/* Comments Sidebar */}
                <TaskCommentsSidebar
                    comments={comments}
                    currentUserId={currentUserId}
                    newComment={newComment}
                    isCreating={createCommentMutation.isPending}
                    isDeleting={deleteCommentMutation.isPending}
                    onNewCommentChange={setNewComment}
                    onAddComment={handleAddComment}
                    onDeleteComment={handleDeleteComment}
                />

                {/* Info Sidebar */}
                <TaskInfoSidebar
                    task={task}
                    taskId={taskId}
                    users={users}
                    completedSubtasks={completedSubtasks}
                    totalSubtasks={subtasks.length}
                    canEditTask={canEditTask}
                    canEditTaskFully={canEditTaskFully}
                    currentUserRole={currentUserRole}
                    isUpdating={updateTaskMutation.isPending}
                    onStatusChange={(status) => {
                        if (taskId) updateTaskMutation.mutate({ taskId, data: { status: status as any } })
                    }}
                    onPriorityChange={(priority) => {
                        if (taskId) updateTaskMutation.mutate({ taskId, data: { priority: priority as any } })
                    }}
                    onDueDateChange={(date) => {
                        if (taskId) updateTaskMutation.mutate({ taskId, data: { due_date: date.toISOString() } })
                    }}
                    onAssignUser={(userId) => assignTaskMutation.mutate({ taskId: task.id, data: { user_id: userId } })}
                    onUnassignUser={(userId) => unassignTaskMutation.mutate({ taskId: task.id, userId })}
                />
            </div>

            {/* Dialogs */}
            <SubtaskCompletionDialog
                open={completionDialogOpen}
                onOpenChange={setCompletionDialogOpen}
                subtask={subtaskToComplete}
                completionComment={completionComment}
                isSubmitting={updateSubtaskMutation.isPending}
                onCompletionCommentChange={setCompletionComment}
                onSubmit={submitSubtaskCompletion}
            />

            <DeleteTaskDialog
                open={showDeleteConfirm}
                onOpenChange={setShowDeleteConfirm}
                taskTitle={task.title}
                isDeleting={deleteTaskMutation.isPending}
                onConfirm={handleDeleteTask}
            />
        </div>
    )
}
