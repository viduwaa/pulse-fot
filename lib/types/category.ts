export interface TaskCategoryConfig {
  id: string
  code: string
  name: string
  description: string
  color: string
  icon: string
  requiresAcademicContext: boolean
  isSystem: boolean
  isActive: boolean
  displayOrder: number
  taskCount: number
  templates: TaskTemplate[]
  createdAt: string
  updatedAt: string
}

export interface TaskTemplate {
  id: string
  name: string
  description: string
  categoryId: string
  categoryName: string
  departmentId?: string // null = all departments
  defaultPriority: "low" | "medium" | "high" | "critical"
  estimatedHours?: number
  subtasks: TemplateSubtask[]
  questions: TemplateQuestion[]
  isActive: boolean
  usageCount: number
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface TemplateSubtask {
  id: string
  title: string
  dueOffset: number // Days offset from task due date
  orderIndex: number
}

export type QuestionType = "text" | "number" | "percentage" | "yes_no" | "multiple_choice" | "date" | "file_upload"

export interface TemplateQuestion {
  id: string
  questionText: string
  questionType: QuestionType
  options?: string[] // For multiple choice
  placeholder?: string
  helpText?: string
  validationRules?: {
    required?: boolean
    min?: number
    max?: number
    minLength?: number
    maxLength?: number
  }
  orderIndex: number
  isRequired: boolean
}

export interface CategoryCreateInput {
  name: string
  description: string
  color: string
  icon: string
  requiresAcademicContext: boolean
}

export interface TemplateCreateInput {
  name: string
  description: string
  categoryId: string
  departmentId?: string
  defaultPriority: "low" | "medium" | "high" | "critical"
  estimatedHours?: number
  subtasks: { title: string; dueOffset: number }[]
  questions: Omit<TemplateQuestion, "id">[]
}
