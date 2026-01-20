"use client"

import { CheckCircle2, Trash2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import type { Subtask } from "@/lib/types"
import { isSubtaskDelayed } from "./types"

// ============ SUBTASK COMPLETION DIALOG ============

interface SubtaskCompletionDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    subtask: Subtask | null
    completionComment: string
    isSubmitting: boolean
    onCompletionCommentChange: (value: string) => void
    onSubmit: () => void
}

export function SubtaskCompletionDialog({
    open,
    onOpenChange,
    subtask,
    completionComment,
    isSubmitting,
    onCompletionCommentChange,
    onSubmit,
}: SubtaskCompletionDialogProps) {
    const delayed = isSubtaskDelayed(subtask)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        Complete Subtask
                    </DialogTitle>
                    <DialogDescription>
                        {subtask && (
                            <>
                                Mark &quot;{subtask.title}&quot; as complete.
                                {delayed && (
                                    <span className="block mt-2 text-red-600 font-medium">
                                        This subtask is delayed. A comment explaining the delay is required.
                                    </span>
                                )}
                            </>
                        )}
                    </DialogDescription>
                </DialogHeader>

                {/* Irreversible action warning */}
                <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                    <p className="text-sm text-amber-800 dark:text-amber-200 font-medium flex items-center gap-2">
                        <span className="text-lg">⚠️</span>
                        This action cannot be undone. Once marked as complete, you will not be able to undo this.
                    </p>
                </div>

                <div className="py-2">
                    <Label htmlFor="completion-comment" className="text-sm font-medium">
                        Completion Comment {delayed ? "(Required)" : "(Optional)"}
                    </Label>
                    <Textarea
                        id="completion-comment"
                        placeholder={delayed
                            ? "Please explain why this subtask was delayed..."
                            : "Add any notes about completing this subtask..."
                        }
                        value={completionComment}
                        onChange={(e) => onCompletionCommentChange(e.target.value)}
                        className="mt-2"
                        rows={3}
                        disabled={isSubmitting}
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                        Cancel
                    </Button>
                    <Button
                        onClick={onSubmit}
                        className="bg-emerald-600 hover:bg-emerald-700"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                        )}
                        {isSubmitting ? "Completing..." : "Mark as Complete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

// ============ DELETE TASK DIALOG ============

interface DeleteTaskDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    taskTitle: string
    isDeleting: boolean
    onConfirm: () => void
}

export function DeleteTaskDialog({
    open,
    onOpenChange,
    taskTitle,
    isDeleting,
    onConfirm,
}: DeleteTaskDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the task
                        &quot;{taskTitle}&quot; and all its associated subtasks and comments.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        disabled={isDeleting}
                    >
                        {isDeleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
                        Delete Task
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
