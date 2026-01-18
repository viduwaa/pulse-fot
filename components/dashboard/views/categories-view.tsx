"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Plus,
  Loader2,
  Sparkles,
  FolderOpen,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/lib/hooks/api"
import type { TaskCategory } from "@/lib/types"
import { CategoryList } from "./categories/CategoryList"
import { CategoryDetail } from "./categories/CategoryDetail"
import { AcademicContextSelector } from "@/components/dashboard/shared/academic-context-selector"
import { IconPicker, normalizeLegacyIcon } from "@/components/ui/icon-picker"

const colorOptions = [
  { value: "primary", label: "Ocean Blue", class: "bg-blue-500" },
  { value: "success", label: "Emerald", class: "bg-emerald-500" },
  { value: "warning", label: "Sunset", class: "bg-amber-500" },
  { value: "destructive", label: "Ruby", class: "bg-red-500" },
  { value: "purple", label: "Violet", class: "bg-violet-500" },
  { value: "cyan", label: "Teal", class: "bg-cyan-500" },
]

export function CategoriesView() {
  const { toast } = useToast()

  // TanStack Query hooks
  const { data: categoriesData = [], isLoading, error } = useCategories()
  const createCategoryMutation = useCreateCategory()
  const updateCategoryMutation = useUpdateCategory()
  const deleteCategoryMutation = useDeleteCategory()

  // Transform API data
  const categories: TaskCategory[] = React.useMemo(() => {
    return categoriesData.map((cat: any) => ({
      id: cat.id,
      name: cat.name,
      description: cat.description || "",
      icon: cat.icon || "clipboard",
      color: cat.color || "primary",
      requiresAcademicContext: cat.requires_academic_context ?? false,
      isActive: cat.is_active !== false,
      checklistCount: 0, // Removed - checklists no longer used
      taskCount: cat.task_count ?? 0,
      createdAt: cat.created_at?.split("T")[0] || "",
      templates: (cat.templates || []).map((t: any) => ({
        id: t.id,
        name: t.name,
        description: t.description || "",
        subtasks: (t.subtasks || []).map((s: any) => ({
          title: s.title,
          dueOffset: s.due_offset_days || 0,
        })),
        createdAt: t.created_at?.split("T")[0] || "",
        createdBy: t.created_by || "System",
        categoryId: cat.id,
      })),
    }))
  }, [categoriesData])

  // State
  const [selectedCategory, setSelectedCategory] = React.useState<TaskCategory | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [newCategory, setNewCategory] = React.useState({
    name: "",
    description: "",
    icon: "clipboard",
    color: "primary",
    requiresAcademicContext: false,
  })

  // Handlers
  const handleAddCategory = async () => {
    if (!newCategory.name) {
      toast({
        title: "Error",
        description: "Category name is required",
        variant: "destructive",
      })
      return
    }

    try {
      await createCategoryMutation.mutateAsync({
        name: newCategory.name,
        code: newCategory.name.toLowerCase().replace(/\s+/g, "-"),
        description: newCategory.description,
        icon: newCategory.icon,
        color: newCategory.color,
        requires_academic_context: newCategory.requiresAcademicContext,
      })
      toast({
        title: "Category Created",
        description: `"${newCategory.name}" has been created successfully`,
      })
      setNewCategory({
        name: "",
        description: "",
        icon: "clipboard",
        color: "primary",
        requiresAcademicContext: false,
      })
      setIsAddModalOpen(false)
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to create category",
        variant: "destructive",
      })
    }
  }

  const handleToggleActive = async (categoryId: string) => {
    const cat = categories.find((c) => c.id === categoryId)
    if (!cat) return

    try {
      await updateCategoryMutation.mutateAsync({
        id: categoryId,
        is_active: !cat.isActive,
      })
      if (selectedCategory?.id === categoryId) {
        setSelectedCategory((prev) =>
          prev ? { ...prev, isActive: !prev.isActive } : null
        )
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to toggle status",
        variant: "destructive",
      })
    }
  }

  const handleUpdateCategory = async (data: any) => {
    try {
      await updateCategoryMutation.mutateAsync(data)
      toast({
        title: "Category Updated",
        description: "Changes saved successfully",
      })
      // Update local selected category
      const updated = categories.find((c) => c.id === data.id)
      if (updated) {
        setSelectedCategory({
          ...updated,
          name: data.name || updated.name,
          description: data.description || updated.description,
          icon: data.icon || updated.icon,
          color: data.color || updated.color,
          requiresAcademicContext: data.requires_academic_context ?? updated.requiresAcademicContext,
        })
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update",
        variant: "destructive",
      })
    }
  }

  const handleDeleteCategory = async (category: TaskCategory) => {
    if (category.taskCount > 0) {
      toast({
        title: "Cannot Delete",
        description: `This category has ${category.taskCount} active tasks. Reassign them first.`,
        variant: "destructive",
      })
      return
    }

    try {
      await deleteCategoryMutation.mutateAsync(category.id)
      setSelectedCategory(null)
      toast({
        title: "Category Deleted",
        description: `"${category.name}" has been deleted`,
      })
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to delete",
        variant: "destructive",
      })
    }
  }

  // Loading State
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading categories...</p>
        </div>
      </div>
    )
  }

  // Error State
  if (error) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-destructive font-medium">Failed to load categories</p>
          <p className="text-sm text-muted-foreground mt-1">{error.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex">
      <Toaster />

      {/* Left Panel - Category List */}
      <div className={cn(
        "border-r border-border/50 transition-all duration-300",
        selectedCategory ? "w-80 hidden md:block" : "w-[60%]"
      )}>
        <CategoryList
          categories={categories}
          selectedId={selectedCategory?.id || null}
          onSelect={(cat) => setSelectedCategory(cat)}
          onAdd={() => setIsAddModalOpen(true)}
          onToggleActive={handleToggleActive}
          isCreating={createCategoryMutation.isPending}
        />
      </div>

      {/* Right Panel - Category Detail */}
      <AnimatePresence mode="wait">
        {selectedCategory && (
          <motion.div
            key={selectedCategory.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.2 }}
            className="flex-1 relative overflow-hidden"
          >
            <CategoryDetail
              category={selectedCategory}
              onBack={() => setSelectedCategory(null)}
              onToggleActive={handleToggleActive}
              onUpdate={handleUpdateCategory}
              onDelete={handleDeleteCategory}
              isUpdating={updateCategoryMutation.isPending}
              isDeleting={deleteCategoryMutation.isPending}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State when no category selected (desktop) */}
      {!selectedCategory && (
        <div className="hidden md:flex flex-1 items-center justify-center bg-muted/20">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <FolderOpen className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">Select a category</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Choose from the list to view details
            </p>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Create Category
            </DialogTitle>
            <DialogDescription>
              Add a new work category for task organization.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                value={newCategory.name}
                onChange={(e) =>
                  setNewCategory((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g., Paper Marking"
                disabled={createCategoryMutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newCategory.description}
                onChange={(e) =>
                  setNewCategory((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Brief description..."
                rows={2}
                disabled={createCategoryMutation.isPending}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Icon</Label>
                <IconPicker
                  value={newCategory.icon}
                  onChange={(v) =>
                    setNewCategory((p) => ({ ...p, icon: v }))
                  }
                  disabled={createCategoryMutation.isPending}
                />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Select
                  value={newCategory.color}
                  onValueChange={(v) =>
                    setNewCategory((p) => ({ ...p, color: v }))
                  }
                  disabled={createCategoryMutation.isPending}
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
                checked={newCategory.requiresAcademicContext}
                onCheckedChange={(v) =>
                  setNewCategory((p) => ({ ...p, requiresAcademicContext: v }))
                }
                disabled={createCategoryMutation.isPending}
              />
            </div>
            {newCategory.requiresAcademicContext && (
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
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddCategory}
              disabled={createCategoryMutation.isPending}
            >
              {createCategoryMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Create Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
