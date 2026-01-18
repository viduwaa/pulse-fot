"use client"

import { useAuth } from "@/lib/auth"
import { SettingsView } from "@/components/dashboard/views/settings-view"

export default function SettingsPage() {
    const { profile } = useAuth()

    if (!profile) return null

    return (
        <SettingsView
            currentUserRole={profile.role}
            currentUserDepartment={profile.departmentCode}
        />
    )
}
