"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function WorkloadStatsSkeleton() {
    return (
        <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
                <Card key={i}>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-8 w-16" />
                            </div>
                            <Skeleton className="h-10 w-10 rounded-full" />
                        </div>
                        <Skeleton className="h-4 w-32 mt-2" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

export function WorkloadChartsSkeleton() {
    return (
        <div className="grid grid-cols-2 gap-6">
            {[...Array(2)].map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-5 w-40" />
                        <Skeleton className="h-4 w-56" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-end justify-between h-[250px] gap-4 px-4">
                            {[...Array(5)].map((_, j) => (
                                <div key={j} className="flex flex-col items-center gap-2 flex-1">
                                    <Skeleton
                                        className="w-full"
                                        style={{ height: `${Math.random() * 150 + 50}px` }}
                                    />
                                    <Skeleton className="h-3 w-8" />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

export function WorkloadTeamTableSkeleton() {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="space-y-2">
                        <Skeleton className="h-5 w-32" />
                        <Skeleton className="h-4 w-48" />
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-9 w-[160px]" />
                        <Skeleton className="h-9 w-[140px]" />
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-4 p-4 rounded-lg border"
                        >
                            <Skeleton className="h-10 w-10 rounded-full" />
                            <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Skeleton className="h-5 w-32" />
                                    <Skeleton className="h-5 w-20" />
                                </div>
                                <Skeleton className="h-4 w-24" />
                            </div>
                            <div className="flex items-center gap-6">
                                {[...Array(3)].map((_, j) => (
                                    <div key={j} className="text-center space-y-1">
                                        <Skeleton className="h-6 w-8 mx-auto" />
                                        <Skeleton className="h-3 w-16" />
                                    </div>
                                ))}
                                <div className="w-24 flex items-center justify-end gap-2">
                                    <Skeleton className="h-5 w-10" />
                                    <Skeleton className="h-5 w-16" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

export function WorkloadViewSkeleton() {
    return (
        <div className="h-full flex flex-col overflow-auto">
            {/* Header Skeleton */}
            <div className="flex-shrink-0 p-6 border-b border-border bg-background">
                <div className="flex items-center justify-between mb-4">
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-4 w-64" />
                    </div>
                    <Skeleton className="h-9 w-32" />
                </div>
            </div>

            {/* Content Skeleton */}
            <div className="flex-1 p-6 space-y-6">
                <WorkloadStatsSkeleton />
                <WorkloadChartsSkeleton />
                <WorkloadTeamTableSkeleton />
            </div>
        </div>
    )
}
