"use client"

import { useRouter } from "next/navigation"
import { KanbanView } from "@/components/dashboard/views/kanban"

export default function KanbanPage() {
    const router = useRouter()

    const handleTaskSelect = (taskId: string) => {
        router.push(`/dashboard/tasks/${taskId}`)
    }

    return <KanbanView onTaskSelect={handleTaskSelect} />
}
