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
} from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth/auth-context"

// Types for API responses
interface ApiDepartment {
    id: string
    code: string
    name: string
    full_name: string | null
    color: string | null
}

interface ApiCategory {
    id: string
    name: string
    code: string
    color: string | null
    icon: string | null
    requires_academic_context: boolean
    templates: ApiTemplate[]
}

interface ApiTemplate {
    id: string
    name: string
    subtasks: ApiTemplateSubtask[]
}

interface ApiTemplateSubtask {
    id: string
    title: string
    due_offset_days: number | null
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
    const [isSubmitting, setIsSubmitting] = useState(false)

    // API Data
    const [departments, setDepartments] = useState<ApiDepartment[]>([])
    const [categories, setCategories] = useState<ApiCategory[]>([])
    const [users, setUsers] = useState<ApiUser[]>([])
    const [isLoadingData, setIsLoadingData] = useState(true)

    // Task details
    const [taskName, setTaskName] = useState("")
    const [categoryId, setCategoryId] = useState("")
    const [description, setDescription] = useState("")
    const [deadline, setDeadline] = useState<Date>()
    const [priority, setPriority] = useState("")
    const [selectedDepartmentId, setSelectedDepartmentId] = useState("")

    // Academic context
    const [includeAcademicContext, setIncludeAcademicContext] = useState(false)

    // Subtasks
    const [subtasks, setSubtasks] = useState<SubtaskInput[]>([])
    const [newSubtaskTitle, setNewSubtaskTitle] = useState("")

    // Permissions
    const isSuperAdmin = profile?.role === "super_admin"
    const canSelectDepartment = isSuperAdmin

    // Get selected category data
    const selectedCategory = categories.find((c) => c.id === categoryId)
    const requiresAcademic = selectedCategory?.requires_academic_context ?? false

    // Filter users by selected department
    const availableUsers = selectedDepartmentId
        ? users.filter((u) => u.department_id === selectedDepartmentId)
        : users

    // Fetch data when modal opens
    useEffect(() => {
        if (open) {
            fetchData()
        }
    }, [open])

    // Set department for non-super-admins
    useEffect(() => {
        if (!canSelectDepartment && profile?.departmentId) {
            setSelectedDepartmentId(profile.departmentId)
        }
    }, [canSelectDepartment, profile?.departmentId])

    const fetchData = async () => {
        setIsLoadingData(true)
        try {
            const [deptRes, catRes, userRes] = await Promise.all([
                fetch('/api/departments'),
                fetch('/api/categories'),
                fetch('/api/users'),
            ])

            if (deptRes.ok) {
                const deptData = await deptRes.json()
                setDepartments(deptData)
            }

            if (catRes.ok) {
                const catData = await catRes.json()
                setCategories(catData)
            }

            if (userRes.ok) {
                const userData = await userRes.json()
                setUsers(userData)
            }
        } catch (error) {
            console.error('Failed to fetch data:', error)
            toast({
                title: "Error",
                description: "Failed to load form data. Please try again.",
                variant: "destructive",
            })
        } finally {
            setIsLoadingData(false)
        }
    }

    // Fetch users when department changes (for super admin)
    const fetchUsersByDepartment = useCallback(async (departmentId: string) => {
        if (!departmentId) return
        try {
            const res = await fetch(`/api/users?department_id=${departmentId}`)
            if (res.ok) {
                const data = await res.json()
                setUsers(data)
            }
        } catch (error) {
            console.error('Failed to fetch users:', error)
        }
    }, [])

    const validateStep = (step: WizardStep): { valid: boolean; errors: string[] } => {
        const errors: string[] = []

        switch (step) {
            case "details":
                if (!taskName.trim()) errors.push("Task name is required")
                if (!categoryId) errors.push("Category is required")
                if (!deadline) errors.push("Deadline is required")
                if (!priority) errors.push("Priority is required")
                if (!selectedDepartmentId) errors.push("Department is required")
                break
            case "subtasks":
                if (subtasks.length === 0) {
                    errors.push("At least one subtask is required")
                }
                const subtasksWithoutAssignee = subtasks.filter((s) => !s.assigneeId)
                if (subtasksWithoutAssignee.length > 0) {
                    errors.push("All subtasks must have an assignee")
                }
                break
        }

        return { valid: errors.length === 0, errors }
    }

    const currentStepIndex = WIZARD_STEPS.findIndex((s) => s.id === currentStep)

    const goToNextStep = () => {
        const validation = validateStep(currentStep)
        if (!validation.valid) {
            toast({
                title: "Please complete required fields",
                description: validation.errors[0],
                variant: "destructive",
            })
            return
        }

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

    const handleLoadTemplate = (template: ApiTemplate) => {
        const now = Date.now()
        const newSubtasks: SubtaskInput[] = template.subtasks.map((s, index) => ({
            id: `subtask-${now}-${index}`,
            title: s.title,
            assigneeId: "",
            dueDate: s.due_offset_days !== null
                ? new Date(now + s.due_offset_days * 24 * 60 * 60 * 1000)
                : undefined,
        }))
        setSubtasks(newSubtasks)
        toast({
            title: "Template Loaded",
            description: `Loaded ${template.subtasks.length} subtasks. Please assign team members.`,
        })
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

        setIsSubmitting(true)

        try {
            // Get unique assignees
            const uniqueAssignees = [...new Set(subtasks.map((s) => s.assigneeId))]

            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: taskName,
                    description,
                    priority,
                    category_id: categoryId,
                    department_id: selectedDepartmentId,
                    due_date: deadline?.toISOString(),
                    start_date: new Date().toISOString(),
                    subtasks: subtasks.map((s) => ({
                        title: s.title,
                        assignee_id: s.assigneeId,
                        due_date: s.dueDate?.toISOString(),
                    })),
                    assignees: uniqueAssignees,
                }),
            })

            if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Failed to create task')
            }

            toast({
                title: "Task Created Successfully",
                description: `"${taskName}" has been created with ${subtasks.length} subtask(s).`,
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
        } finally {
            setIsSubmitting(false)
        }
    }

    const resetForm = () => {
        setTaskName("")
        setCategoryId("")
        setDescription("")
        setDeadline(undefined)
        setPriority("")
        setSelectedDepartmentId(canSelectDepartment ? "" : (profile?.departmentId || ""))
        setIncludeAcademicContext(false)
        setSubtasks([])
        setNewSubtaskTitle("")
        setCurrentStep("details")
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
                                    <Label htmlFor="taskName">Task Name *</Label>
                                    <Input
                                        id="taskName"
                                        placeholder="e.g., Mark IT3050 Final Exam Papers"
                                        value={taskName}
                                        onChange={(e) => setTaskName(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Category *</Label>
                                    <Select value={categoryId} onValueChange={setCategoryId}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((cat) => (
                                                <SelectItem key={cat.id} value={cat.id}>
                                                    <span className="flex items-center gap-2">
                                                        {cat.icon && <span>{cat.icon}</span>}
                                                        {cat.name}
                                                        {cat.requires_academic_context && (
                                                            <Badge variant="outline" className="text-[10px] ml-1">
                                                                Academic
                                                            </Badge>
                                                        )}
                                                    </span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Department *</Label>
                                    <Select
                                        value={selectedDepartmentId}
                                        onValueChange={(val) => {
                                            setSelectedDepartmentId(val)
                                            // Reset subtask assignees when department changes
                                            setSubtasks((prev) => prev.map((s) => ({ ...s, assigneeId: "" })))
                                            // Fetch users for the new department (super admin)
                                            if (canSelectDepartment) {
                                                fetchUsersByDepartment(val)
                                            }
                                        }}
                                        disabled={!canSelectDepartment}
                                    >
                                        <SelectTrigger>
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
                                </div>

                                <div className="space-y-2">
                                    <Label>Priority *</Label>
                                    <Select value={priority} onValueChange={setPriority}>
                                        <SelectTrigger>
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
                                            <SelectItem value="critical">
                                                <span className="flex items-center gap-2">
                                                    <span className="w-2 h-2 rounded-full bg-red-500" />
                                                    Critical
                                                </span>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Deadline *</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !deadline && "text-muted-foreground",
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

                            {/* Academic Context Toggle */}
                            {!requiresAcademic && (
                                <div className="flex items-center justify-between p-4 rounded-lg border">
                                    <div>
                                        <Label>Include Academic Context</Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Link this task to a specific batch, semester, or subject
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
                            {/* Load from Template */}
                            {selectedCategory?.templates && selectedCategory.templates.length > 0 && (
                                <div className="p-4 rounded-lg border bg-muted/30">
                                    <Label className="text-sm font-medium">Load from Template</Label>
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                        {selectedCategory.templates.map((template) => (
                                            <Button
                                                key={template.id}
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleLoadTemplate(template)}
                                            >
                                                {template.name} ({template.subtasks.length} subtasks)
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
                                    subtasks.map((subtask, index) => (
                                        <div key={subtask.id} className="flex gap-3 items-start p-3 rounded-lg border bg-card">
                                            <span className="text-sm font-medium text-muted-foreground w-6">
                                                {index + 1}.
                                            </span>
                                            <div className="flex-1 space-y-2">
                                                <p className="font-medium">{subtask.title}</p>
                                                <div className="flex gap-2 flex-wrap">
                                                    <Select
                                                        value={subtask.assigneeId}
                                                        onValueChange={(val) => handleSubtaskAssigneeChange(subtask.id, val)}
                                                    >
                                                        <SelectTrigger className="w-[200px]">
                                                            <SelectValue placeholder="Select assignee" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {availableUsers.map((user) => (
                                                                <SelectItem key={user.id} value={user.id}>
                                                                    {user.full_name}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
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
                                    ))
                                )}
                            </div>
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
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Category:</dt>
                                        <dd className="font-medium">{selectedCat?.name}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Priority:</dt>
                                        <dd>
                                            <Badge className={cn(
                                                priority === "critical" && "bg-red-500",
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
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Subtasks:</dt>
                                        <dd className="font-medium">{subtasks.length}</dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-muted-foreground">Assignees:</dt>
                                        <dd className="font-medium">{new Set(subtasks.map(s => s.assigneeId)).size}</dd>
                                    </div>
                                </dl>
                            </div>

                            {description && (
                                <div className="p-4 rounded-lg border">
                                    <h4 className="font-medium mb-2">Description</h4>
                                    <p className="text-sm text-muted-foreground">{description}</p>
                                </div>
                            )}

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
                                <Button onClick={handleSubmit} disabled={isSubmitting}>
                                    {isSubmitting ? (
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
