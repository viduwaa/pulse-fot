"use client"

import { useAuth } from "@/lib/auth"
import { ReportsView } from "@/components/dashboard/views/reports"
import { TeamMemberReports } from "@/components/dashboard/views/reports/team-member-reports"

export default function ReportsPage() {
    const { profile } = useAuth()

    if (!profile) return null

    // Team members get their personal reports view
    if (profile.role === 'team_member') {
        return <TeamMemberReports />
    }

    return (
        <ReportsView
            userRole={profile.role}
            userDepartmentId={profile.departmentId}
        />
    )
}
