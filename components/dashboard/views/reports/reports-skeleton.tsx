'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

export function ReportsStatsSkeleton() {
    return (
        <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                    <CardHeader className="pb-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-8 w-20 mt-1" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-3 w-32" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

export function ReportsChartsSkeleton() {
    return (
        <div className="grid gap-6 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-5 w-48" />
                        <Skeleton className="h-4 w-64 mt-1" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-[300px] w-full" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

export function ReportsDepartmentSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-5 w-56" />
                <Skeleton className="h-4 w-72 mt-1" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-[300px] w-full" />
            </CardContent>
        </Card>
    )
}

export function ReportsTableSkeleton() {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-64 mt-1" />
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {/* Table header */}
                    <div className="flex gap-4 pb-2 border-b">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Skeleton key={i} className="h-4 flex-1" />
                        ))}
                    </div>
                    {/* Table rows */}
                    {Array.from({ length: 5 }).map((_, rowIdx) => (
                        <div key={rowIdx} className="flex gap-4 py-2">
                            {Array.from({ length: 5 }).map((_, colIdx) => (
                                <Skeleton key={colIdx} className="h-4 flex-1" />
                            ))}
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

export function ReportsViewSkeleton() {
    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <Skeleton className="h-7 w-48" />
                    <Skeleton className="h-4 w-72 mt-2" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-9 w-32" />
                    <Skeleton className="h-9 w-32" />
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-wrap gap-4">
                        <Skeleton className="h-9 w-[180px]" />
                        <Skeleton className="h-9 w-[200px]" />
                        <Skeleton className="h-8 w-24" />
                    </div>
                </CardContent>
            </Card>

            {/* Stats */}
            <ReportsStatsSkeleton />

            {/* Charts */}
            <ReportsChartsSkeleton />

            {/* Department Performance */}
            <ReportsDepartmentSkeleton />

            {/* Table */}
            <ReportsTableSkeleton />
        </div>
    )
}
