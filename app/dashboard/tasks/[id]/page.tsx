"use client"

import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth"
import { TaskDetailView } from "@/components/dashboard/views/task-detail"

interface TaskDetailPageProps {
    params: Promise<{ id: string }>
}

export default function TaskDetailPage({ params }: TaskDetailPageProps) {
    const { profile } = useAuth()
    const router = useRouter()

    // Unwrap params using React.use() pattern for Next.js 15
    const { id: taskId } = require('react').use(params)

    if (!profile) return null

    const handleBack = () => {
        router.back()
    }

    return (
        <TaskDetailView
            taskId={taskId}
            onBack={handleBack}
            currentUserId={profile.id}
            currentUserRole={profile.role}
        />
    )
}
