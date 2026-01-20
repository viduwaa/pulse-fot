"use client"

import { useState, useEffect, useCallback } from "react"
import {
    CalendarIcon,
    Check,
    FileText,
    ListTodo,
    ChevronRight,
    ChevronLeft,
    Circle,
    CheckCircle2,
    AlertCircle,
    Plus,
    Trash2,
    Loader2,
    GraduationCap,
    Save,
    ChevronsUpDown,
} from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth/auth-context"
import {
    useAcademicYears,
    useDepartments,
    useCategories,
    useActiveUsers,
    useCreateTask,
    useCreateCategory,
    useCreateTemplate,

    CategoryTemplate,
    TaskCategoryData as ApiCategory
} from "@/lib/hooks/api"
import { AcademicContextSelector } from "./academic-context-selector"
import { getIconByName, normalizeLegacyIcon } from "@/components/ui/icon-picker"

const getColorClasses = (color: string) => {
    const colorMap: Record<string, { bg: string; text: string; glow: string; border: string }> = {
        primary: { bg: "bg-blue-500/10", text: "text-blue-500", glow: "shadow-blue-500/20", border: "border-blue-500/30" },
        success: { bg: "bg-emerald-500/10", text: "text-emerald-500", glow: "shadow-emerald-500/20", border: "border-emerald-500/30" },
        warning: { bg: "bg-amber-500/10", text: "text-amber-500", glow: "shadow-amber-500/20", border: "border-amber-500/30" },
        destructive: { bg: "bg-red-500/10", text: "text-red-500", glow: "shadow-red-500/20", border: "border-red-500/30" },
        purple: { bg: "bg-violet-500/10", text: "text-violet-500", glow: "shadow-violet-500/20", border: "border-violet-500/30" },
        cyan: { bg: "bg-cyan-500/10", text: "text-cyan-500", glow: "shadow-cyan-500/20", border: "border-cyan-500/30" },
    }
    return colorMap[color] || colorMap.primary
}

// Types for API responses
interface ApiDepartment {
    id: string
    code: string
    name: string
    full_name: string | null
    color: string | null
}


interface ApiUser {
    id: string
    first_name: string
    last_name: string
    full_name: string
    avatar_url: string | null
    role: string
    lecturer_type: string | null
    department_id: string
    department: { id: string; code: string; name: string } | null
}

interface SubtaskInput {
    id: string
    title: string
    assigneeId: string
    dueDate?: Date
}

interface CreateTaskModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onTaskCreated?: () => void
}

type WizardStep = "details" | "subtasks" | "review"

const WIZARD_STEPS: { id: WizardStep; label: string; icon: typeof FileText }[] = [
    { id: "details", label: "Task Details", icon: FileText },
    { id: "subtasks", label: "Subtasks", icon: ListTodo },
    { id: "review", label: "Review", icon: Check },
]

export function CreateTaskModal({
    open,
    onOpenChange,
    onTaskCreated,
}: CreateTaskModalProps) {
    const { toast } = useToast()
    const { profile } = useAuth()
    const [currentStep, setCurrentStep] = useState<WizardStep>("details")

    // Task details
    const [taskName, setTaskName] = useState("")
    const [categoryId, setCategoryId] = useState("")
    const [description, setDescription] = useState("")
    const [deadline, setDeadline] = useState<Date>()
    const [priority, setPriority] = useState("")
    const [selectedDepartmentId, setSelectedDepartmentId] = useState("")

    // Academic context state
    const [academicYearId, setAcademicYearId] = useState("")
    const [semesterId, setSemesterId] = useState("")
    const [subjectId, setSubjectId] = useState("")
    const [includeAcademicContext, setIncludeAcademicContext] = useState(false)

    // Subtasks
    const [subtasks, setSubtasks] = useState<SubtaskInput[]>([])
    const [newSubtaskTitle, setNewSubtaskTitle] = useState("")

    // Delegation mode - for admins to delegate subtask management to a project leader
    const [delegateToProjectLeader, setDelegateToProjectLeader] = useState(false)
    const [delegatedProjectLeaderId, setDelegatedProjectLeaderId] = useState("")

    // Validation state
    const [showErrors, setShowErrors] = useState(false)

    // Create category inline state
    const [showCreateCategory, setShowCreateCategory] = useState(false)
    const [newCategoryName, setNewCategoryName] = useState("")

    // Save template state
    const [showSaveTemplate, setShowSaveTemplate] = useState(false)
    const [templateName, setTemplateName] = useState("")

    // TanStack Query Data
    const { data: departments = [], isLoading: isLoadingDepts } = useDepartments()
    const { data: categories = [], isLoading: isLoadingCats, refetch: refetchCategories } = useCategories()
    // Fetch all active users (higher limit) to support "visiting lecturers" from other departments
    const { data: users = [], isLoading: isLoadingUsers } = useActiveUsers()
    const { data: academicYears = [], isLoading: isLoadingYears } = useAcademicYears()

    // Mutations
    const { mutateAsync: createTask, isPending: isCreatingTask } = useCreateTask()
    const { mutateAsync: createCategory, isPending: isCreatingCategory } = useCreateCategory()
    const { mutateAsync: createTemplate, isPending: isSavingTemplate } = useCreateTemplate()

    const isLoadingData = isLoadingDepts || isLoadingCats || isLoadingUsers || isLoadingYears

    // Permissions
    const isSuperAdmin = profile?.role === "super_admin"
    const isProjectLeader = profile?.role === "project_leader"
    const canSelectDepartment = isSuperAdmin

    // Get selected category data
    const selectedCategory = categories.find((c) => c.id === categoryId)
    const requiresAcademic = selectedCategory?.requires_academic_context ?? false

    // For the assignee pool, we show ALL users to support "visiting lecturers"
    // but we can sort them so that users from the selected department appear first
    const availableUsers = [...users].sort((a, b) => {
        if (a.department_id === selectedDepartmentId && b.department_id !== selectedDepartmentId) return -1
        if (a.department_id !== selectedDepartmentId && b.department_id === selectedDepartmentId) return 1
        return a.full_name.localeCompare(b.full_name)
    })

    // Filter users to get only project leaders for delegation dropdown
    const projectLeaders = users.filter((u) => u.role === "project_leader")

    // Can delegate only if user is super_admin or admin
    const canDelegate = isSuperAdmin || profile?.role === "admin"

    // Set department for non-super-admins
    useEffect(() => {
        if (!canSelectDepartment && profile?.departmentId) {
            setSelectedDepartmentId(profile.departmentId)
        }
    }, [canSelectDepartment, profile?.departmentId])

    const validateStep = (step: WizardStep): { valid: boolean; errors: string[] } => {
        const errors: string[] = []

        switch (step) {
            case "details":
                if (!taskName.trim()) errors.push("Task name is required")
                if (!categoryId) errors.push("Category is required")
                if (!deadline) errors.push("Deadline is required")
                if (!priority) errors.push("Priority is required")
                if (!selectedDepartmentId) errors.push("Department is required")

                if (requiresAcademic || includeAcademicContext) {
                    if (!academicYearId) errors.push("Academic year is required")
                    if (!semesterId) errors.push("Semester is required")
                }
                break
            case "subtasks":
                // If delegating to a project leader, only require PL selection
                if (delegateToProjectLeader) {
                    if (!delegatedProjectLeaderId) {
                        errors.push("Please select a project leader to delegate subtask management")
                    }
                } else {
                    // Otherwise require subtasks with assignees
                    if (subtasks.length === 0) {
                        errors.push("At least one subtask is required")
                    }
                    const subtasksWithoutAssignee = subtasks.filter((s) => !s.assigneeId)
                    if (subtasksWithoutAssignee.length > 0) {
                        errors.push("All subtasks must have an assignee")
                    }
                }
                break
        }

        return { valid: errors.length === 0, errors }
    }

    const currentStepIndex = WIZARD_STEPS.findIndex((s) => s.id === currentStep)

    const goToNextStep = () => {
        const validation = validateStep(currentStep)
        if (!validation.valid) {
            setShowErrors(true)
            toast({
                title: "Please complete required fields",
                description: `${validation.errors.length} field(s) need your attention`,
                variant: "destructive",
            })
            return
        }

        setShowErrors(false)
        const nextIndex = currentStepIndex + 1
        if (nextIndex < WIZARD_STEPS.length) {
            setCurrentStep(WIZARD_STEPS[nextIndex].id)
        }
    }

    const goToPrevStep = () => {
        const prevIndex = currentStepIndex - 1
        if (prevIndex >= 0) {
            setCurrentStep(WIZARD_STEPS[prevIndex].id)
        }
    }

    const goToStep = (step: WizardStep) => {
        const targetIndex = WIZARD_STEPS.findIndex((s) => s.id === step)
        if (targetIndex <= currentStepIndex) {
            setCurrentStep(step)
        } else {
            for (let i = currentStepIndex; i < targetIndex; i++) {
                const validation = validateStep(WIZARD_STEPS[i].id)
                if (!validation.valid) {
                    toast({
                        title: "Please complete previous steps",
                        description: validation.errors[0],
                        variant: "destructive",
                    })
                    return
                }
            }
            setCurrentStep(step)
        }
    }

    const handleAddSubtask = () => {
        if (!newSubtaskTitle.trim()) return
        setSubtasks((prev) => [
            ...prev,
            {
                id: `subtask-${Date.now()}`,
                title: newSubtaskTitle.trim(),
                assigneeId: "",
                dueDate: undefined,
            },
        ])
        setNewSubtaskTitle("")
    }

    const handleRemoveSubtask = (id: string) => {
        setSubtasks((prev) => prev.filter((s) => s.id !== id))
    }

    const handleSubtaskAssigneeChange = (subtaskId: string, assigneeId: string) => {
        setSubtasks((prev) => prev.map((s) => (s.id === subtaskId ? { ...s, assigneeId } : s)))
    }

    const handleSubtaskDueDateChange = (subtaskId: string, dueDate: Date | undefined) => {
        setSubtasks((prev) => prev.map((s) => (s.id === subtaskId ? { ...s, dueDate } : s)))
    }

    const handleLoadTemplate = (template: CategoryTemplate) => {
        const now = Date.now()
        const subtasksToLoad = template.subtasks || []
        const newSubtasks: SubtaskInput[] = subtasksToLoad.map((s: any, index: number) => ({
            id: `subtask-${now}-${index}`,
            title: s.title,
            assigneeId: "",
            dueDate: (s.due_offset_days !== null && s.due_offset_days !== undefined)
                ? new Date(now + s.due_offset_days * 24 * 60 * 60 * 1000)
                : undefined,
        }))
        setSubtasks(newSubtasks)
        toast({
            title: "Template Loaded",
            description: `Loaded ${subtasksToLoad.length} subtasks. Please assign team members.`,
        })
    }

    const handleCreateCategory = async () => {
        if (!newCategoryName.trim()) return

        try {
            // Generate code from name (uppercase, replace spaces with underscores)
            const code = newCategoryName.trim().toUpperCase().replace(/\s+/g, '_').slice(0, 20)

            const result = await createCategory({
                name: newCategoryName.trim(),
                code,
                color: 'primary',
            })

            toast({
                title: "Category Created",
                description: `"${newCategoryName}" has been created.`,
            })

            // Refetch categories and select the new one
            await refetchCategories()
            setCategoryId(result.id)
            setNewCategoryName("")
            setShowCreateCategory(false)
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : 'Failed to create category',
                variant: "destructive",
            })
        }
    }

    const handleSaveTemplate = async () => {
        if (!templateName.trim() || !categoryId || subtasks.length === 0) return

        try {
            const now = Date.now()
            await createTemplate({
                name: templateName.trim(),
                category_id: categoryId,
                subtasks: subtasks.map((s, index) => ({
                    title: s.title,
                    due_offset_days: s.dueDate
                        ? Math.ceil((s.dueDate.getTime() - now) / (24 * 60 * 60 * 1000))
                        : undefined,
                })),
            })

            toast({
                title: "Template Saved",
                description: `"${templateName}" saved to ${selectedCategory?.name || 'category'}.`,
            })

            // Refetch categories to update templates
            await refetchCategories()
            setTemplateName("")
            setShowSaveTemplate(false)
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : 'Failed to save template',
                variant: "destructive",
            })
        }
    }

    const handleCategoryChange = (value: string) => {
        if (value === "__create_new__") {
            setShowCreateCategory(true)
        } else {
            setCategoryId(value)
        }
    }

    const handleSubmit = async () => {
        // Validate all steps
        for (const step of WIZARD_STEPS.slice(0, -1)) {
            const validation = validateStep(step.id)
            if (!validation.valid) {
                toast({
                    title: "Missing Fields",
                    description: validation.errors[0],
                    variant: "destructive",
                })
                setCurrentStep(step.id)
                return
            }
        }

        try {
            // Determine assignees and subtasks based on delegation mode
            const taskAssignees = delegateToProjectLeader
                ? [delegatedProjectLeaderId]  // Only assign to project leader
                : [...new Set(subtasks.map((s) => s.assigneeId))].filter(id => !!id)

            const taskSubtasks = delegateToProjectLeader
                ? []  // No subtasks - project leader will create them
                : subtasks.map((s) => ({
                    title: s.title,
                    assignee_id: s.assigneeId || undefined,
                    due_date: s.dueDate?.toISOString(),
                }))

            await createTask({
                title: taskName,
                description,
                priority,
                category_id: categoryId,
                department_id: selectedDepartmentId,
                due_date: deadline?.toISOString() || "",
                start_date: new Date().toISOString(),
                academic_year_id: ((requiresAcademic || includeAcademicContext) && academicYearId) ? academicYearId : undefined,
                semester_id: ((requiresAcademic || includeAcademicContext) && semesterId) ? semesterId : undefined,
                subject_id: ((requiresAcademic || includeAcademicContext) && subjectId) ? subjectId : undefined,
                subtasks: taskSubtasks,
                assignees: taskAssignees,
                delegated_to: delegateToProjectLeader ? delegatedProjectLeaderId : undefined,
            })

            const successMessage = delegateToProjectLeader
                ? `"${taskName}" has been assigned to a project leader for subtask management.`
                : `"${taskName}" has been created with ${subtasks.length} subtask(s).`

            toast({
                title: "Task Created Successfully",
                description: successMessage,
            })

            resetForm()
            onOpenChange(false)
            onTaskCreated?.()
        } catch (error) {
            console.error('Task creation error:', error)
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : 'Failed to create task',
                variant: "destructive",
            })
        }
    }

    const resetForm = () => {
        setTaskName("")
        setCategoryId("")
        setDescription("")
        setDeadline(undefined)
        setPriority("")
        setSelectedDepartmentId(canSelectDepartment ? "" : (profile?.departmentId || ""))
        setAcademicYearId("")
        setSemesterId("")
        setSubjectId("")
        setIncludeAcademicContext(false)
        setSubtasks([])
        setNewSubtaskTitle("")
        setDelegateToProjectLeader(false)
        setDelegatedProjectLeaderId("")
        setCurrentStep("details")
        setShowErrors(false) // Reset validation state
    }

    const getStepStatus = (step: WizardStep): "complete" | "current" | "upcoming" | "error" => {
        const stepIndex = WIZARD_STEPS.findIndex((s) => s.id === step)
        if (stepIndex < currentStepIndex) {
            const validation = validateStep(step)
            return validation.valid ? "complete" : "error"
        }
        if (stepIndex === currentStepIndex) return "current"
        return "upcoming"
    }

    // Get department and category names for review
    const selectedDept = departments.find((d) => d.id === selectedDepartmentId)
    const selectedCat = categories.find((c) => c.id === categoryId)

    if (isLoadingData && open) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader className="sr-only">
                        <DialogTitle>Loading</DialogTitle>
                    </DialogHeader>
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        <span className="ml-3 text-muted-foreground">Loading...</span>
                    </div>
                </DialogContent>
            </Dialog>
        )
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(open) => {
                if (!open) resetForm()
                onOpenChange(open)
            }}
        >
            <DialogContent className="sm:max-w-[900px] h-[85vh] flex flex-col p-0">
                <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
                    <DialogTitle className="font-display text-xl">Create New Task</DialogTitle>
                    <DialogDescription>
                        {isSuperAdmin
                            ? "Create a task with subtasks and assign team members across all departments."
                            : `Create a task with subtasks for your department.`}
                    </DialogDescription>
                </DialogHeader>

                {/* Step Indicator */}
                <div className="px-6 py-4 bg-muted/30 border-b shrink-0">
                    <div className="flex items-center justify-between">
                        {WIZARD_STEPS.map((step, index) => {
                            const status = getStepStatus(step.id)
                            const Icon = step.icon

                            return (
                                <div key={step.id} className="flex items-center flex-1">
                                    <button
                                        onClick={() => goToStep(step.id)}
                                        className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors",
                                            status === "current" && "bg-primary text-primary-foreground",
                                            status === "complete" && "bg-primary/10 text-primary hover:bg-primary/20",
                                            status === "error" && "bg-destructive/10 text-destructive",
                                            status === "upcoming" && "text-muted-foreground hover:bg-muted",
                                        )}
                                    >
                                        <div className="flex items-center justify-center w-6 h-6">
                                            {status === "complete" ? (
                                                <CheckCircle2 className="w-5 h-5" />
                                            ) : status === "error" ? (
                                                <AlertCircle className="w-5 h-5" />
                                            ) : status === "current" ? (
                                                <Icon className="w-5 h-5" />
                                            ) : (
                                                <Circle className="w-5 h-5" />
                                            )}
                                        </div>
                                        <span className="text-sm font-medium hidden sm:inline">{step.label}</span>
                                    </button>
                                    {index < WIZARD_STEPS.length - 1 && (
                                        <div
                                            className={cn(
                                                "flex-1 h-0.5 mx-2",
                                                status === "complete" || status === "current" ? "bg-primary/30" : "bg-border",
                                            )}
                                        />
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
                    {/* Step 1: Task Details */}
                    {currentStep === "details" && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2 space-y-2">
                                    <Label htmlFor="taskName" className={showErrors && !taskName.trim() ? "text-destructive" : ""}>
                                        Task Name *
                                    </Label>
                                    <Input
                                        id="taskName"
                                        placeholder="e.g., Mark IT3050 Final Exam Papers"
                                        value={taskName}
                                        onChange={(e) => setTaskName(e.target.value)}
                                        className={showErrors && !taskName.trim() ? "border-destructive focus-visible:ring-destructive" : ""}
                                    />
                                    {showErrors && !taskName.trim() && (
                                        <p className="text-xs text-destructive flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> Task name is required
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label className={showErrors && !categoryId ? "text-destructive" : ""}>Category *</Label>
                                    {!showCreateCategory ? (
                                        <Select value={categoryId} onValueChange={handleCategoryChange}>
                                            <SelectTrigger className={showErrors && !categoryId ? "border-destructive focus:ring-destructive" : ""}>
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map((cat) => {
                                                    const IconComponent = getIconByName(normalizeLegacyIcon(cat.icon || ""))
                                                    const colors = getColorClasses(cat.color || "primary")
                                                    return (
                                                        <SelectItem key={cat.id} value={cat.id}>
                                                            <div className="flex items-center gap-2">
                                                                <div className={cn(
                                                                    "w-6 h-6 rounded flex items-center justify-center",
                                                                    colors.bg
                                                                )}>
                                                                    <IconComponent className={cn("w-3.5 h-3.5", colors.text)} />
                                                                </div>
                                                                <span className="font-medium text-sm">{cat.name}</span>
                                                                {cat.requires_academic_context && (
                                                                    <GraduationCap className="w-3 h-3 text-muted-foreground ml-1" />
                                                                )}
                                                            </div>
                                                        </SelectItem>
                                                    )
                                                })}
                                                <SelectItem value="__create_new__">
                                                    <div className="flex items-center gap-2 text-primary">
                                                        <Plus className="w-4 h-4" />
                                                        <span className="font-medium text-sm">Create New Category</span>
                                                    </div>
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Enter category name..."
                                                value={newCategoryName}
                                                onChange={(e) => setNewCategoryName(e.target.value)}
                                                onKeyDown={(e) => e.key === "Enter" && handleCreateCategory()}
                                                autoFocus
                                            />
                                            <Button
                                                size="sm"
                                                onClick={handleCreateCategory}
                                                disabled={!newCategoryName.trim() || isCreatingCategory}
                                            >
                                                {isCreatingCategory ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <Check className="w-4 h-4" />
                                                )}
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => {
                                                    setShowCreateCategory(false)
                                                    setNewCategoryName("")
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    )}
                                    {showErrors && !categoryId && (
                                        <p className="text-xs text-destructive flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> Category is required
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label className={showErrors && !selectedDepartmentId ? "text-destructive" : ""}>Department *</Label>
                                    <Select
                                        value={selectedDepartmentId}
                                        onValueChange={(val) => {
                                            setSelectedDepartmentId(val)
                                            // Reset subtask assignees when department changes
                                            setSubtasks((prev) => prev.map((s) => ({ ...s, assigneeId: "" })))
                                        }}
                                        disabled={!canSelectDepartment}
                                    >
                                        <SelectTrigger className={showErrors && !selectedDepartmentId ? "border-destructive" : ""}>
                                            <SelectValue placeholder="Select department" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {departments.map((dept) => (
                                                <SelectItem key={dept.id} value={dept.id}>
                                                    {dept.name} ({dept.code})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {showErrors && !selectedDepartmentId && (
                                        <p className="text-xs text-destructive flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> Department is required
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label className={showErrors && !priority ? "text-destructive" : ""}>Priority *</Label>
                                    <Select value={priority} onValueChange={setPriority}>
                                        <SelectTrigger className={showErrors && !priority ? "border-destructive" : ""}>
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">
                                                <span className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                                    Low
                                                </span>
                                            </SelectItem>
                                            <SelectItem value="medium">
                                                <span className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-yellow-500" />
                                                    Medium
                                                </span>
                                            </SelectItem>
                                            <SelectItem value="high">
                                                <span className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                                                    High
                                                </span>
                                            </SelectItem>
                                            <SelectItem value="urgent">
                                                <span className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-red-500" />
                                                    Urgent
                                                </span>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {showErrors && !priority && (
                                        <p className="text-xs text-destructive flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> Priority is required
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label className={showErrors && !deadline ? "text-destructive" : ""}>Deadline *</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !deadline && "text-muted-foreground",
                                                    showErrors && !deadline && "border-destructive",
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {deadline ? format(deadline, "PPP") : "Pick a date"}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={deadline}
                                                onSelect={setDeadline}
                                                initialFocus
                                                disabled={(date) => date < new Date()}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {showErrors && !deadline && (
                                        <p className="text-xs text-destructive flex items-center gap-1">
                                            <AlertCircle className="w-3 h-3" /> Deadline is required
                                        </p>
                                    )}
                                </div>

                                <div className="col-span-2 space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        placeholder="Add task details and instructions..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        rows={3}
                                    />
                                </div>
                            </div>

                            {/* Academic Context Selection */}
                            {(requiresAcademic || includeAcademicContext) && (
                                <AcademicContextSelector
                                    academicYearId={academicYearId}
                                    semesterId={semesterId}
                                    subjectId={subjectId}
                                    onAcademicYearChange={setAcademicYearId}
                                    onSemesterChange={setSemesterId}
                                    onSubjectChange={setSubjectId}
                                    showSubject={true}
                                    required={true}
                                />
                            )}

                            {/* Academic Context Toggle */}
                            {!requiresAcademic && (
                                <div className="flex items-center justify-between p-4 rounded-lg border">
                                    <div>
                                        <Label>Include Academic Context</Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Link this task to an academic year, semester, or subject
                                        </p>
                                    </div>
                                    <Switch checked={includeAcademicContext} onCheckedChange={setIncludeAcademicContext} />
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 2: Subtasks */}
                    {currentStep === "subtasks" && (
                        <div className="space-y-6">
                            {/* Delegation Toggle - only for super_admin and admin */}
                            {canDelegate && projectLeaders.length > 0 && (
                                <div className="p-4 rounded-lg border bg-muted/30">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="font-medium">Delegate to Project Leader</Label>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                Assign a project leader to create and manage subtasks
                                            </p>
                                        </div>
                                        <Switch
                                            checked={delegateToProjectLeader}
                                            onCheckedChange={(checked) => {
                                                setDelegateToProjectLeader(checked)
                                                if (!checked) {
                                                    setDelegatedProjectLeaderId("")
                                                }
                                            }}
                                        />
                                    </div>

                                    {delegateToProjectLeader && (
                                        <div className="mt-4">
                                            <Label className="text-sm">Select Project Leader</Label>
                                            <Select
                                                value={delegatedProjectLeaderId}
                                                onValueChange={setDelegatedProjectLeaderId}
                                            >
                                                <SelectTrigger className="mt-1.5">
                                                    <SelectValue placeholder="Select a project leader..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {projectLeaders.map((pl) => (
                                                        <SelectItem key={pl.id} value={pl.id}>
                                                            <div className="flex flex-col">
                                                                <span>{pl.full_name}</span>
                                                                {pl.department && (
                                                                    <span className="text-xs text-muted-foreground">
                                                                        {pl.department.name}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Show subtask creation UI only when NOT delegating */}
                            {!delegateToProjectLeader && (
                                <>
                                    {/* Load from Template */}
                                    {selectedCategory?.templates && selectedCategory.templates.length > 0 && (
                                        <div className="p-4 rounded-lg border bg-muted/30">
                                            <Label className="text-sm font-medium">Load from Template</Label>
                                            <div className="flex gap-2 mt-2 flex-wrap">
                                                {selectedCategory.templates.map((template: CategoryTemplate) => (
                                                    <Button
                                                        key={template.id}
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleLoadTemplate(template)}
                                                    >
                                                        {template.name} ({(template.subtasks || []).length} subtasks)
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Add Subtask */}
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Enter subtask title..."
                                            value={newSubtaskTitle}
                                            onChange={(e) => setNewSubtaskTitle(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
                                        />
                                        <Button onClick={handleAddSubtask} disabled={!newSubtaskTitle.trim()}>
                                            <Plus className="w-4 h-4 mr-1" />
                                            Add
                                        </Button>
                                    </div>

                                    {/* Subtask List */}
                                    <div className="space-y-3">
                                        {subtasks.length === 0 ? (
                                            <div className="text-center py-8 text-muted-foreground">
                                                <ListTodo className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                                <p>No subtasks added yet</p>
                                                <p className="text-sm">Add subtasks or load from a template</p>
                                            </div>
                                        ) : (
                                            <>
                                                {subtasks.map((subtask, index) => (
                                                    <div key={subtask.id} className="flex gap-3 items-start p-3 rounded-lg border bg-card">
                                                        <span className="text-sm font-medium text-muted-foreground w-6">
                                                            {index + 1}.
                                                        </span>
                                                        <div className="flex-1 space-y-2">
                                                            <p className="font-medium">{subtask.title}</p>
                                                            <div className="flex gap-2 flex-wrap">
                                                                <Popover>
                                                                    <PopoverTrigger asChild>
                                                                        <Button
                                                                            variant="outline"
                                                                            role="combobox"
                                                                            className="w-[200px] justify-between"
                                                                        >
                                                                            {subtask.assigneeId
                                                                                ? availableUsers.find((user) => user.id === subtask.assigneeId)?.full_name
                                                                                : "Select assignee"}
                                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                                        </Button>
                                                                    </PopoverTrigger>
                                                                    <PopoverContent className="w-[200px] p-0">
                                                                        <Command>
                                                                            <CommandInput placeholder="Search user..." />
                                                                            <CommandList>
                                                                                <CommandEmpty>No user found.</CommandEmpty>
                                                                                <CommandGroup>
                                                                                    {availableUsers.map((user) => (
                                                                                        <CommandItem
                                                                                            key={user.id}
                                                                                            value={user.full_name}
                                                                                            onSelect={() => handleSubtaskAssigneeChange(subtask.id, user.id)}
                                                                                        >
                                                                                            <Check
                                                                                                className={cn(
                                                                                                    "mr-2 h-4 w-4",
                                                                                                    subtask.assigneeId === user.id ? "opacity-100" : "opacity-0"
                                                                                                )}
                                                                                            />
                                                                                            {user.full_name}
                                                                                        </CommandItem>
                                                                                    ))}
                                                                                </CommandGroup>
                                                                            </CommandList>
                                                                        </Command>
                                                                    </PopoverContent>
                                                                </Popover>
                                                                <Popover>
                                                                    <PopoverTrigger asChild>
                                                                        <Button variant="outline" size="sm">
                                                                            <CalendarIcon className="w-4 h-4 mr-1" />
                                                                            {subtask.dueDate ? format(subtask.dueDate, "MMM d") : "Due date"}
                                                                        </Button>
                                                                    </PopoverTrigger>
                                                                    <PopoverContent className="w-auto p-0">
                                                                        <Calendar
                                                                            mode="single"
                                                                            selected={subtask.dueDate}
                                                                            onSelect={(d) => handleSubtaskDueDateChange(subtask.id, d)}
                                                                            disabled={(date) => date < new Date()}
                                                                        />
                                                                    </PopoverContent>
                                                                </Popover>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-destructive hover:text-destructive"
                                                            onClick={() => handleRemoveSubtask(subtask.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                ))}

                                                {categoryId && (
                                                    <div className="flex justify-end pt-2">
                                                        <Dialog open={showSaveTemplate} onOpenChange={setShowSaveTemplate}>
                                                            <DialogTrigger asChild>
                                                                <Button variant="outline" size="sm" className="gap-2">
                                                                    <Save className="w-4 h-4" />
                                                                    Save as Template
                                                                </Button>
                                                            </DialogTrigger>
                                                            <DialogContent className="sm:max-w-[400px]">
                                                                <DialogHeader>
                                                                    <DialogTitle>Save Subtasks as Template</DialogTitle>
                                                                    <DialogDescription>
                                                                        Create a reusable template for the "{selectedCat?.name}" category.
                                                                    </DialogDescription>
                                                                </DialogHeader>
                                                                <div className="space-y-4 py-4">
                                                                    <div className="space-y-2">
                                                                        <Label htmlFor="templateName">Template Name</Label>
                                                                        <Input
                                                                            id="templateName"
                                                                            placeholder="e.g., Standard Exam Process"
                                                                            value={templateName}
                                                                            onChange={(e) => setTemplateName(e.target.value)}
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <DialogFooter>
                                                                    <Button
                                                                        variant="outline"
                                                                        onClick={() => setShowSaveTemplate(false)}
                                                                    >
                                                                        Cancel
                                                                    </Button>
                                                                    <Button
                                                                        onClick={handleSaveTemplate}
                                                                        disabled={!templateName.trim() || isSavingTemplate}
                                                                    >
                                                                        {isSavingTemplate && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                                        Save Template
                                                                    </Button>
                                                                </DialogFooter>
                                                            </DialogContent>
                                                        </Dialog>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Delegation info message */}
                            {delegateToProjectLeader && delegatedProjectLeaderId && (
                                <div className="p-4 rounded-lg border border-primary/20 bg-primary/5 text-center">
                                    <p className="text-sm text-muted-foreground">
                                        The selected project leader will be assigned to this task and can create subtasks.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 3: Review */}
                    {currentStep === "review" && (
                        <div className="space-y-6">
                            <div className="p-4 rounded-lg border bg-muted/30">
                                <h3 className="font-semibold mb-4">Task Summary</h3>
                                <dl className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Task Name:</dt>
                                        <dd className="font-medium">{taskName}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Department:</dt>
                                        <dd className="font-medium">{selectedDept?.name} ({selectedDept?.code})</dd>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <dt className="text-muted-foreground">Category:</dt>
                                        <dd className="font-medium flex items-center gap-2">
                                            {(() => {
                                                const IconComponent = getIconByName(normalizeLegacyIcon(selectedCat?.icon || ""))
                                                const colors = getColorClasses(selectedCat?.color || "primary")
                                                return (
                                                    <>
                                                        <div className={cn(
                                                            "w-6 h-6 rounded flex items-center justify-center",
                                                            colors.bg
                                                        )}>
                                                            <IconComponent className={cn("w-3.5 h-3.5", colors.text)} />
                                                        </div>
                                                        {selectedCat?.name}
                                                    </>
                                                )
                                            })()}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Priority:</dt>
                                        <dd>
                                            <Badge className={cn(
                                                priority === "urgent" && "bg-red-500",
                                                priority === "high" && "bg-orange-500",
                                                priority === "medium" && "bg-yellow-500",
                                                priority === "low" && "bg-emerald-500",
                                            )}>
                                                {priority}
                                            </Badge>
                                        </dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Deadline:</dt>
                                        <dd className="font-medium">{deadline && format(deadline, "PPP")}</dd>
                                    </div>
                                    {delegateToProjectLeader ? (
                                        <div className="flex justify-between">
                                            <dt className="text-muted-foreground">Delegated To:</dt>
                                            <dd className="font-medium">
                                                {projectLeaders.find(pl => pl.id === delegatedProjectLeaderId)?.full_name || "Project Leader"}
                                            </dd>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex justify-between">
                                                <dt className="text-muted-foreground">Subtasks:</dt>
                                                <dd className="font-medium">{subtasks.length}</dd>
                                            </div>
                                            <div className="flex justify-between">
                                                <dt className="text-muted-foreground">Assignees:</dt>
                                                <dd className="font-medium">{new Set(subtasks.map(s => s.assigneeId)).size}</dd>
                                            </div>
                                        </>
                                    )}
                                </dl>
                            </div>

                            {description && (
                                <div className="p-4 rounded-lg border">
                                    <h4 className="font-medium mb-2">Description</h4>
                                    <p className="text-sm text-muted-foreground">{description}</p>
                                </div>
                            )}

                            {delegateToProjectLeader ? (
                                <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
                                    <h4 className="font-medium mb-2">Subtask Management</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Subtask creation has been delegated to{" "}
                                        <span className="font-medium text-foreground">
                                            {projectLeaders.find(pl => pl.id === delegatedProjectLeaderId)?.full_name || "the project leader"}
                                        </span>.
                                        They will create and assign subtasks after the task is created.
                                    </p>
                                </div>
                            ) : (
                                <div className="p-4 rounded-lg border">
                                    <h4 className="font-medium mb-3">Subtasks ({subtasks.length})</h4>
                                    <div className="space-y-2">
                                        {subtasks.map((subtask, idx) => {
                                            const assignee = users.find(u => u.id === subtask.assigneeId)
                                            return (
                                                <div key={subtask.id} className="flex items-center gap-2 text-sm">
                                                    <span className="text-muted-foreground">{idx + 1}.</span>
                                                    <span className="flex-1">{subtask.title}</span>
                                                    <Badge variant="outline">{assignee?.full_name || "Unassigned"}</Badge>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <DialogFooter className="px-6 py-4 border-t shrink-0">
                    <div className="flex justify-between w-full">
                        <Button
                            variant="outline"
                            onClick={goToPrevStep}
                            disabled={currentStepIndex === 0}
                        >
                            <ChevronLeft className="w-4 h-4 mr-1" />
                            Back
                        </Button>
                        <div className="flex gap-2">
                            <Button variant="ghost" onClick={() => onOpenChange(false)}>
                                Cancel
                            </Button>
                            {currentStep !== "review" ? (
                                <Button onClick={goToNextStep}>
                                    Next
                                    <ChevronRight className="w-4 h-4 ml-1" />
                                </Button>
                            ) : (
                                <Button onClick={handleSubmit} disabled={isCreatingTask}>
                                    {isCreatingTask ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        "Create Task"
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
