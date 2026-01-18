"use client"

import { useRouter } from "next/navigation"
import { WorkloadView } from "@/components/dashboard/views/workload-view"

export default function WorkloadPage() {
    const router = useRouter()

    const handleTaskSelect = (taskId: string) => {
        router.push(`/dashboard/tasks/${taskId}`)
    }

    return <WorkloadView onTaskSelect={handleTaskSelect} />
}
