import { useQuery } from '@tanstack/react-query'

interface Semester {
  id: string
  academic_year_id: string
  year_number: number
  semester_number: number
  status: 'pending' | 'ongoing' | 'completed'
  academic_year?: {
    id: string
    label: string
  }
}

interface UseSemestersOptions {
  academicYearId?: string
}

async function fetchSemesters(options: UseSemestersOptions = {}): Promise<Semester[]> {
  const params = new URLSearchParams()
  if (options.academicYearId) params.append('academic_year_id', options.academicYearId)

  const url = `/api/academic/semesters${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch semesters')
  }
  return response.json()
}

export function useSemesters(options: UseSemestersOptions = {}) {
  return useQuery({
    queryKey: ['semesters', options],
    queryFn: () => fetchSemesters(options),
  })
}
