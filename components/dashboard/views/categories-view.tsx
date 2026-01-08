"use client"

import { useState } from "react"
import {
  Plus,
  FolderOpen,
  Trash2,
  ClipboardList,
  GraduationCap,
  BookOpen,
  FlaskConical,
  Users,
  Briefcase,
  Handshake,
  Eye,
  Pencil,
  ListTree,
  ArrowLeft,
  Settings,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { cn } from "@/lib/utils"
import type { TaskCategory, TaskTemplate } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"

const iconOptions = [
  { value: "clipboard", label: "Paper Marking", icon: ClipboardList },
  { value: "book", label: "Teaching", icon: BookOpen },
  { value: "graduation", label: "Academic", icon: GraduationCap },
  { value: "users", label: "Supervision", icon: Users },
  { value: "flask", label: "Research", icon: FlaskConical },
  { value: "briefcase", label: "Administrative", icon: Briefcase },
  { value: "handshake", label: "Outreach", icon: Handshake },
]

const colorOptions = [
  { value: "primary", label: "Blue", class: "bg-primary" },
  { value: "success", label: "Green", class: "bg-emerald-500" },
  { value: "warning", label: "Orange", class: "bg-amber-500" },
  { value: "destructive", label: "Red", class: "bg-red-500" },
  { value: "purple", label: "Purple", class: "bg-violet-500" },
  { value: "cyan", label: "Cyan", class: "bg-cyan-500" },
]

const initialCategories: TaskCategory[] = [
  {
    id: "paper-marking",
    name: "Paper Marking",
    description: "Examination paper marking, answer script evaluation, and assessment grading",
    icon: "clipboard",
    color: "primary",
    requiresAcademicContext: true,
    isActive: true,
    checklistCount: 3,
    taskCount: 78,
    createdAt: "2024-01-15",
    templates: [
      {
        id: "t1",
        name: "Standard Paper Marking",
        description: "Complete workflow for marking examination papers",
        subtasks: [
          { title: "Receive and count answer scripts", dueOffset: 1 },
          { title: "Prepare marking scheme", dueOffset: 2 },
          { title: "Complete sample marking", dueOffset: 3 },
          { title: "Mark all papers", dueOffset: 7 },
          { title: "Enter marks to system", dueOffset: 9 },
          { title: "Submit results", dueOffset: 10 },
        ],
        createdAt: "2025-01-10",
        createdBy: "Dr. Silva",
        categoryId: "paper-marking",
      },
    ],
  },
  {
    id: "teaching",
    name: "Teaching",
    description: "Lecture preparation, lab sessions, tutorials, and course delivery",
    icon: "book",
    color: "success",
    requiresAcademicContext: true,
    isActive: true,
    checklistCount: 2,
    taskCount: 56,
    createdAt: "2024-01-15",
    templates: [
      {
        id: "t2",
        name: "Course Material Preparation",
        description: "Standard template for preparing course materials",
        subtasks: [
          { title: "Prepare lecture slides", dueOffset: 7 },
          { title: "Create assignments", dueOffset: 10 },
          { title: "Develop lab exercises", dueOffset: 14 },
          { title: "Review and finalize", dueOffset: 21 },
        ],
        createdAt: "2025-01-10",
        createdBy: "Dr. Silva",
        categoryId: "teaching",
      },
    ],
  },
  {
    id: "academic",
    name: "Academic Responsibility",
    description: "Curriculum development, academic planning, and course coordination",
    icon: "graduation",
    color: "purple",
    requiresAcademicContext: true,
    isActive: true,
    checklistCount: 2,
    taskCount: 34,
    createdAt: "2024-01-15",
    templates: [
      {
        id: "t3",
        name: "Exam Preparation",
        description: "Standard workflow for exam preparation",
        subtasks: [
          { title: "Draft question paper", dueOffset: 7 },
          { title: "Peer review", dueOffset: 10 },
          { title: "Moderation", dueOffset: 14 },
          { title: "Final submission", dueOffset: 17 },
        ],
        createdAt: "2025-01-05",
        createdBy: "Dr. Kumari",
        categoryId: "academic",
      },
    ],
  },
  {
    id: "supervision",
    name: "Student Supervision",
    description: "Research project supervision, thesis guidance, and mentoring",
    icon: "users",
    color: "cyan",
    requiresAcademicContext: true,
    isActive: true,
    checklistCount: 2,
    taskCount: 45,
    createdAt: "2024-01-15",
    templates: [],
  },
  {
    id: "research",
    name: "Research Work",
    description: "Research projects, publications, grant applications, and collaborations",
    icon: "flask",
    color: "warning",
    requiresAcademicContext: false,
    isActive: true,
    checklistCount: 3,
    taskCount: 28,
    createdAt: "2024-01-15",
    templates: [
      {
        id: "t4",
        name: "Research Project Setup",
        description: "Template for initiating research projects",
        subtasks: [
          { title: "Literature review", dueOffset: 14 },
          { title: "Methodology design", dueOffset: 21 },
          { title: "Resource allocation", dueOffset: 28 },
          { title: "Timeline planning", dueOffset: 35 },
        ],
        createdAt: "2025-01-08",
        createdBy: "Prof. Jayasena",
        categoryId: "research",
      },
    ],
  },
  {
    id: "administrative",
    name: "Administrative",
    description: "Department administration, committee work, and operational tasks",
    icon: "briefcase",
    color: "destructive",
    requiresAcademicContext: false,
    isActive: true,
    checklistCount: 1,
    taskCount: 23,
    createdAt: "2024-01-15",
    templates: [],
  },
  {
    id: "outreach",
    name: "Industry Outreach",
    description: "Industry partnerships, community engagement, and external collaborations",
    icon: "handshake",
    color: "success",
    requiresAcademicContext: false,
    isActive: true,
    checklistCount: 1,
    taskCount: 12,
    createdAt: "2024-01-15",
    templates: [],
  },
]

const getIcon = (iconName: string) => {
  const iconMap: Record<string, any> = {
    clipboard: ClipboardList,
    book: BookOpen,
    graduation: GraduationCap,
    users: Users,
    flask: FlaskConical,
    briefcase: Briefcase,
    handshake: Handshake,
  }
  return iconMap[iconName] || FolderOpen
}

const getColorClass = (color: string) => {
  const colorMap: Record<string, string> = {
    primary: "bg-primary text-primary-foreground",
    success: "bg-emerald-500 text-white",
    warning: "bg-amber-500 text-white",
    destructive: "bg-red-500 text-white",
    purple: "bg-violet-500 text-white",
    cyan: "bg-cyan-500 text-white",
  }
  return colorMap[color] || "bg-primary text-primary-foreground"
}

const getColorBgClass = (color: string) => {
  const colorMap: Record<string, string> = {
    primary: "bg-primary/10",
    success: "bg-emerald-500/10",
    warning: "bg-amber-500/10",
    destructive: "bg-red-500/10",
    purple: "bg-violet-500/10",
    cyan: "bg-cyan-500/10",
  }
  return colorMap[color] || "bg-primary/10"
}

export function CategoriesView() {
  const { toast } = useToast()
  const [categories, setCategories] = useState<TaskCategory[]>(initialCategories)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false) // Added for edit modal
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | null>(null)
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null)
  const [viewingTemplate, setViewingTemplate] = useState<TaskTemplate | null>(null)
  const [deleteTemplateId, setDeleteTemplateId] = useState<string | null>(null)
  const [isEditingCategory, setIsEditingCategory] = useState(false)
  const [editCategoryForm, setEditCategoryForm] = useState({
    name: "",
    description: "",
    icon: "clipboard",
    color: "primary",
    requiresAcademicContext: false,
  })
  const [newTemplate, setNewTemplate] = useState({
    name: "",
    description: "",
    subtasks: [{ title: "", dueOffset: 7 }],
  })
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    icon: "clipboard",
    color: "primary",
    requiresAcademicContext: false,
  })

  const handleAddCategory = () => {
    if (!newCategory.name) {
      toast({
        title: "Error",
        description: "Category name is required",
        variant: "destructive",
      })
      return
    }

    const category: TaskCategory = {
      id: newCategory.name.toLowerCase().replace(/\s+/g, "-"),
      name: newCategory.name,
      description: newCategory.description,
      icon: newCategory.icon,
      color: newCategory.color,
      requiresAcademicContext: newCategory.requiresAcademicContext,
      isActive: true,
      checklistCount: 0,
      taskCount: 0,
      createdAt: new Date().toISOString(),
      templates: [], // Initialize with empty templates array
    }

    setCategories([...categories, category])
    toast({
      title: "Category Created",
      description: `"${newCategory.name}" has been created successfully`,
    })
    setNewCategory({ name: "", description: "", icon: "clipboard", color: "primary", requiresAcademicContext: false })
    setIsAddModalOpen(false)
  }

  const handleUpdateCategory = () => {
    if (!selectedCategory || !editCategoryForm.name) return

    setCategories(
      categories.map((cat) =>
        cat.id === selectedCategory.id
          ? {
              ...cat,
              name: editCategoryForm.name,
              description: editCategoryForm.description,
              icon: editCategoryForm.icon,
              color: editCategoryForm.color,
              requiresAcademicContext: editCategoryForm.requiresAcademicContext,
            }
          : cat,
      ),
    )
    setSelectedCategory({
      ...selectedCategory,
      name: editCategoryForm.name,
      description: editCategoryForm.description,
      icon: editCategoryForm.icon,
      color: editCategoryForm.color,
      requiresAcademicContext: editCategoryForm.requiresAcademicContext,
    })
    setIsEditingCategory(false)
    toast({
      title: "Category Updated",
      description: `"${editCategoryForm.name}" has been updated successfully`,
    })
  }

  const handleToggleActive = (categoryId: string) => {
    setCategories(categories.map((cat) => (cat.id === categoryId ? { ...cat, isActive: !cat.isActive } : cat)))
    if (selectedCategory?.id === categoryId) {
      setSelectedCategory((prev) => (prev ? { ...prev, isActive: !prev.isActive } : null))
    }
  }

  const handleDeleteCategory = (category: TaskCategory) => {
    if (category.taskCount > 0) {
      toast({
        title: "Cannot Delete",
        description: `This category has ${category.taskCount} active tasks. Please reassign them first.`,
        variant: "destructive",
      })
      return
    }
    setCategories(categories.filter((cat) => cat.id !== category.id))
    setSelectedCategory(null)
    toast({
      title: "Category Deleted",
      description: `"${category.name}" has been deleted`,
    })
  }

  const openCategoryPanel = (category: TaskCategory) => {
    setSelectedCategory(category)
    setEditCategoryForm({
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
      requiresAcademicContext: category.requiresAcademicContext,
    })
  }

  const handleAddSubtask = () => {
    setNewTemplate((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { title: "", dueOffset: 7 }],
    }))
  }

  const handleRemoveSubtask = (index: number) => {
    setNewTemplate((prev) => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index),
    }))
  }

  const handleSubtaskChange = (index: number, field: "title" | "dueOffset", value: string | number) => {
    setNewTemplate((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }))
  }

  const handleSaveTemplate = () => {
    if (!selectedCategory) return

    if (editingTemplate) {
      // Update existing template
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === selectedCategory.id
            ? {
                ...cat,
                templates: cat.templates?.map((t) =>
                  t.id === editingTemplate.id
                    ? {
                        ...t,
                        name: newTemplate.name,
                        description: newTemplate.description,
                        subtasks: newTemplate.subtasks,
                      }
                    : t,
                ),
              }
            : cat,
        ),
      )
      toast({ title: "Template Updated", description: "Template has been updated successfully." })
    } else {
      // Create new template
      const template: TaskTemplate = {
        id: `template-${Date.now()}`,
        name: newTemplate.name,
        description: newTemplate.description,
        subtasks: newTemplate.subtasks,
        createdAt: new Date().toISOString().split("T")[0],
        createdBy: "Current User",
        categoryId: selectedCategory.id,
      }
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === selectedCategory.id
            ? {
                ...cat,
                templates: [...(cat.templates || []), template],
              }
            : cat,
        ),
      )
      toast({ title: "Template Created", description: "New template has been created successfully." })
    }
    setIsTemplateDialogOpen(false)
    setEditingTemplate(null)
    setNewTemplate({ name: "", description: "", subtasks: [{ title: "", dueOffset: 7 }] })
  }

  const handleEditTemplate = (template: TaskTemplate) => {
    setEditingTemplate(template)
    setNewTemplate({
      name: template.name,
      description: template.description,
      subtasks: [...template.subtasks],
    })
    setIsTemplateDialogOpen(true)
  }

  const handleDeleteTemplate = () => {
    if (!deleteTemplateId || !selectedCategory) return

    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === selectedCategory.id
          ? {
              ...cat,
              templates: cat.templates?.filter((t) => t.id !== deleteTemplateId),
            }
          : cat,
      ),
    )
    setDeleteTemplateId(null)
    toast({ title: "Template Deleted", description: "Template has been deleted successfully." })
  }

  if (selectedCategory) {
    const IconComponent = getIcon(selectedCategory.icon)
    const currentCategory = categories.find((c) => c.id === selectedCategory.id)

    return (
      <div className="p-6 space-y-6">
        <Toaster />

        {/* Header with back button */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedCategory(null)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center",
                  getColorBgClass(selectedCategory.color),
                )}
              >
                <IconComponent
                  className={cn(
                    "w-6 h-6",
                    getColorClass(selectedCategory.color)
                      .replace("text-white", "")
                      .replace("text-primary-foreground", "text-primary"),
                  )}
                />
              </div>
              <div>
                <h1 className="text-2xl font-[family-name:var(--font-display)] font-semibold text-foreground flex items-center gap-2">
                  {currentCategory?.name || selectedCategory.name}
                  {!currentCategory?.isActive && (
                    <Badge variant="outline" className="text-xs">
                      Inactive
                    </Badge>
                  )}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {currentCategory?.description || selectedCategory.description}
                </p>
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={() => setIsEditingCategory(true)}>
            <Settings className="w-4 h-4 mr-2" />
            Edit Category
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-border/50">
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{currentCategory?.taskCount || selectedCategory.taskCount}</div>
              <p className="text-sm text-muted-foreground">Active Tasks</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">
                {currentCategory?.checklistCount || selectedCategory.checklistCount}
              </div>
              <p className="text-sm text-muted-foreground">Checklists</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{currentCategory?.templates?.length || 0}</div>
              <p className="text-sm text-muted-foreground">Templates</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <div
                  className={cn("text-2xl font-bold", currentCategory?.isActive ? "text-green-600" : "text-gray-400")}
                >
                  {currentCategory?.isActive ? "Active" : "Inactive"}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Status</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for different sections */}
        <Tabs defaultValue="templates" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Task Templates</h3>
                <p className="text-sm text-muted-foreground">
                  Create reusable subtask templates for standardized task creation
                </p>
              </div>
              <Button
                onClick={() => {
                  setEditingTemplate(null)
                  setNewTemplate({
                    name: "",
                    description: "",
                    subtasks: [{ title: "", dueOffset: 7 }],
                  })
                  setIsTemplateDialogOpen(true)
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            </div>

            {currentCategory?.templates && currentCategory.templates.length > 0 ? (
              <div className="grid gap-4">
                {currentCategory.templates.map((template) => (
                  <Card key={template.id} className="border-border/50 hover:border-primary/50 transition-colors">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base">{template.name}</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">{template.description}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" onClick={() => setViewingTemplate(template)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditTemplate(template)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeleteTemplateId(template.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <ListTree className="w-3 h-3" />
                          <span>{template.subtasks.length} subtasks</span>
                        </div>
                        <Separator orientation="vertical" className="h-4" />
                        <span>Created by {template.createdBy}</span>
                        <Separator orientation="vertical" className="h-4" />
                        <span>{template.createdAt}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed border-2">
                <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <ListTree className="w-12 h-12 mb-3 opacity-50" />
                  <p className="font-medium mb-1">No templates created yet</p>
                  <p className="text-sm">Create your first template to standardize task creation</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle className="text-base">Category Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <Label className="text-sm font-medium">Category Status</Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      {currentCategory?.isActive
                        ? "This category is active and available for task creation"
                        : "This category is inactive and hidden from task creation"}
                    </p>
                  </div>
                  <Switch
                    checked={currentCategory?.isActive}
                    onCheckedChange={() => handleToggleActive(selectedCategory.id)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <Label className="text-sm font-medium">Academic Context Required</Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      {currentCategory?.requiresAcademicContext
                        ? "Tasks require academic year, batch, and semester information"
                        : "Tasks do not require academic context"}
                    </p>
                  </div>
                  <Badge variant={currentCategory?.requiresAcademicContext ? "default" : "secondary"}>
                    {currentCategory?.requiresAcademicContext ? "Required" : "Not Required"}
                  </Badge>
                </div>

                <Separator />

                <div className="p-4 border border-destructive/50 rounded-lg bg-destructive/5">
                  <Label className="text-sm font-medium text-destructive">Danger Zone</Label>
                  <p className="text-xs text-muted-foreground mt-1 mb-3">
                    Deleting this category will permanently remove it. This action cannot be undone.
                  </p>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteCategory(currentCategory || selectedCategory)}
                    disabled={currentCategory ? currentCategory.taskCount > 0 : false}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Category
                  </Button>
                  {currentCategory && currentCategory.taskCount > 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Cannot delete: {currentCategory.taskCount} active tasks in this category
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Category Dialog */}
        <Dialog open={isEditingCategory} onOpenChange={setIsEditingCategory}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Category</DialogTitle>
              <DialogDescription>Update the category details below.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="editCategoryName">Category Name *</Label>
                <Input
                  id="editCategoryName"
                  placeholder="e.g., Paper Marking"
                  value={editCategoryForm.name}
                  onChange={(e) => setEditCategoryForm((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editCategoryDesc">Description</Label>
                <Textarea
                  id="editCategoryDesc"
                  placeholder="Brief description of this category..."
                  value={editCategoryForm.description}
                  onChange={(e) => setEditCategoryForm((prev) => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Icon</Label>
                  <Select
                    value={editCategoryForm.icon}
                    onValueChange={(v) => setEditCategoryForm((prev) => ({ ...prev, icon: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {iconOptions.map((opt) => {
                        const Icon = opt.icon
                        return (
                          <SelectItem key={opt.value} value={opt.value}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              {opt.label}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Color</Label>
                  <Select
                    value={editCategoryForm.color}
                    onValueChange={(v) => setEditCategoryForm((prev) => ({ ...prev, color: v }))}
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
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                  <Label className="text-sm font-medium">Requires Academic Context</Label>
                  <p className="text-xs text-muted-foreground">
                    Tasks in this category will need year, batch, and semester
                  </p>
                </div>
                <Switch
                  checked={editCategoryForm.requiresAcademicContext}
                  onCheckedChange={(checked) =>
                    setEditCategoryForm((prev) => ({ ...prev, requiresAcademicContext: checked }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditingCategory(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateCategory}>Save Changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Template dialogs */}
        <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingTemplate ? "Edit Template" : "Create Template"}</DialogTitle>
              <DialogDescription>
                {editingTemplate
                  ? "Update the template details and subtasks"
                  : "Create a reusable task template with predefined subtasks"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Standard Paper Marking Workflow"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={newTemplate.description}
                  onChange={(e) => setNewTemplate((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of what this template is for..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Subtasks</Label>
                  <Button variant="outline" size="sm" onClick={handleAddSubtask}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Subtask
                  </Button>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {newTemplate.subtasks.map((subtask, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={subtask.title}
                        onChange={(e) => handleSubtaskChange(index, "title", e.target.value)}
                        placeholder="Subtask title"
                        className="flex-1"
                      />
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          value={subtask.dueOffset}
                          onChange={(e) =>
                            handleSubtaskChange(index, "dueOffset", Number.parseInt(e.target.value) || 0)
                          }
                          className="w-20"
                          min={1}
                        />
                        <span className="text-xs text-muted-foreground whitespace-nowrap">days</span>
                      </div>
                      {newTemplate.subtasks.length > 1 && (
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveSubtask(index)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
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
                disabled={!newTemplate.name || newTemplate.subtasks.some((s) => !s.title)}
              >
                {editingTemplate ? "Save Changes" : "Create Template"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!viewingTemplate} onOpenChange={() => setViewingTemplate(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{viewingTemplate?.name}</DialogTitle>
              <DialogDescription>{viewingTemplate?.description}</DialogDescription>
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
              <AlertDialogAction onClick={handleDeleteTemplate} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <Toaster />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-[family-name:var(--font-display)] font-semibold text-foreground">
            Task Categories
          </h1>
          <p className="text-sm text-muted-foreground">Manage work categories and link them to progress checklists</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-border/50">
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{categories.length}</div>
            <p className="text-sm text-muted-foreground">Total Categories</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{categories.filter((c) => c.isActive).length}</div>
            <p className="text-sm text-muted-foreground">Active Categories</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{categories.reduce((acc, c) => acc + c.checklistCount, 0)}</div>
            <p className="text-sm text-muted-foreground">Total Checklists</p>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="pt-4">
            <div className="text-2xl font-bold">{categories.reduce((acc, c) => acc + c.taskCount, 0)}</div>
            <p className="text-sm text-muted-foreground">Total Tasks</p>
          </CardContent>
        </Card>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => {
          const IconComponent = getIcon(category.icon)
          return (
            <Card
              key={category.id}
              className={cn(
                "border-border/50 hover:shadow-lg hover:border-primary/50 cursor-pointer transition-all",
                !category.isActive && "opacity-60",
              )}
              onClick={() => openCategoryPanel(category)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        getColorBgClass(category.color),
                      )}
                    >
                      <IconComponent
                        className={cn(
                          "w-5 h-5",
                          getColorClass(category.color)
                            .replace("text-white", "")
                            .replace("text-primary-foreground", "text-primary"),
                        )}
                      />
                    </div>
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        {category.name}
                        {!category.isActive && (
                          <Badge variant="outline" className="text-xs">
                            Inactive
                          </Badge>
                        )}
                      </CardTitle>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{category.description}</p>
                <div className="flex items-center gap-3 mb-3">
                  <Badge variant="secondary" className="text-xs">
                    {category.taskCount} Tasks
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {category.checklistCount} Checklists
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {category.templates?.length || 0} Templates
                  </Badge>
                </div>
                {category.requiresAcademicContext && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <GraduationCap className="w-3 h-3" />
                    Requires academic context
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}

        {/* Add New Category Card */}
        <Card
          className="border-dashed border-2 hover:border-primary/50 cursor-pointer transition-colors"
          onClick={() => setIsAddModalOpen(true)}
        >
          <CardContent className="flex flex-col items-center justify-center h-full min-h-[200px] text-muted-foreground">
            <Plus className="w-8 h-8 mb-2" />
            <p className="text-sm font-medium">Add New Category</p>
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit Category Modal */}
      <Dialog
        open={isAddModalOpen || isEditModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddModalOpen(false)
            setIsEditModalOpen(false)
            setSelectedCategory(null)
            setNewCategory({
              name: "",
              description: "",
              icon: "clipboard",
              color: "primary",
              requiresAcademicContext: false,
            })
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditModalOpen ? "Edit Category" : "Add New Category"}</DialogTitle>
            <DialogDescription>
              {isEditModalOpen
                ? "Update the category details below."
                : "Create a new work category for task assignment."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="categoryName">Category Name *</Label>
              <Input
                id="categoryName"
                placeholder="e.g., Paper Marking"
                value={newCategory.name}
                onChange={(e) => setNewCategory((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="categoryDesc">Description</Label>
              <Textarea
                id="categoryDesc"
                placeholder="Brief description of this category..."
                value={newCategory.description}
                onChange={(e) => setNewCategory((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Icon</Label>
                <Select
                  value={newCategory.icon}
                  onValueChange={(v) => setNewCategory((prev) => ({ ...prev, icon: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {iconOptions.map((opt) => {
                      const Icon = opt.icon
                      return (
                        <SelectItem key={opt.value} value={opt.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            {opt.label}
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Select
                  value={newCategory.color}
                  onValueChange={(v) => setNewCategory((prev) => ({ ...prev, color: v }))}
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
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <Label className="text-sm font-medium">Requires Academic Context</Label>
                <p className="text-xs text-muted-foreground">
                  Tasks in this category will need year, batch, and semester
                </p>
              </div>
              <Switch
                checked={newCategory.requiresAcademicContext}
                onCheckedChange={(checked) => setNewCategory((prev) => ({ ...prev, requiresAcademicContext: checked }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false)
                setIsEditModalOpen(false)
              }}
            >
              Cancel
            </Button>
            <Button onClick={isEditModalOpen ? handleUpdateCategory : handleAddCategory}>
              {isEditModalOpen ? "Save Changes" : "Add Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Template modal dialog is now handled within the category panel, so this is removed */}
    </div>
  )
}
