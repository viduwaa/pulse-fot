"use client"

import {
    Calendar as CalendarIcon,
    Edit2,
    GraduationCap,
    BookOpen,
    Hash,
    Loader2,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

interface TaskOverviewTabProps {
    task: {
        academic_year?: { label: string } | null
        semester_number?: number | null
        subject?: { code: string; name: string } | null
        description?: string | null
    }
    canEditTask: boolean
    isEditingDescription: boolean
    editedDescription: string
    isUpdating: boolean
    onEditDescriptionStart: () => void
    onEditDescriptionChange: (value: string) => void
    onSaveDescription: () => void
    onCancelDescription: () => void
}

export function TaskOverviewTab({
    task,
    canEditTask,
    isEditingDescription,
    editedDescription,
    isUpdating,
    onEditDescriptionStart,
    onEditDescriptionChange,
    onSaveDescription,
    onCancelDescription,
}: TaskOverviewTabProps) {
    const hasAcademicContext = task.academic_year || task.semester_number || task.subject

    return (
        <>
            {/* Academic Context - Compact Inline */}
            {hasAcademicContext && (
                <div className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                    <GraduationCap className="w-4 h-4 text-primary shrink-0" />
                    <div className="flex items-center gap-2 flex-wrap">
                        {task.academic_year && (
                            <Badge variant="outline" className="text-xs gap-1 bg-background">
                                <CalendarIcon className="w-3 h-3" />
                                {task.academic_year.label}
                            </Badge>
                        )}
                        {task.semester_number && (
                            <Badge variant="outline" className="text-xs gap-1 bg-background">
                                <Hash className="w-3 h-3" />
                                Sem {task.semester_number}
                            </Badge>
                        )}
                        {task.subject && (
                            <Badge variant="outline" className="text-xs gap-1 bg-background">
                                <BookOpen className="w-3 h-3" />
                                <span className="font-bold text-primary">{task.subject.code}</span>
                                <span className="text-muted-foreground">{task.subject.name}</span>
                            </Badge>
                        )}
                    </div>
                </div>
            )}

            {/* Description - Compact */}
            <Card className="border-border/50">
                <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Description</CardTitle>
                    {canEditTask && !isEditingDescription && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={onEditDescriptionStart}
                        >
                            <Edit2 className="w-3 h-3 mr-1.5" />
                            Edit
                        </Button>
                    )}
                </CardHeader>
                <CardContent className="px-4 pb-4 pt-0">
                    {isEditingDescription ? (
                        <div className="space-y-2">
                            <Textarea
                                value={editedDescription}
                                onChange={(e) => onEditDescriptionChange(e.target.value)}
                                placeholder="Describe the task..."
                                className="min-h-[80px] text-sm focus:ring-primary/20"
                            />
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={onSaveDescription}
                                    disabled={isUpdating}
                                >
                                    {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={onCancelDescription}
                                    disabled={isUpdating}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            {task.description || 'No description provided.'}
                        </p>
                    )}
                </CardContent>
            </Card>
        </>
    )
}
