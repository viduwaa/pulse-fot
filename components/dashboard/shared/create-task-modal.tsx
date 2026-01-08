"use client"

import { useState, useEffect } from "react"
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
  Save,
  FolderOpen,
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
import { DEPARTMENTS, type Department, type UserRole, type LecturerType } from "@/lib/types"

interface CreateTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentUserRole?: UserRole
  currentUserDepartment?: Department
  categories?: TaskCategory[] // Added categories prop to access templates
}

interface Lecturer {
  id: string
  name: string
  department: Department
  type: LecturerType
  avatar?: string
  taskCount?: number
}

interface SubtaskInput {
  id: string
  title: string
  assigneeId: string
  dueDate?: Date
}

// Updated SubtaskTemplate interface to include dueOffset
interface SubtaskTemplate {
  id: string
  name: string
  categoryId: string
  subtasks: { id: string; title: string; dueOffset?: number }[]
  createdAt: string
}

// TaskCategory interface for managing templates
interface TaskCategory {
  id: string
  name: string
  requiresAcademic: boolean
  icon: string
  templates?: SubtaskTemplate[]
}

// Sample data
const lecturers: Lecturer[] = [
  { id: "1", name: "Dr. Perera", department: "IT", type: "senior", taskCount: 5 },
  { id: "2", name: "Prof. Fernando", department: "EET", type: "senior", taskCount: 3 },
  { id: "3", name: "Dr. Silva", department: "BPT", type: "senior", taskCount: 4 },
  { id: "4", name: "Dr. Jayasinghe", department: "IT", type: "junior", taskCount: 7 },
  { id: "5", name: "Prof. Bandara", department: "MTT", type: "senior", taskCount: 2 },
  { id: "6", name: "Dr. Wijeratne", department: "FDT", type: "junior", taskCount: 6 },
  { id: "7", name: "Dr. Kumari", department: "FDT", type: "senior", taskCount: 4 },
  { id: "8", name: "Prof. Rathnayake", department: "BPT", type: "senior", taskCount: 3 },
  { id: "9", name: "Mr. Dissanayake", department: "IT", type: "temporary", taskCount: 8 },
  { id: "10", name: "Ms. Weerasinghe", department: "EET", type: "demonstrator", taskCount: 2 },
]

const departmentHeads: Lecturer[] = [
  { id: "h1", name: "Prof. Wickramasinghe", department: "IT", type: "senior" },
  { id: "h2", name: "Prof. Senanayake", department: "EET", type: "senior" },
  { id: "h3", name: "Prof. Mendis", department: "BPT", type: "senior" },
  { id: "h4", name: "Prof. Nanayakkara", department: "MTT", type: "senior" },
  { id: "h5", name: "Prof. Ranasinghe", department: "FDT", type: "senior" },
]

// Task categories with their properties
const taskCategories: TaskCategory[] = [
  {
    id: "paper-marking",
    name: "Paper Marking",
    requiresAcademic: true,
    icon: "📝",
    templates: [
      {
        id: "st1",
        name: "Paper Marking Steps",
        categoryId: "paper-marking",
        subtasks: [
          { id: "s1", title: "Receive and count answer scripts", dueOffset: 1 },
          { id: "s2", title: "Prepare marking scheme", dueOffset: 2 },
          { id: "s3", title: "Complete sample marking", dueOffset: 3 },
          { id: "s4", title: "Mark all papers", dueOffset: 7 },
          { id: "s5", title: "Enter marks to system", dueOffset: 9 },
          { id: "s6", title: "Submit results", dueOffset: 10 },
        ],
        createdAt: "2024-01-15",
      },
    ],
  },
  { id: "teaching", name: "Teaching", requiresAcademic: true, icon: "📚" },
  { id: "academic", name: "Academic Responsibility", requiresAcademic: true, icon: "🎓" },
  {
    id: "supervision",
    name: "Student Supervision",
    requiresAcademic: true,
    icon: "👥",
    templates: [
      {
        id: "st2",
        name: "Research Supervision Tasks",
        categoryId: "supervision",
        subtasks: [
          { id: "s1", title: "Review student proposal", dueOffset: 2 },
          { id: "s2", title: "Schedule weekly meetings", dueOffset: 1 },
          { id: "s3", title: "Review literature review chapter", dueOffset: 7 },
          { id: "s4", title: "Guide methodology development", dueOffset: 14 },
          { id: "s5", title: "Evaluate final thesis draft", dueOffset: 30 },
        ],
        createdAt: "2024-02-20",
      },
    ],
  },
  { id: "research", name: "Research Work", requiresAcademic: false, icon: "🔬" },
  { id: "administrative", name: "Administrative", requiresAcademic: false, icon: "📋" },
  { id: "outreach", name: "Industry Outreach", requiresAcademic: false, icon: "🤝" },
]

const academicYears = [
  { value: "2025/2026", label: "2025/2026" },
  { value: "2024/2025", label: "2024/2025 (Current)" },
  { value: "2023/2024", label: "2023/2024" },
]

const batchYears = [
  { value: "2024", label: "2024 Batch (1st Year)" },
  { value: "2023", label: "2023 Batch (2nd Year)" },
  { value: "2022", label: "2022 Batch (3rd Year)" },
  { value: "2021", label: "2021 Batch (4th Year)" },
]

const subjectsByDepartment: Record<Department, { code: string; name: string }[]> = {
  IT: [
    { code: "ICT 11213", name: "Programming Fundamentals" },
    { code: "ICT 12223", name: "Data Structures" },
    { code: "ICT 21233", name: "Database Systems" },
    { code: "ICT 31243", name: "Software Engineering" },
    { code: "ICT 32253", name: "Web Technologies" },
    { code: "ICT 41263", name: "Machine Learning" },
  ],
  MTT: [
    { code: "MTT 11213", name: "Materials Science" },
    { code: "MTT 21223", name: "Polymer Technology" },
    { code: "MTT 31233", name: "Ceramic Materials" },
  ],
  BPT: [
    { code: "BPT 11213", name: "Biotechnology Fundamentals" },
    { code: "BPT 21223", name: "Microbiology" },
    { code: "BPT 31233", name: "Bioprocess Engineering" },
  ],
  FDT: [
    { code: "FDT 11213", name: "Food Chemistry" },
    { code: "FDT 21223", name: "Food Processing" },
    { code: "FDT 31233", name: "Food Safety" },
  ],
  EET: [
    { code: "EET 11213", name: "Circuit Theory" },
    { code: "EET 21223", name: "Digital Electronics" },
    { code: "EET 31233", name: "Power Systems" },
  ],
}

const lecturerTypeLabels: Record<LecturerType, string> = {
  senior: "Senior",
  junior: "Junior",
  temporary: "Temporary",
  demonstrator: "Demonstrator",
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
  currentUserRole = "dean",
  currentUserDepartment,
  categories = taskCategories, // Use passed categories or default
}: CreateTaskModalProps) {
  const { toast } = useToast()
  const [currentStep, setCurrentStep] = useState<WizardStep>("details")

  // Task details
  const [taskName, setTaskName] = useState("")
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [deadline, setDeadline] = useState<Date>()
  const [priority, setPriority] = useState("")

  const [selectedDepartment, setSelectedDepartment] = useState<Department | "">("")

  // Academic context
  const [academicYear, setAcademicYear] = useState("")
  const [batchYear, setBatchYear] = useState("")
  const [semester, setSemester] = useState("")
  const [subjectCode, setSubjectCode] = useState("")
  const [includeAcademicContext, setIncludeAcademicContext] = useState(false)

  const [subtasks, setSubtasks] = useState<SubtaskInput[]>([])
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("")
  const [showLoadTemplateDialog, setShowLoadTemplateDialog] = useState(false)
  const [showSaveTemplateDialog, setShowSaveTemplateDialog] = useState(false)
  const [newTemplateName, setNewTemplateName] = useState("")

  const isSuperAdmin = currentUserRole === "dean" || currentUserRole === "developer"
  const isDeptHead = currentUserRole === "department_head"

  const selectedCategoryData = categories.find((c) => c.id === category)
  const requiresAcademic = selectedCategoryData?.requiresAcademic ?? false

  // Get available subjects based on selected department
  const availableSubjects =
    selectedDepartment && selectedDepartment in subjectsByDepartment
      ? subjectsByDepartment[selectedDepartment as Department]
      : []

  // Get lecturers for subtask assignment based on department
  const availableLecturers = selectedDepartment
    ? [
        ...lecturers.filter((l) => l.department === selectedDepartment),
        ...departmentHeads.filter((h) => h.department === selectedDepartment),
      ]
    : [...lecturers, ...departmentHeads]

  const availableTemplatesForCategory: SubtaskTemplate[] =
    selectedCategoryData?.templates?.map((t) => ({
      id: t.id,
      name: t.name,
      categoryId: t.categoryId,
      // Ensure subtasks have id, title, and optional dueOffset
      subtasks: t.subtasks.map((s, idx) => ({
        id: `${t.id}-${idx}`, // Generate a unique ID for the subtask if not present or to ensure uniqueness
        title: s.title,
        dueOffset: s.dueOffset,
      })),
      createdAt: t.createdAt,
    })) || []

  useEffect(() => {
    if (isDeptHead && currentUserDepartment && !selectedDepartment) {
      setSelectedDepartment(currentUserDepartment)
    }
  }, [isDeptHead, currentUserDepartment, selectedDepartment])

  useEffect(() => {
    if (!requiresAcademic && !includeAcademicContext) {
      setAcademicYear("")
      setBatchYear("")
      setSemester("")
      setSubjectCode("")
    }
  }, [category, requiresAcademic, includeAcademicContext])

  const validateStep = (step: WizardStep): { valid: boolean; errors: string[] } => {
    const errors: string[] = []

    switch (step) {
      case "details":
        if (!taskName.trim()) errors.push("Task name is required")
        if (!category) errors.push("Category is required")
        if (!deadline) errors.push("Deadline is required")
        if (!priority) errors.push("Priority is required")
        if (!selectedDepartment) errors.push("Department is required")
        if (requiresAcademic || includeAcademicContext) {
          if (!academicYear) errors.push("Academic year is required")
          if (!batchYear) errors.push("Batch year is required")
          if (!semester) errors.push("Semester is required")
        }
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

  const handleLoadTemplate = (template: SubtaskTemplate) => {
    const newSubtasks: SubtaskInput[] = template.subtasks.map((s, index) => ({
      id: `subtask-${Date.now()}-${index}`,
      title: s.title,
      assigneeId: "",
      // Use dueOffset from template if available, convert to ISO string date
      dueDate: s.dueOffset !== undefined ? new Date(Date.now() + s.dueOffset * 24 * 60 * 60 * 1000) : undefined,
    }))
    setSubtasks(newSubtasks)
    setShowLoadTemplateDialog(false)
    toast({
      title: "Template Loaded",
      description: `Loaded ${template.subtasks.length} subtasks from "${template.name}". Please assign team members.`,
    })
  }

  const handleSaveAsTemplate = () => {
    if (!newTemplateName.trim()) {
      toast({
        title: "Template Name Required",
        description: "Please enter a name for the template.",
        variant: "destructive",
      })
      return
    }

    const newTemplate: SubtaskTemplate = {
      id: `template-${Date.now()}`,
      name: newTemplateName.trim(),
      categoryId: category, // Assuming the current category is where the template should be saved
      subtasks: subtasks.map((s) => ({
        id: s.id, // Keep existing subtask IDs for the template
        title: s.title,
        dueOffset: s.dueDate ? Math.round((s.dueDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000)) : undefined,
      })),
      createdAt: new Date().toISOString(),
    }

    // In a real app, you would save this to your backend or state management
    // For this example, we'll just log it and show a toast
    console.log("Saving template:", newTemplate)
    toast({
      title: "Template Saved",
      description: `"${newTemplateName}" has been saved as a template.`,
    })

    setNewTemplateName("")
    setShowSaveTemplateDialog(false)
  }

  const handleSubmit = () => {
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

    // Get unique assignees from subtasks
    const uniqueAssignees = [...new Set(subtasks.map((s) => s.assigneeId))]
    const assigneeNames = uniqueAssignees.map((id) => {
      const lecturer = availableLecturers.find((l) => l.id === id)
      return lecturer?.name || "Unknown"
    })

    const academicInfo =
      (requiresAcademic || includeAcademicContext) && academicYear && batchYear && semester
        ? ` for ${batchYears.find((b) => b.value === batchYear)?.label}, Semester ${semester}`
        : ""

    toast({
      title: "Task Created Successfully",
      description: `"${taskName}"${academicInfo} with ${subtasks.length} subtasks assigned to ${uniqueAssignees.length} team member(s): ${assigneeNames.join(", ")}. Notifications sent via email and chat.`,
    })

    resetForm()
    onOpenChange(false)
  }

  const resetForm = () => {
    setTaskName("")
    setCategory("")
    setDescription("")
    setDeadline(undefined)
    setPriority("")
    setSelectedDepartment(isDeptHead && currentUserDepartment ? currentUserDepartment : "")
    setAcademicYear("")
    setBatchYear("")
    setSemester("")
    setSubjectCode("")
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
          <DialogTitle className="font-[family-name:var(--font-display)] text-xl">Create New Task</DialogTitle>
          <DialogDescription>
            {isSuperAdmin
              ? "Create a task with subtasks and assign team members across all departments."
              : `Create a task with subtasks for your department.`}
          </DialogDescription>
        </DialogHeader>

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
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          <span className="flex items-center gap-2">
                            <span>{cat.icon}</span>
                            {cat.name}
                            {cat.requiresAcademic && (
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
                    value={selectedDepartment}
                    onValueChange={(val) => {
                      setSelectedDepartment(val as Department)
                      // Reset subtask assignees when department changes
                      setSubtasks((prev) => prev.map((s) => ({ ...s, assigneeId: "" })))
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map((dept) => (
                        <SelectItem key={dept.code} value={dept.code}>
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

              {/* Academic Context */}
              {(requiresAcademic || includeAcademicContext) && (
                <div className="p-4 rounded-lg border bg-muted/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Academic Context</Label>
                    {requiresAcademic && (
                      <Badge variant="secondary" className="text-xs">
                        Required for this category
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Academic Year *</Label>
                      <Select value={academicYear} onValueChange={setAcademicYear}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select year" />
                        </SelectTrigger>
                        <SelectContent>
                          {academicYears.map((year) => (
                            <SelectItem key={year.value} value={year.value}>
                              {year.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Batch *</Label>
                      <Select value={batchYear} onValueChange={setBatchYear}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select batch" />
                        </SelectTrigger>
                        <SelectContent>
                          {batchYears.map((batch) => (
                            <SelectItem key={batch.value} value={batch.value}>
                              {batch.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Semester *</Label>
                      <Select value={semester} onValueChange={setSemester}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select semester" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Semester 1</SelectItem>
                          <SelectItem value="2">Semester 2</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">Subject (Optional)</Label>
                      <Select value={subjectCode} onValueChange={setSubjectCode} disabled={!selectedDepartment}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableSubjects.map((subject) => (
                            <SelectItem key={subject.code} value={subject.code}>
                              {subject.code} - {subject.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Toggle for non-academic tasks */}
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

          {currentStep === "subtasks" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Subtasks *</h3>
                  <p className="text-sm text-muted-foreground">
                    Add subtasks and assign team members. Each subtask requires an assignee.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowLoadTemplateDialog(true)}>
                    <FolderOpen className="w-4 h-4 mr-1" />
                    Load Template
                  </Button>
                  {subtasks.length > 0 && (
                    <Button variant="outline" size="sm" onClick={() => setShowSaveTemplateDialog(true)}>
                      <Save className="w-4 h-4 mr-1" />
                      Save as Template
                    </Button>
                  )}
                </div>
              </div>

              {/* Add new subtask */}
              <div className="flex items-center gap-2 p-4 border rounded-lg bg-muted/30">
                <Input
                  placeholder="Enter subtask title..."
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
                  className="flex-1"
                />
                <Button onClick={handleAddSubtask} disabled={!newSubtaskTitle.trim()}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add
                </Button>
              </div>

              {/* Subtasks list */}
              {subtasks.length > 0 ? (
                <div className="space-y-3">
                  {subtasks.map((subtask, index) => {
                    const assignee = availableLecturers.find((l) => l.id === subtask.assigneeId)
                    return (
                      <div
                        key={subtask.id}
                        className={cn(
                          "p-4 rounded-lg border transition-all",
                          !subtask.assigneeId && "border-destructive/50 bg-destructive/5",
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-sm font-medium shrink-0">
                            {index + 1}
                          </div>
                          <div className="flex-1 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{subtask.title}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                onClick={() => handleRemoveSubtask(subtask.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <Label className="text-xs text-muted-foreground">Assignee *</Label>
                                <Select
                                  value={subtask.assigneeId}
                                  onValueChange={(value) => handleSubtaskAssigneeChange(subtask.id, value)}
                                >
                                  <SelectTrigger className={cn(!subtask.assigneeId && "border-destructive")}>
                                    <SelectValue placeholder="Select assignee" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {availableLecturers.map((lecturer) => (
                                      <SelectItem key={lecturer.id} value={lecturer.id}>
                                        <span className="flex items-center gap-2">
                                          {lecturer.name}
                                          <Badge variant="outline" className="text-[10px]">
                                            {lecturerTypeLabels[lecturer.type]}
                                          </Badge>
                                        </span>
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs text-muted-foreground">Due Date (Optional)</Label>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="outline"
                                      className={cn(
                                        "w-full justify-start text-left font-normal",
                                        !subtask.dueDate && "text-muted-foreground",
                                      )}
                                    >
                                      <CalendarIcon className="mr-2 h-4 w-4" />
                                      {subtask.dueDate ? format(subtask.dueDate, "PPP") : "Pick a date"}
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                      mode="single"
                                      selected={subtask.dueDate}
                                      onSelect={(date) => handleSubtaskDueDateChange(subtask.id, date)}
                                      initialFocus
                                      disabled={(date) => date < new Date() || (deadline && date > deadline)}
                                    />
                                  </PopoverContent>
                                </Popover>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-12 border rounded-lg bg-muted/30">
                  <ListTodo className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="font-medium text-muted-foreground">No subtasks added</p>
                  <p className="text-sm text-muted-foreground">
                    Add subtasks to break down the main task into manageable pieces
                  </p>
                </div>
              )}

              {/* Summary */}
              {subtasks.length > 0 && (
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">
                        {subtasks.length} subtask{subtasks.length > 1 ? "s" : ""} added
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {subtasks.filter((s) => s.assigneeId).length} assigned,{" "}
                        {subtasks.filter((s) => !s.assigneeId).length} need assignment
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Review */}
          {currentStep === "review" && (
            <div className="space-y-6">
              <div>
                <h3 className="font-medium mb-4">Review Task Details</h3>

                <div className="space-y-4">
                  {/* Task Info */}
                  <div className="p-4 rounded-lg border space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Task Name</span>
                      <span className="font-medium">{taskName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Category</span>
                      <Badge variant="secondary">{selectedCategoryData?.name}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Department</span>
                      <span>{DEPARTMENTS.find((d) => d.code === selectedDepartment)?.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Priority</span>
                      <Badge
                        className={cn(
                          priority === "critical" && "bg-red-500",
                          priority === "high" && "bg-orange-500",
                          priority === "medium" && "bg-yellow-500",
                          priority === "low" && "bg-emerald-500",
                        )}
                      >
                        {priority}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Deadline</span>
                      <span>{deadline ? format(deadline, "PPP") : "-"}</span>
                    </div>
                    {description && (
                      <div className="pt-2 border-t">
                        <span className="text-sm text-muted-foreground">Description</span>
                        <p className="mt-1 text-sm">{description}</p>
                      </div>
                    )}
                  </div>

                  {/* Academic Context */}
                  {(requiresAcademic || includeAcademicContext) && (
                    <div className="p-4 rounded-lg border bg-muted/30 space-y-3">
                      <h4 className="font-medium text-sm">Academic Context</h4>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-muted-foreground">Academic Year:</span>
                          <span className="ml-2">{academicYear}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Batch:</span>
                          <span className="ml-2">{batchYears.find((b) => b.value === batchYear)?.label}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Semester:</span>
                          <span className="ml-2">{semester}</span>
                        </div>
                        {subjectCode && (
                          <div>
                            <span className="text-muted-foreground">Subject:</span>
                            <span className="ml-2">{subjectCode}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Subtasks Review */}
                  <div className="p-4 rounded-lg border space-y-3">
                    <h4 className="font-medium text-sm">Subtasks ({subtasks.length})</h4>
                    <div className="space-y-2">
                      {subtasks.map((subtask, index) => {
                        const assignee = availableLecturers.find((l) => l.id === subtask.assigneeId)
                        return (
                          <div key={subtask.id} className="flex items-center justify-between p-2 rounded bg-muted/50">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">{index + 1}.</span>
                              <span className="text-sm">{subtask.title}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {assignee?.name || "Unassigned"}
                              </Badge>
                              {subtask.dueDate && (
                                <span className="text-xs text-muted-foreground">
                                  {format(subtask.dueDate, "MMM d")}
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Notification Info */}
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Check className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Ready to Create</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          All {[...new Set(subtasks.map((s) => s.assigneeId))].length} assignees will receive
                          notifications via email and the in-app chat system.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-4 border-t bg-muted/30 shrink-0">
          <div className="flex items-center justify-between w-full">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <div className="flex items-center gap-2">
              {currentStep !== "details" && (
                <Button variant="outline" onClick={goToPrevStep}>
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Back
                </Button>
              )}
              {currentStep !== "review" ? (
                <Button onClick={goToNextStep}>
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} className="bg-primary hover:bg-primary/90">
                  <Check className="w-4 h-4 mr-1" />
                  Create Task
                </Button>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>

      {/* Load Template Dialog */}
      <Dialog open={showLoadTemplateDialog} onOpenChange={setShowLoadTemplateDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Load Subtask Template</DialogTitle>
            <DialogDescription>
              Load a saved template to quickly add subtasks. Assignees will need to be set manually.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {availableTemplatesForCategory.length > 0 ? (
              availableTemplatesForCategory.map((template) => (
                <div
                  key={template.id}
                  className="p-4 rounded-lg border hover:border-primary/50 hover:bg-muted/50 cursor-pointer transition-all"
                  onClick={() => handleLoadTemplate(template)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{template.name}</h4>
                      <p className="text-sm text-muted-foreground">{template.subtasks.length} subtasks</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {template.subtasks.slice(0, 3).map((s, i) => (
                      <span key={s.id}>
                        {i + 1}. {s.title}
                        {i < 2 && template.subtasks.length > 1 && " • "}
                      </span>
                    ))}
                    {template.subtasks.length > 3 && ` +${template.subtasks.length - 3} more`}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FolderOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p>No templates available for this category or no templates saved.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Save Template Dialog */}
      <Dialog open={showSaveTemplateDialog} onOpenChange={setShowSaveTemplateDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Save as Template</DialogTitle>
            <DialogDescription>
              Save current subtasks as a reusable template. Assignees will not be saved.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Template Name</Label>
              <Input
                placeholder="e.g., Paper Marking Checklist"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
              />
            </div>
            <div className="p-3 rounded-lg bg-muted/50 text-sm">
              <p className="font-medium mb-2">Subtasks to save ({subtasks.length}):</p>
              <ul className="space-y-1 text-muted-foreground">
                {subtasks.slice(0, 5).map((s, i) => (
                  <li key={s.id}>
                    {i + 1}. {s.title}
                  </li>
                ))}
                {subtasks.length > 5 && <li>+{subtasks.length - 5} more...</li>}
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveTemplateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAsTemplate}>
              <Save className="w-4 h-4 mr-1" />
              Save Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  )
}
