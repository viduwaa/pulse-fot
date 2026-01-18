import { useQuery } from '@tanstack/react-query'

interface Department {
  id: string
  code: string
  name: string
  full_name?: string
  head_id?: string
  head?: { id: string; full_name: string }
  lecturer_count: number
}

async function fetchDepartments(): Promise<Department[]> {
  const response = await fetch('/api/departments')
  if (!response.ok) {
    throw new Error('Failed to fetch departments')
  }
  return response.json()
}

export function useDepartments() {
  return useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  })
}
