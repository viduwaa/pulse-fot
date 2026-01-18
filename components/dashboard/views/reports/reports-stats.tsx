'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react'
import type { ReportStats } from './types'

interface ReportsStatsProps {
    stats: ReportStats
    previousStats?: ReportStats
}

// Metric info definitions
const metricInfo = {
    totalTasks: {
        title: 'Total Tasks',
        description: 'The total number of tasks created within the selected time period.',
    },
    completionRate: {
        title: 'Completion Rate',
        description: 'Percentage of tasks that have been completed out of all tasks.',
        formula: '(Completed Tasks ÷ Total Tasks) × 100',
    },
    onTimeRate: {
        title: 'On-Time Delivery',
        description: 'Percentage of completed tasks that were finished before or on their due date.',
        formula: '(Tasks Completed On-Time ÷ Total Completed Tasks) × 100',
    },
    avgTime: {
        title: 'Avg. Completion Time',
        description: 'Average time taken to complete a task, from creation to completion.',
        formula: 'Sum of (Completion Time - Creation Time) ÷ Number of Completed Tasks',
    },
}

function MetricInfoButton({ metric }: { metric: keyof typeof metricInfo }) {
    const info = metricInfo[metric]
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <button className="ml-1 text-muted-foreground hover:text-foreground transition-colors">
                    <Info className="h-3.5 w-3.5" />
                </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-[250px] p-3">
                <p className="font-medium text-sm mb-1">{info.title}</p>
                <p className="text-xs text-muted-foreground">{info.description}</p>
                {'formula' in info && (
                    <p className="text-xs text-primary mt-2 font-mono bg-muted/50 rounded px-2 py-1">
                        {info.formula}
                    </p>
                )}
            </TooltipContent>
        </Tooltip>
    )
}

export function ReportsStats({ stats, previousStats }: ReportsStatsProps) {
    const calculateChange = (current: number, previous?: number): { value: number; direction: 'up' | 'down' | 'stable' } => {
        if (!previous || previous === 0) {
            return { value: 0, direction: 'stable' }
        }
        const change = ((current - previous) / previous) * 100
        return {
            value: Math.abs(change),
            direction: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
        }
    }

    const formatChange = (change: { value: number; direction: 'up' | 'down' | 'stable' }) => {
        const prefix = change.direction === 'up' ? '+' : change.direction === 'down' ? '-' : ''
        return `${prefix}${change.value.toFixed(1)}% from last period`
    }

    const TrendIcon = ({ direction }: { direction: 'up' | 'down' | 'stable' }) => {
        switch (direction) {
            case 'up':
                return <TrendingUp className="h-3 w-3 text-emerald-500" />
            case 'down':
                return <TrendingDown className="h-3 w-3 text-red-500" />
            default:
                return <Minus className="h-3 w-3 text-muted-foreground" />
        }
    }

    const totalTasksChange = calculateChange(stats.totalTasks, previousStats?.totalTasks)
    const completionRateChange = calculateChange(stats.completionRate, previousStats?.completionRate)
    const onTimeRateChange = calculateChange(stats.onTimeRate, previousStats?.onTimeRate)
    const avgTimeChange = calculateChange(stats.avgCompletionTimeHours, previousStats?.avgCompletionTimeHours)

    return (
        <div className="grid gap-4 md:grid-cols-4">
            <Card>
                <CardHeader className="pb-2">
                    <div className="flex items-center">
                        <CardDescription>Total Tasks</CardDescription>
                        <MetricInfoButton metric="totalTasks" />
                    </div>
                    <CardTitle className="text-3xl">{stats.totalTasks.toLocaleString()}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <TrendIcon direction={totalTasksChange.direction} />
                        <span>{formatChange(totalTasksChange)}</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <div className="flex items-center">
                        <CardDescription>Completion Rate</CardDescription>
                        <MetricInfoButton metric="completionRate" />
                    </div>
                    <CardTitle className="text-3xl text-emerald-600">{stats.completionRate.toFixed(1)}%</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <TrendIcon direction={completionRateChange.direction} />
                        <span>{formatChange(completionRateChange)}</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <div className="flex items-center">
                        <CardDescription>On-Time Delivery</CardDescription>
                        <MetricInfoButton metric="onTimeRate" />
                    </div>
                    <CardTitle className="text-3xl text-blue-600">{stats.onTimeRate.toFixed(1)}%</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <TrendIcon direction={onTimeRateChange.direction} />
                        <span>{formatChange(onTimeRateChange)}</span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-2">
                    <div className="flex items-center">
                        <CardDescription>Avg. Completion Time</CardDescription>
                        <MetricInfoButton metric="avgTime" />
                    </div>
                    <CardTitle className="text-3xl">{stats.avgCompletionTimeHours.toFixed(0)}h</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <TrendIcon direction={avgTimeChange.direction === 'up' ? 'down' : avgTimeChange.direction === 'down' ? 'up' : 'stable'} />
                        <span>{formatChange(avgTimeChange)}</span>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
