import { useQuery } from '@tanstack/react-query'

interface TaskAssignee {
  id: string
  user_id: string
  user: {
    id: string
    first_name: string
    last_name: string
    full_name: string
    avatar_url?: string
  }
}

interface Task {
  id: string
  title: string
  description?: string
  status: 'pending' | 'in-progress' | 'completed' | 'delayed'
  priority: 'low' | 'medium' | 'high' | 'critical'
  due_date: string
  created_at: string
  department_id?: string
  category_id?: string
  department?: {
    id: string
    code: string
    name: string
  }
  category?: {
    id: string
    name: string
  }
  assignees?: TaskAssignee[]
}

interface UseTasksOptions {
  status?: string
  departmentId?: string
  assigneeId?: string
  allDepartments?: boolean
}

async function fetchTasks(options: UseTasksOptions = {}): Promise<Task[]> {
  const params = new URLSearchParams()
  if (options.status) params.append('status', options.status)
  if (options.departmentId) params.append('department_id', options.departmentId)
  if (options.assigneeId) params.append('assignee_id', options.assigneeId)
  if (options.allDepartments) params.append('all_departments', 'true')

  const url = `/api/tasks${params.toString() ? `?${params.toString()}` : ''}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch tasks')
  }
  return response.json()
}

export function useTasks(options: UseTasksOptions = {}) {
  return useQuery({
    queryKey: ['tasks', options],
    queryFn: () => fetchTasks(options),
  })
}
