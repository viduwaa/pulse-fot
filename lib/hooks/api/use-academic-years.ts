import { useQuery } from '@tanstack/react-query'

interface Semester {
  id: string
  academic_year_id: string
  year_number: number
  semester_number: number
  status: 'pending' | 'ongoing' | 'completed'
}

interface AcademicYear {
  id: string
  label: string
  start_year: number
  end_year: number
  status: 'pending' | 'active' | 'completed'
  semesters?: Semester[]
}

async function fetchAcademicYears(): Promise<AcademicYear[]> {
  const response = await fetch('/api/academic/years')
  if (!response.ok) {
    throw new Error('Failed to fetch academic years')
  }
  return response.json()
}

export function useAcademicYears() {
  return useQuery({
    queryKey: ['academic-years'],
    queryFn: fetchAcademicYears,
  })
}
