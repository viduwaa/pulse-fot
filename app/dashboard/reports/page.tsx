"use client"

import { useAuth } from "@/lib/auth"
import { ReportsView } from "@/components/dashboard/views/reports"

export default function ReportsPage() {
    const { profile } = useAuth()

    if (!profile) return null

    return (
        <ReportsView
            userRole={profile.role}
            userDepartmentId={profile.departmentId}
        />
    )
}
