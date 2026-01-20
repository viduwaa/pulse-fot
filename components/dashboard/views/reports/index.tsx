'use client'

import { useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Filter, PieChart, FileText, Building2, Users } from 'lucide-react'

import { ReportsViewSkeleton } from './reports-skeleton'
import { ReportsAnalytics } from './reports-analytics'
import { TaskReportView } from './task-report'
import { UserReportView } from './user-report'

import { useReportSummary } from '@/lib/hooks/api/use-reports'
import type { ReportFilters } from './types'

interface ReportsViewProps {
    userRole?: string
    userDepartmentId?: string | null
}

type TabValue = 'task-reports' | 'analytics' | 'user-reports'

export function ReportsView({
    userRole = 'admin',
    userDepartmentId = null
}: ReportsViewProps) {
    const [activeTab, setActiveTab] = useState<TabValue>('task-reports')
    const [filters, setFilters] = useState<ReportFilters>({
        period: 'month',
        departmentId: userRole === 'super_admin' ? null : userDepartmentId,
    })

    // Fetch report summary (includes departments for filtering)
    const {
        data: summaryData,
        isLoading: summaryLoading,
    } = useReportSummary({
        period: filters.period,
        departmentId: filters.departmentId || undefined,
    })

    // Get departments from API response (for super_admin filtering)
    const availableDepartments = summaryData?.departments || []

    const handleDepartmentChange = (departmentId: string) => {
        setFilters(prev => ({
            ...prev,
            departmentId: departmentId === 'all' ? null : departmentId
        }))
    }

    if (summaryLoading && activeTab === 'analytics') {
        return <ReportsViewSkeleton />
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Reports & Analytics</h1>
                    <p className="text-muted-foreground">
                        Generate and export comprehensive performance reports
                    </p>
                </div>

                {/* Department Filter for super_admin in Analytics tab */}
                {activeTab === 'analytics' && userRole === 'super_admin' && availableDepartments.length > 0 && (
                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <Select
                            value={filters.departmentId || 'all'}
                            onValueChange={handleDepartmentChange}
                        >
                            <SelectTrigger className="w-[200px]">
                                <Building2 className="mr-2 h-4 w-4" />
                                <SelectValue placeholder="All Departments" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Departments</SelectItem>
                                {availableDepartments.map((dept) => (
                                    <SelectItem key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)} className="w-full">
                <TabsList className={`grid w-full max-w-lg ${userRole !== 'team_member' ? 'grid-cols-3' : 'grid-cols-2'}`}>
                    <TabsTrigger value="task-reports" className="gap-2">
                        <FileText className="w-4 h-4" />
                        Task Reports
                    </TabsTrigger>
                    <TabsTrigger value="analytics" className="gap-2">
                        <PieChart className="w-4 h-4" />
                        Analytics
                    </TabsTrigger>
                    {userRole !== 'team_member' && (
                        <TabsTrigger value="user-reports" className="gap-2">
                            <Users className="w-4 h-4" />
                            User Reports
                        </TabsTrigger>
                    )}
                </TabsList>

                {/* Task Reports Tab Content */}
                <TabsContent value="task-reports" className="mt-6">
                    <TaskReportView
                        userRole={userRole}
                        departments={availableDepartments}
                        userDepartmentId={userDepartmentId}
                    />
                </TabsContent>

                {/* Analytics Tab Content */}
                <TabsContent value="analytics" className="mt-6">
                    <ReportsAnalytics departmentId={filters.departmentId || undefined} />
                </TabsContent>

                {/* User Reports Tab Content */}
                {userRole !== 'team_member' && (
                    <TabsContent value="user-reports" className="mt-6">
                        <UserReportView />
                    </TabsContent>
                )}
            </Tabs>
        </div>
    )
}

// Re-export types
export type { ReportFilters, CategoryDistribution } from './types'
