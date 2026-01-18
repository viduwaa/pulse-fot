"use client"

import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { TasksView } from "@/components/dashboard/views/tasks-view"

export default function TasksPage() {
    const { profile } = useAuth()
    const router = useRouter()

    if (!profile) return null

    const handleTaskSelect = (taskId: string) => {
        router.push(`/dashboard/tasks/${taskId}`)
    }

    return <TasksView onTaskSelect={handleTaskSelect} currentUserRole={profile.role} />
}
