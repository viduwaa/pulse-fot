"use client"

import { useRouter } from "next/navigation"
import { KanbanView } from "@/components/dashboard/views/kanban"
import { useAuth } from "@/lib/auth"

export default function KanbanPage() {
    const router = useRouter()
    const { profile } = useAuth()

    const handleTaskSelect = (taskId: string) => {
        router.push(`/dashboard/tasks/${taskId}`)
    }

    return (
        <KanbanView
            onTaskSelect={handleTaskSelect}
            userRole={profile?.role || 'team_member'}
            userDepartment={profile?.departmentCode}
            userId={profile?.id}
        />
    )
}
