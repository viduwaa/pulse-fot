import { useQuery } from '@tanstack/react-query'

export interface CategoryTemplate {
  id: string
  name: string
  description?: string
  default_priority?: string
  estimated_hours?: number
  created_at?: string
  created_by?: string
  subtasks?: {
    id: string
    title: string
    description?: string
    due_offset_days?: number
    order_index?: number
  }[]
}

export interface TaskCategoryData {
  id: string
  name: string
  code: string
  description?: string
  color?: string
  icon?: string
  requires_academic_context?: boolean
  is_system?: boolean
  is_active?: boolean
  display_order?: number
  task_count?: number
  checklist_count?: number
  created_at?: string
  templates?: CategoryTemplate[]
}

async function fetchCategories(): Promise<TaskCategoryData[]> {
  const response = await fetch('/api/categories')
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to fetch categories')
  }
  return response.json()
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })
}

// Convenience hook for active categories only
export function useActiveCategories() {
  const query = useCategories()
  return {
    ...query,
    data: query.data?.filter(c => c.is_active !== false) ?? [],
  }
}
