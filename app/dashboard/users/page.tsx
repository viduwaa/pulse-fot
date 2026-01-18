"use client"

import { useAuth } from "@/lib/auth"
import { UsersView } from "@/components/dashboard/views/users"

export default function UsersPage() {
    const { profile } = useAuth()

    if (!profile) return null

    return (
        <UsersView
            currentUserRole={profile.role}
            currentUserDepartment={profile.departmentCode}
        />
    )
}
