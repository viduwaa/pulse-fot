"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    ArrowLeft,
    Settings,
    Trash2,
    Plus,
    Eye,
    Pencil,
    ListTree,
    Power,
    GraduationCap,
    Loader2,
    ChevronDown,
    Clock,
    Sparkles,
    Zap,
    X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { useToast } from "@/hooks/use-toast"
import type { TaskCategory, TaskTemplate } from "@/lib/types"
import { AcademicContextSelector } from "@/components/dashboard/shared/academic-context-selector"
import { useCreateTemplate, useUpdateTemplate, useDeleteTemplate } from "@/lib/hooks/api/mutations"
import { IconPicker, getIconByName, normalizeLegacyIcon } from "@/components/ui/icon-picker"

const colorOptions = [
    { value: "primary", label: "Ocean Blue", class: "bg-blue-500" },
    { value: "success", label: "Emerald", class: "bg-emerald-500" },
    { value: "warning", label: "Sunset", class: "bg-amber-500" },
    { value: "destructive", label: "Ruby", class: "bg-red-500" },
    { value: "purple", label: "Violet", class: "bg-violet-500" },
    { value: "cyan", label: "Teal", class: "bg-cyan-500" },
]

const getColorClasses = (color: string) => {
    const colorMap: Record<string, { bg: string; text: string; gradient: string }> = {
        primary: { bg: "bg-blue-500/10", text: "text-blue-500", gradient: "from-blue-500/20 via-transparent to-transparent" },
        success: { bg: "bg-emerald-500/10", text: "text-emerald-500", gradient: "from-emerald-500/20 via-transparent to-transparent" },
        warning: { bg: "bg-amber-500/10", text: "text-amber-500", gradient: "from-amber-500/20 via-transparent to-transparent" },
        destructive: { bg: "bg-red-500/10", text: "text-red-500", gradient: "from-red-500/20 via-transparent to-transparent" },
        purple: { bg: "bg-violet-500/10", text: "text-violet-500", gradient: "from-violet-500/20 via-transparent to-transparent" },
        cyan: { bg: "bg-cyan-500/10", text: "text-cyan-500", gradient: "from-cyan-500/20 via-transparent to-transparent" },
    }
    return colorMap[color] || colorMap.primary
}

interface CategoryDetailProps {
    category: TaskCategory
    onBack: () => void
    onToggleActive: (id: string) => void
    onUpdate: (data: any) => Promise<void>
    onDelete: (category: TaskCategory) => void
    isUpdating?: boolean
    isDeleting?: boolean
}

export function CategoryDetail({
    category,
    onBack,
    onToggleActive,
    onUpdate,
    onDelete,
    isUpdating,
    isDeleting,
}: CategoryDetailProps) {
    const { toast } = useToast()

    // Template mutations
    const createTemplateMutation = useCreateTemplate()
    const updateTemplateMutation = useUpdateTemplate()
    const deleteTemplateMutation = useDeleteTemplate()

    // UI State
    const [isEditOpen, setIsEditOpen] = React.useState(false)
    const [settingsOpen, setSettingsOpen] = React.useState(false)
    const [isTemplateDialogOpen, setIsTemplateDialogOpen] = React.useState(false)
    const [viewingTemplate, setViewingTemplate] = React.useState<TaskTemplate | null>(null)
    const [editingTemplate, setEditingTemplate] = React.useState<TaskTemplate | null>(null)
    const [deleteTemplateId, setDeleteTemplateId] = React.useState<string | null>(null)

    // Form State
    const [editForm, setEditForm] = React.useState({
        name: category.name,
        description: category.description,
        icon: category.icon,
        color: category.color,
        requiresAcademicContext: category.requiresAcademicContext,
    })

    const [templateForm, setTemplateForm] = React.useState({
        name: "",
        description: "",
        subtasks: [{ title: "", due_offset_days: 7 }],
    })

    const IconComponent = getIconByName(normalizeLegacyIcon(category.icon))
    const colors = getColorClasses(category.color)

    // Handler to open template dialog for editing
    const handleEditTemplate = (template: TaskTemplate) => {
        setEditingTemplate(template)
        setTemplateForm({
            name: template.name,
            description: template.description || "",
            subtasks: template.subtasks.map((s) => ({
                title: s.title,
                due_offset_days: s.dueOffset || 7,
            })),
        })
        setIsTemplateDialogOpen(true)
    }

    // Handler to open template dialog for creating
    const handleOpenCreateTemplate = () => {
        setEditingTemplate(null)
        setTemplateForm({
            name: "",
            description: "",
            subtasks: [{ title: "", due_offset_days: 7 }],
        })
        setIsTemplateDialogOpen(true)
    }

    // Handler to save template (create or update)
    const handleSaveTemplate = async () => {
        if (!templateForm.name.trim()) {
            toast({
                title: "Error",
                description: "Template name is required",
                variant: "destructive",
            })
            return
        }

        const validSubtasks = templateForm.subtasks.filter((s) => s.title.trim())
        if (validSubtasks.length === 0) {
            toast({
                title: "Error",
                description: "At least one subtask is required",
                variant: "destructive",
            })
            return
        }

        try {
            if (editingTemplate) {
                // Update existing
                await updateTemplateMutation.mutateAsync({
                    id: editingTemplate.id,
                    name: templateForm.name,
                    description: templateForm.description,
                    subtasks: validSubtasks,
                })
                toast({
                    title: "Template Updated",
                    description: `"${templateForm.name}" has been updated`,
                })
            } else {
                // Create new
                await createTemplateMutation.mutateAsync({
                    name: templateForm.name,
                    description: templateForm.description,
                    category_id: category.id,
                    subtasks: validSubtasks,
                })
                toast({
                    title: "Template Created",
                    description: `"${templateForm.name}" has been created`,
                })
            }
            setIsTemplateDialogOpen(false)
            setEditingTemplate(null)
        } catch (err) {
            toast({
                title: "Error",
                description: err instanceof Error ? err.message : "Failed to save template",
                variant: "destructive",
            })
        }
    }

    // Handler to delete template
    const handleDeleteTemplate = async () => {
        if (!deleteTemplateId) return

        try {
            await deleteTemplateMutation.mutateAsync(deleteTemplateId)
            toast({
                title: "Template Deleted",
                description: "Template has been deleted successfully",
            })
            setDeleteTemplateId(null)
        } catch (err) {
            toast({
                title: "Error",
                description: err instanceof Error ? err.message : "Failed to delete template",
                variant: "destructive",
            })
        }
    }

    // Subtask helpers
    const handleAddSubtask = () => {
        setTemplateForm((prev) => ({
            ...prev,
            subtasks: [...prev.subtasks, { title: "", due_offset_days: 7 }],
        }))
    }

    const handleRemoveSubtask = (index: number) => {
        setTemplateForm((prev) => ({
            ...prev,
            subtasks: prev.subtasks.filter((_, i) => i !== index),
        }))
    }

    const handleSubtaskChange = (index: number, field: "title" | "due_offset_days", value: string | number) => {
        setTemplateForm((prev) => ({
            ...prev,
            subtasks: prev.subtasks.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
        }))
    }

    const handleSave = async () => {
        await onUpdate({
            id: category.id,
            name: editForm.name,
            description: editForm.description,
            icon: editForm.icon,
            color: editForm.color,
            requires_academic_context: editForm.requiresAcademicContext,
        })
        setIsEditOpen(false)
    }

    return (
        <div className="h-full flex flex-col bg-linear-to-br from-background via-background to-accent/20">
            {/* Decorative Gradient */}
            <div className={cn("absolute inset-x-0 top-0 h-48 bg-linear-to-b pointer-events-none", colors.gradient)} />

            {/* Header */}
            <div className="relative px-6 pt-6 pb-4">
                <div className="flex items-center gap-3 mb-6">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onBack}
                        className="h-8 w-8 rounded-full"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div className="flex-1" />
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditOpen(true)}
                        className="h-8 gap-1.5 text-xs"
                    >
                        <Settings className="w-3.5 h-3.5" />
                        Edit
                    </Button>
                </div>

                {/* Category Header */}
                <div className="flex items-start gap-4">
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={cn(
                            "w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl",
                            colors.bg
                        )}
                    >
                        <IconComponent className={cn("w-8 h-8", colors.text)} />
                    </motion.div>
                    <div className="flex-1 min-w-0">
                        <motion.h1
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="text-2xl font-bold tracking-tight flex items-center gap-2"
                        >
                            {category.name}
                            {!category.isActive && (
                                <Badge variant="outline" className="text-xs">
                                    Inactive
                                </Badge>
                            )}
                        </motion.h1>
                        <motion.p
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.05 }}
                            className="text-sm text-muted-foreground mt-1 line-clamp-2"
                        >
                            {category.description || "No description"}
                        </motion.p>
                    </div>
                </div>

                {/* Stats Row */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 gap-3 mt-6"
                >
                    {[
                        { label: "Tasks", value: category.taskCount, icon: Zap },
                        { label: "Templates", value: category.templates?.length || 0, icon: ListTree },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-3 text-center"
                        >
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
                {/* Quick Settings */}
                <Collapsible open={settingsOpen} onOpenChange={setSettingsOpen}>
                    <CollapsibleTrigger asChild>
                        <button className="w-full flex items-center justify-between py-3 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
                            Quick Settings
                            <ChevronDown
                                className={cn(
                                    "w-4 h-4 transition-transform",
                                    settingsOpen && "rotate-180"
                                )}
                            />
                        </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-3 pb-4"
                        >
                            {/* Active Toggle */}
                            <div className="flex items-center justify-between p-3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "w-8 h-8 rounded-lg flex items-center justify-center",
                                        category.isActive ? "bg-emerald-500/10" : "bg-muted"
                                    )}>
                                        <Power className={cn(
                                            "w-4 h-4",
                                            category.isActive ? "text-emerald-500" : "text-muted-foreground"
                                        )} />
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium">Category Status</div>
                                        <div className="text-xs text-muted-foreground">
                                            {category.isActive ? "Active and visible" : "Hidden from task creation"}
                                        </div>
                                    </div>
                                </div>
                                <Switch
                                    checked={category.isActive}
                                    onCheckedChange={() => onToggleActive(category.id)}
                                />
                            </div>

                            {/* Academic Context */}
                            <div className="flex items-center justify-between p-3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "w-8 h-8 rounded-lg flex items-center justify-center",
                                        category.requiresAcademicContext ? "bg-violet-500/10" : "bg-muted"
                                    )}>
                                        <GraduationCap className={cn(
                                            "w-4 h-4",
                                            category.requiresAcademicContext ? "text-violet-500" : "text-muted-foreground"
                                        )} />
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium">Academic Context</div>
                                        <div className="text-xs text-muted-foreground">
                                            {category.requiresAcademicContext ? "Required for tasks" : "Not required"}
                                        </div>
                                    </div>
                                </div>
                                <Badge variant={category.requiresAcademicContext ? "default" : "secondary"}>
                                    {category.requiresAcademicContext ? "On" : "Off"}
                                </Badge>
                            </div>
                        </motion.div>
                    </CollapsibleContent>
                </Collapsible>

                <Separator className="my-2" />

                {/* Templates Section */}
                <div className="py-3">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-sm font-semibold">Templates</h3>
                            <p className="text-xs text-muted-foreground">
                                Reusable subtask workflows
                            </p>
                        </div>
                        <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1"
                            onClick={handleOpenCreateTemplate}
                        >
                            <Plus className="w-3 h-3" />
                            Add
                        </Button>
                    </div>

                    {category.templates && category.templates.length > 0 ? (
                        <div className="space-y-2">
                            {category.templates.map((template, i) => (
                                <motion.div
                                    key={template.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="group p-3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl hover:border-primary/30 transition-all cursor-pointer"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm truncate">{template.name}</div>
                                            <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                                {template.description || "No description"}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                onClick={() => setViewingTemplate(template)}
                                            >
                                                <Eye className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                onClick={() => handleEditTemplate(template)}
                                            >
                                                <Pencil className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7"
                                                onClick={() => setDeleteTemplateId(template.id)}
                                            >
                                                <Trash2 className="w-3.5 h-3.5 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Badge variant="secondary" className="text-[10px] h-5">
                                            {template.subtasks.length} subtasks
                                        </Badge>
                                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {template.createdAt}
                                        </span>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center border-2 border-dashed border-border/50 rounded-xl">
                            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-2">
                                <ListTree className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <p className="text-sm text-muted-foreground">No templates yet</p>
                            <p className="text-xs text-muted-foreground/70">Create your first template</p>
                        </div>
                    )}
                </div>

                <Separator className="my-2" />

                {/* Danger Zone */}
                <div className="py-3">
                    <div className="p-4 border border-destructive/30 bg-destructive/5 rounded-xl">
                        <div className="flex items-center gap-2 text-destructive text-sm font-semibold mb-2">
                            <Trash2 className="w-4 h-4" />
                            Danger Zone
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">
                            Deleting this category is permanent and cannot be undone.
                        </p>
                        <Button
                            variant="destructive"
                            size="sm"
                            className="h-8 text-xs"
                            disabled={category.taskCount > 0 || isDeleting}
                            onClick={() => onDelete(category)}
                        >
                            {isDeleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            {isDeleting ? "Deleting..." : "Delete Category"}
                        </Button>
                        {category.taskCount > 0 && (
                            <p className="text-[10px] text-muted-foreground mt-2">
                                Cannot delete: {category.taskCount} active tasks
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Edit Category Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-primary" />
                            Edit Category
                        </DialogTitle>
                        <DialogDescription>
                            Customize your category's appearance and settings.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm(p => ({ ...p, name: e.target.value }))}
                                placeholder="Category name"
                                disabled={isUpdating}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                                value={editForm.description}
                                onChange={(e) => setEditForm(p => ({ ...p, description: e.target.value }))}
                                placeholder="Brief description..."
                                disabled={isUpdating}
                                rows={2}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Icon</Label>
                                <IconPicker
                                    value={editForm.icon}
                                    onChange={(v) => setEditForm(p => ({ ...p, icon: v }))}
                                    disabled={isUpdating}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Color</Label>
                                <Select
                                    value={editForm.color}
                                    onValueChange={(v) => setEditForm(p => ({ ...p, color: v }))}
                                    disabled={isUpdating}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {colorOptions.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                <div className="flex items-center gap-2">
                                                    <div className={cn("w-3 h-3 rounded-full", opt.class)} />
                                                    {opt.label}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div>
                                <Label className="text-sm">Requires Academic Context</Label>
                                <p className="text-xs text-muted-foreground">
                                    Tasks need year and semester
                                </p>
                            </div>
                            <Switch
                                checked={editForm.requiresAcademicContext}
                                onCheckedChange={(v) => setEditForm(p => ({ ...p, requiresAcademicContext: v }))}
                                disabled={isUpdating}
                            />
                        </div>
                        {editForm.requiresAcademicContext && (
                            <div>
                                <p className="text-xs text-muted-foreground mb-2">Preview:</p>
                                <AcademicContextSelector
                                    academicYearId=""
                                    semesterId=""
                                    onAcademicYearChange={() => { }}
                                    onSemesterChange={() => { }}
                                    showSubject={false}
                                    disabled={true}
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} disabled={isUpdating}>
                            {isUpdating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Create/Edit Template Dialog */}
            <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <ListTree className="w-5 h-5 text-primary" />
                            {editingTemplate ? "Edit Template" : "Create Template"}
                        </DialogTitle>
                        <DialogDescription>
                            {editingTemplate
                                ? "Update the template details and subtasks"
                                : "Create a reusable task template with predefined subtasks"
                            }
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Template Name *</Label>
                            <Input
                                value={templateForm.name}
                                onChange={(e) => setTemplateForm(p => ({ ...p, name: e.target.value }))}
                                placeholder="e.g., Standard Paper Marking Workflow"
                                disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                                value={templateForm.description}
                                onChange={(e) => setTemplateForm(p => ({ ...p, description: e.target.value }))}
                                placeholder="Brief description of what this template is for..."
                                rows={2}
                                disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label>Subtasks</Label>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddSubtask}
                                    disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                                >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Subtask
                                </Button>
                            </div>
                            <div className="space-y-2 max-h-[300px] overflow-y-auto">
                                {templateForm.subtasks.map((subtask, index) => (
                                    <div key={index} className="flex items-center gap-2 p-2 bg-muted/30 rounded-lg">
                                        <Input
                                            value={subtask.title}
                                            onChange={(e) => handleSubtaskChange(index, "title", e.target.value)}
                                            placeholder="Subtask title"
                                            className="flex-1"
                                            disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                                        />
                                        <div className="flex items-center gap-1">
                                            <Input
                                                type="number"
                                                value={subtask.due_offset_days}
                                                onChange={(e) =>
                                                    handleSubtaskChange(index, "due_offset_days", Number.parseInt(e.target.value) || 0)
                                                }
                                                className="w-20"
                                                min={1}
                                                disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                                            />
                                            <span className="text-xs text-muted-foreground whitespace-nowrap">days</span>
                                        </div>
                                        {templateForm.subtasks.length > 1 && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleRemoveSubtask(index)}
                                                disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                                            >
                                                <X className="h-4 w-4 text-destructive" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Due offset is the number of days from task creation when the subtask should be due.
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveTemplate}
                            disabled={createTemplateMutation.isPending || updateTemplateMutation.isPending}
                        >
                            {(createTemplateMutation.isPending || updateTemplateMutation.isPending) && (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            )}
                            {editingTemplate ? "Save Changes" : "Create Template"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* View Template Dialog */}
            <Dialog open={!!viewingTemplate} onOpenChange={() => setViewingTemplate(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{viewingTemplate?.name}</DialogTitle>
                        <DialogDescription>{viewingTemplate?.description || "No description"}</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>Created by {viewingTemplate?.createdBy}</span>
                            <span>•</span>
                            <span>{viewingTemplate?.createdAt}</span>
                        </div>
                        <div className="space-y-2">
                            <Label>Subtasks ({viewingTemplate?.subtasks.length})</Label>
                            <div className="space-y-2 border rounded-lg p-3">
                                {viewingTemplate?.subtasks.map((subtask, index) => (
                                    <div key={index} className="flex items-center justify-between py-1">
                                        <span className="text-sm">{subtask.title}</span>
                                        <Badge variant="secondary">{subtask.dueOffset} days</Badge>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setViewingTemplate(null)}>
                            Close
                        </Button>
                        <Button
                            onClick={() => {
                                if (viewingTemplate) {
                                    handleEditTemplate(viewingTemplate)
                                    setViewingTemplate(null)
                                }
                            }}
                        >
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit Template
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Template Confirmation */}
            <AlertDialog open={!!deleteTemplateId} onOpenChange={() => setDeleteTemplateId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Template</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this template? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteTemplate}
                            className="bg-destructive text-destructive-foreground"
                        >
                            {deleteTemplateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
