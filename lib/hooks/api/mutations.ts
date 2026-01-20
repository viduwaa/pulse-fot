import { useMutation, useQueryClient } from '@tanstack/react-query'

// --- Subject Mutations ---

interface CreateSubjectData {
  code: string
  name: string
  credits: number
  type: 'compulsory' | 'optional'
  department_id: string
  target_year?: number
  semester_ids?: string[]
}

interface UpdateSubjectData {
  id: string
  code?: string
  name?: string
  credits?: number
  type?: 'compulsory' | 'optional'
  department_id?: string
  target_year?: number
  semester_ids?: string[]
}

export function useCreateSubject() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateSubjectData | CreateSubjectData[]) => {
      const response = await fetch('/api/academic/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create subject')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] })
    },
  })
}

export function useUpdateSubject() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateSubjectData) => {
      const response = await fetch('/api/academic/subjects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update subject')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] })
    },
  })
}

export function useDeleteSubject() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/academic/subjects?id=${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete subject')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] })
    },
  })
}

// --- Department Mutations ---

interface CreateDepartmentData {
  code: string
  name: string
  full_name?: string
  head_id?: string
}

interface UpdateDepartmentData {
  id: string
  name?: string
  full_name?: string
  head_id?: string | null
}

export function useCreateDepartment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateDepartmentData) => {
      const response = await fetch('/api/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create department')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateDepartmentData) => {
      const response = await fetch('/api/departments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update department')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

// --- Academic Year Mutations ---

interface CreateAcademicYearData {
  label: string
  start_year: number
  end_year: number
  status?: 'pending' | 'active' | 'completed'
}

interface UpdateAcademicYearData {
  id: string
  label?: string
  start_year?: number
  end_year?: number
  status?: 'pending' | 'active' | 'completed'
}

export function useCreateAcademicYear() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateAcademicYearData) => {
      const response = await fetch('/api/academic/years', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create academic year')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-years'] })
    },
  })
}

export function useUpdateAcademicYear() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateAcademicYearData) => {
      const response = await fetch('/api/academic/years', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update academic year')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['academic-years'] })
    },
  })
}

// --- Semester Mutations ---

interface UpdateSemesterData {
  id: string
  status: 'pending' | 'ongoing' | 'completed'
}

export function useUpdateSemester() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateSemesterData) => {
      const response = await fetch('/api/academic/semesters', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update semester')
      }
      return response.json()
    },
    onSuccess: () => {
      // Semesters are nested in academic years, so invalidate that query
      queryClient.invalidateQueries({ queryKey: ['academic-years'] })
    },
  })
}


// --- Category Mutations ---

interface CreateCategoryData {
  name: string
  code: string
  description?: string
  color?: string
  icon?: string
  requires_academic_context?: boolean
}

interface UpdateCategoryData {
  id: string
  name?: string
  description?: string
  color?: string
  icon?: string
  requires_academic_context?: boolean
  is_active?: boolean
  display_order?: number
}

export function useCreateCategory() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateCategoryData) => {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create category')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateCategoryData) => {
      const response = await fetch('/api/categories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update category')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/categories?id=${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete category')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}
// --- Task Mutations ---

interface CreateTaskData {
  title: string
  description?: string
  priority: string
  category_id: string
  department_id: string
  due_date: string
  start_date?: string
  academic_year_id?: string
  semester_id?: string
  subject_id?: string
  subtasks?: {
    title: string
    assignee_id?: string
    due_date?: string
  }[]
  assignees?: string[]
  delegated_to?: string  // Project leader ID for subtask delegation
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateTaskData) => {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create task')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

// --- Template Mutations ---

interface CreateTemplateData {
  name: string
  description?: string
  category_id: string
  default_priority?: string
  estimated_hours?: number
  subtasks?: {
    title: string
    description?: string
    due_offset_days?: number
  }[]
}

interface UpdateTemplateData {
  id: string
  name?: string
  description?: string
  category_id?: string
  default_priority?: string
  estimated_hours?: number
  is_active?: boolean
  subtasks?: {
    title: string
    description?: string
    due_offset_days?: number
  }[]
}

export function useCreateTemplate() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: CreateTemplateData) => {
      const response = await fetch('/api/categories/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create template')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: UpdateTemplateData) => {
      const response = await fetch('/api/categories/templates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update template')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/categories/templates?id=${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete template')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] })
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}
