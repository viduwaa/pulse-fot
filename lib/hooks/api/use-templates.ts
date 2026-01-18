import { useQuery } from '@tanstack/react-query'

interface TaskTemplate {
  id: string
  name: string
  description?: string
  category_id?: string
  created_by?: string
  is_active: boolean
  subtasks?: { title: string; due_offset?: number }[]
}

async function fetchTemplates(): Promise<TaskTemplate[]> {
  const response = await fetch('/api/categories/templates')
  if (!response.ok) {
    throw new Error('Failed to fetch templates')
  }
  return response.json()
}

export function useTemplates() {
  return useQuery({
    queryKey: ['templates'],
    queryFn: fetchTemplates,
  })
}
