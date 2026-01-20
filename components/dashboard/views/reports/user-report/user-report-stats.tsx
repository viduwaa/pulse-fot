'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { UserReportStats as StatsType } from '@/lib/hooks/api/use-reports'
import {
    ListTodo,
    CheckCircle2,
    Clock,
    PlayCircle,
    AlertTriangle,
    Timer,
    TrendingUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserReportStatsProps {
    stats: StatsType
}

interface StatCardProps {
    label: string
    value: number | string
    icon: React.ReactNode
    color: string
    bgColor: string
    description?: string
}

function StatCard({ label, value, icon, color, bgColor, description }: StatCardProps) {
    return (
        <Card className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-shadow duration-300">
            <CardContent className="p-0">
                <div className={cn('p-4', bgColor)}>
                    <div className="flex items-center justify-between">
                        <div className={cn('p-2 rounded-lg bg-white/80 dark:bg-black/20', color)}>
                            {icon}
                        </div>
                        <span className={cn('text-3xl font-bold', color)}>
                            {value}
                        </span>
                    </div>
                    <p className="mt-3 font-medium text-slate-700 dark:text-slate-200">{label}</p>
                    {description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}

export function UserReportStats({ stats }: UserReportStatsProps) {
    const onTimeRateColor = stats.onTimeRate >= 80
        ? 'text-emerald-600'
        : stats.onTimeRate >= 60
            ? 'text-amber-600'
            : 'text-red-600'

    const onTimeRateBg = stats.onTimeRate >= 80
        ? 'bg-emerald-500'
        : stats.onTimeRate >= 60
            ? 'bg-amber-500'
            : 'bg-red-500'

    return (
        <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <StatCard
                    label="Total Tasks"
                    value={stats.totalTasks}
                    icon={<ListTodo className="h-5 w-5" />}
                    color="text-slate-600 dark:text-slate-300"
                    bgColor="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700"
                />
                <StatCard
                    label="Completed"
                    value={stats.completed}
                    icon={<CheckCircle2 className="h-5 w-5" />}
                    color="text-emerald-600 dark:text-emerald-400"
                    bgColor="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-800/30"
                />
                <StatCard
                    label="In Progress"
                    value={stats.inProgress}
                    icon={<PlayCircle className="h-5 w-5" />}
                    color="text-blue-600 dark:text-blue-400"
                    bgColor="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30"
                />
                <StatCard
                    label="Pending"
                    value={stats.pending}
                    icon={<Clock className="h-5 w-5" />}
                    color="text-slate-600 dark:text-slate-400"
                    bgColor="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700"
                />
                <StatCard
                    label="Overdue"
                    value={stats.overdue}
                    icon={<AlertTriangle className="h-5 w-5" />}
                    color="text-red-600 dark:text-red-400"
                    bgColor="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30"
                />
                <StatCard
                    label="Delayed"
                    value={stats.delayed}
                    icon={<Timer className="h-5 w-5" />}
                    color="text-amber-600 dark:text-amber-400"
                    bgColor="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-800/30"
                    description="Completed after due"
                />
            </div>

            {/* On-Time Rate Card */}
            <Card className="overflow-hidden border-0 shadow-lg">
                <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className={cn(
                                'p-3 rounded-xl',
                                stats.onTimeRate >= 80
                                    ? 'bg-emerald-100 dark:bg-emerald-900/30'
                                    : stats.onTimeRate >= 60
                                        ? 'bg-amber-100 dark:bg-amber-900/30'
                                        : 'bg-red-100 dark:bg-red-900/30'
                            )}>
                                <TrendingUp className={cn('h-6 w-6', onTimeRateColor)} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">On-Time Completion Rate</p>
                                <p className={cn('text-3xl font-bold', onTimeRateColor)}>
                                    {stats.onTimeRate}%
                                </p>
                            </div>
                        </div>
                        <div className="flex-1 max-w-md">
                            <div className="flex items-center justify-between text-sm mb-2">
                                <span className="text-muted-foreground">
                                    {stats.completed - stats.delayed} of {stats.completed} completed on time
                                </span>
                                <span className={cn('font-medium', onTimeRateColor)}>
                                    {stats.onTimeRate}%
                                </span>
                            </div>
                            <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                    className={cn('h-full rounded-full transition-all duration-500', onTimeRateBg)}
                                    style={{ width: `${stats.onTimeRate}%` }}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                                {stats.onTimeRate >= 80
                                    ? '🎉 Excellent performance!'
                                    : stats.onTimeRate >= 60
                                        ? '📈 Room for improvement'
                                        : '⚠️ Needs attention'}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
