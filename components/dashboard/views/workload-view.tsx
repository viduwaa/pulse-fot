"use client"

import { useState } from "react"
import {
    useWorkloadStats,
    useTeamWorkload,
    useDepartmentWorkload,
    useWorkloadTrends,
} from "@/lib/hooks/api/use-workload"
import {
    WorkloadHeader,
    WorkloadStatsCards,
    WorkloadCharts,
    WorkloadTeamTable,
    WorkloadViewSkeleton,
} from "./workload"

interface WorkloadViewProps {
    onTaskSelect: (taskId: string) => void
}

export function WorkloadView({ onTaskSelect }: WorkloadViewProps) {
    const [filterDepartment, setFilterDepartment] = useState<string>("all")
    const [sortBy, setSortBy] = useState<string>("workload")

    // Determine department filter for API calls
    const deptIdForApi = filterDepartment === "all" ? undefined : filterDepartment

    // Fetch all workload data
    const { data: stats, isLoading: isLoadingStats } = useWorkloadStats(deptIdForApi)
    const { data: teamData, isLoading: isLoadingTeam } = useTeamWorkload(deptIdForApi)
    const { data: departmentData, isLoading: isLoadingDepartments } = useDepartmentWorkload()
    const { data: trendsData, isLoading: isLoadingTrends } = useWorkloadTrends(deptIdForApi)

    // Check if initial data is loading
    const isInitialLoading = isLoadingStats && isLoadingTeam && isLoadingDepartments && isLoadingTrends

    if (isInitialLoading) {
        return <WorkloadViewSkeleton />
    }

    const handleExport = () => {
        // TODO: Implement export functionality
        console.log("Export workload report")
    }

    return (
        <div className="h-full flex flex-col overflow-auto">
            <WorkloadHeader onExport={handleExport} />

            <div className="flex-1 p-6 space-y-6">
                <WorkloadStatsCards stats={stats} isLoading={isLoadingStats} />

                <WorkloadCharts
                    departmentData={departmentData?.departments}
                    trendsData={trendsData?.weeklyTrends}
                    isLoadingDepartments={isLoadingDepartments}
                    isLoadingTrends={isLoadingTrends}
                />

                <WorkloadTeamTable
                    teamMembers={teamData?.teamMembers}
                    departments={teamData?.departments}
                    isLoading={isLoadingTeam}
                    filterDepartment={filterDepartment}
                    onFilterDepartmentChange={setFilterDepartment}
                    sortBy={sortBy}
                    onSortByChange={setSortBy}
                />
            </div>
        </div>
    )
}
