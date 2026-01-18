'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar, Filter, AlertCircle, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

import { ReportsStats } from './reports-stats'
import { TrendChart, CategoryChart, DepartmentChart } from './reports-charts'
import { SavedReports } from './saved-reports'
import { ReportsExport, QuickExportButtons } from './reports-export'
import { ReportsViewSkeleton, ReportsStatsSkeleton, ReportsChartsSkeleton, ReportsDepartmentSkeleton } from './reports-skeleton'

import { useReportSummary, useDepartmentComparison } from '@/lib/hooks/api/use-reports'
import type { ReportFilters } from './types'

interface ReportsViewProps {
    userRole?: string
    userDepartmentId?: string | null
}

export function ReportsView({
    userRole = 'admin',
    userDepartmentId = null
}: ReportsViewProps) {
    const [filters, setFilters] = useState<ReportFilters>({
        period: 'month',
        departmentId: userRole === 'super_admin' ? null : userDepartmentId,
    })

    // Separate filter for category chart (allows filtering without changing global view)
    const [categoryDeptFilter, setCategoryDeptFilter] = useState<string | null>(null)

    // Fetch report summary (includes departments for filtering)
    const {
        data: summaryData,
        isLoading: summaryLoading,
        error: summaryError,
        refetch: refetchSummary,
    } = useReportSummary({
        period: filters.period,
        departmentId: filters.departmentId || undefined,
    })

    // Fetch category-specific data when category dept filter is set
    const {
        data: categorySummaryData,
        isLoading: categoryLoading,
        isFetching: categoryFetching,
    } = useReportSummary({
        period: filters.period,
        departmentId: categoryDeptFilter || undefined,
    })

    // Debug: Log category filter and data
    console.log('[ReportsView] categoryDeptFilter:', categoryDeptFilter)
    console.log('[ReportsView] categorySummaryData:', categorySummaryData?.categoryDistribution)

    // Use filtered category data if filter is set, otherwise use global summary
    const categoryDistribution = categoryDeptFilter
        ? (categorySummaryData?.categoryDistribution || [])
        : (summaryData?.categoryDistribution || [])

    // Fetch department comparison
    const {
        data: departmentData,
        isLoading: departmentLoading,
        error: departmentError,
        refetch: refetchDepartments,
    } = useDepartmentComparison({
        departmentId: filters.departmentId || undefined,
    })

    // Get departments from API response (for super_admin and admin)
    const availableDepartments = summaryData?.departments || []

    // Debug: Log departments data
    console.log('[ReportsView] userRole:', userRole)
    console.log('[ReportsView] availableDepartments:', availableDepartments)
    console.log('[ReportsView] summaryData?.departments:', summaryData?.departments)

    const handlePeriodChange = (period: string) => {
        setFilters(prev => ({ ...prev, period: period as ReportFilters['period'] }))
    }

    const handleDepartmentChange = (departmentId: string) => {
        setFilters(prev => ({
            ...prev,
            departmentId: departmentId === 'all' ? null : departmentId
        }))
    }

    const handleLoadSavedReport = (savedFilters: Record<string, unknown>) => {
        if (savedFilters.period) {
            setFilters(prev => ({
                ...prev,
                period: savedFilters.period as ReportFilters['period'],
                departmentId: (savedFilters.departmentId as string) || null,
            }))
        }
    }

    const handleRefresh = () => {
        refetchSummary()
        refetchDepartments()
    }

    // Error state
    const hasError = summaryError || departmentError

    if (summaryLoading && departmentLoading) {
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
                <QuickExportButtons filters={filters} />
            </div>

            {/* Error Alert */}
            {hasError && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error loading reports</AlertTitle>
                    <AlertDescription className="flex items-center justify-between">
                        <span>
                            {summaryError instanceof Error ? summaryError.message : 'Failed to load report data'}
                        </span>
                        <Button variant="outline" size="sm" onClick={handleRefresh}>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Retry
                        </Button>
                    </AlertDescription>
                </Alert>
            )}

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Filters:</span>
                        </div>
                        <Select value={filters.period} onValueChange={handlePeriodChange}>
                            <SelectTrigger className="w-[180px]">
                                <Calendar className="mr-2 h-4 w-4" />
                                <SelectValue placeholder="Select period" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="week">This Week</SelectItem>
                                <SelectItem value="month">This Month</SelectItem>
                                <SelectItem value="quarter">This Quarter</SelectItem>
                                <SelectItem value="year">This Year</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Only super_admin can filter by department */}
                        {userRole === 'super_admin' && availableDepartments.length > 0 && (
                            <Select
                                value={filters.departmentId || 'all'}
                                onValueChange={handleDepartmentChange}
                            >
                                <SelectTrigger className="w-[200px]">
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
                        )}

                        <Button variant="secondary" size="sm" onClick={handleRefresh}>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Refresh
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Summary Stats */}
            {summaryLoading ? (
                <ReportsStatsSkeleton />
            ) : summaryData?.stats ? (
                <ReportsStats stats={summaryData.stats} />
            ) : null}

            {/* Charts Row */}
            {summaryLoading ? (
                <ReportsChartsSkeleton />
            ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Monthly Trend */}
                    {summaryData?.trends && summaryData.trends.length > 0 && (
                        <TrendChart data={summaryData.trends} />
                    )}

                    {/* Task Distribution */}
                    {(categoryDistribution.length > 0 || categoryLoading) && (
                        <CategoryChart
                            data={categoryDistribution}
                            departments={['super_admin', 'admin'].includes(userRole) ? availableDepartments : undefined}
                            selectedDepartment={categoryDeptFilter}
                            onDepartmentChange={(deptId) => setCategoryDeptFilter(deptId === 'all' ? null : deptId)}
                            isLoading={categoryLoading || categoryFetching}
                        />
                    )}
                </div>
            )}

            {/* Department Performance */}
            {departmentLoading ? (
                <ReportsDepartmentSkeleton />
            ) : departmentData?.departments && departmentData.departments.length > 0 ? (
                <DepartmentChart data={departmentData.departments} />
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>Department Performance Analysis</CardTitle>
                        <CardDescription>Efficiency scores and completion rates by department</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
                            No department data available
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Saved Reports */}
            <SavedReports
                currentFilters={filters}
                onLoadReport={handleLoadSavedReport}
            />

            {/* Export Options */}
            <ReportsExport filters={filters} />
        </div>
    )
}

// Re-export types
export type { ReportFilters, CategoryDistribution } from './types'
