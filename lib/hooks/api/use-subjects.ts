import { useQuery } from '@tanstack/react-query'

interface SubjectSemester {
  semester_id: string
  semester: {
    id: string
    year_number: number
    semester_number: number
    academic_year: {
      id: string
      label: string
    }
  }
}

interface SubjectBatch {
  batch_id: string
  batch: {
    id: string
    year: number
    current_year: number
  }
}

interface SubjectLecturer {
  id: string
  user_id: string
  is_coordinator: boolean
  user: {
    id: string
    first_name: string
    last_name: string
    full_name: string
    avatar_url?: string
  }
}

interface Subject {
  id: string
  code: string
  name: string
  description?: string
  credits: number
  type: 'compulsory' | 'optional'
  department_id: string
  target_year?: number
  is_active: boolean
  department?: {
    id: string
    code: string
    name: string
  }
  semesters?: SubjectSemester[]
  batches?: SubjectBatch[]
  lecturers?: SubjectLecturer[]
}

interface UseSubjectsOptions {
  departmentId?: string
  semesterId?: string
  targetYear?: number
}

async function fetchSubjects(options: UseSubjectsOptions = {}): Promise<Subject[]> {
  const params = new URLSearchParams()
  if (options.departmentId) params.append('department_id', options.departmentId)
  if (options.semesterId) params.append('semester_id', options.semesterId)
  if (options.targetYear) params.append('target_year', options.targetYear.toString())

  const url = `/api/academic/subjects${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch subjects')
  }
  return response.json()
}

export function useSubjects(options: UseSubjectsOptions = {}) {
  return useQuery({
    queryKey: ['subjects', options],
    queryFn: () => fetchSubjects(options),
  })
}
