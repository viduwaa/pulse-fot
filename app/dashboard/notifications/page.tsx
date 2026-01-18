"use client"

import { useRouter } from "next/navigation"
import { NotificationsCenter } from "@/components/dashboard/views/notifications-center"

export default function NotificationsPage() {
    const router = useRouter()

    const handleTaskSelect = (taskId: string) => {
        router.push(`/dashboard/tasks/${taskId}`)
    }

    return <NotificationsCenter onTaskSelect={handleTaskSelect} />
}
