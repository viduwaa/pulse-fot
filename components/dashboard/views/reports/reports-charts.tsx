'use client'

import { useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tooltip as UITooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Info } from 'lucide-react'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    type ChartData,
    type ChartOptions,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip as RechartsTooltip,
} from 'recharts'
import type { TrendData, CategoryDistribution, DepartmentPerformance } from './types'
import { CHART_COLORS, getCategoryColor } from './types'

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
)

// Common chart options
const commonOptions: Partial<ChartOptions<'line'>> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'bottom' as const,
            labels: {
                usePointStyle: true,
                padding: 20,
                color: '#9ca3af',
            },
        },
        tooltip: {
            backgroundColor: '#1f2937',
            titleColor: '#f3f4f6',
            bodyColor: '#d1d5db',
            borderColor: '#374151',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
        },
    },
    scales: {
        x: {
            grid: { color: '#374151' },
            ticks: { color: '#9ca3af' },
        },
        y: {
            grid: { color: '#374151' },
            ticks: { color: '#9ca3af' },
        },
    },
}

interface TrendChartProps {
    data: TrendData[]
    title?: string
    description?: string
}

export function TrendChart({ data, title = 'Monthly Task Completion Trend', description = 'Tasks completed, on-time, and delayed over time' }: TrendChartProps) {
    const chartRef = useRef<ChartJS<'line'>>(null)

    const chartData: ChartData<'line'> = {
        labels: data.map(d => d.month),
        datasets: [
            {
                label: 'Completed',
                data: data.map(d => d.completed),
                borderColor: CHART_COLORS.blue,
                backgroundColor: `${CHART_COLORS.blue}20`,
                fill: true,
                tension: 0.4,
            },
            {
                label: 'On Time',
                data: data.map(d => d.onTime),
                borderColor: CHART_COLORS.emerald,
                backgroundColor: `${CHART_COLORS.emerald}20`,
                fill: false,
                tension: 0.4,
            },
            {
                label: 'Delayed',
                data: data.map(d => d.delayed),
                borderColor: CHART_COLORS.red,
                backgroundColor: `${CHART_COLORS.red}20`,
                fill: false,
                tension: 0.4,
            },
        ],
    }

    const options: ChartOptions<'line'> = {
        ...commonOptions,
        plugins: {
            ...commonOptions.plugins,
            title: {
                display: false,
            },
        },
    } as ChartOptions<'line'>

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                    <UITooltip>
                        <TooltipTrigger asChild>
                            <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted">
                                <Info className="h-4 w-4" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-[280px] p-3">
                            <p className="font-medium text-sm mb-2">Monthly Trend Chart</p>
                            <div className="text-xs space-y-2 text-muted-foreground">
                                <p><span className="text-blue-400 font-medium">Completed:</span> Total tasks marked as completed each month</p>
                                <p><span className="text-emerald-400 font-medium">On Time:</span> Tasks completed before or on due date</p>
                                <p><span className="text-red-400 font-medium">Delayed:</span> Tasks completed after due date</p>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border">
                                Tracks 6-month trend for performance analysis.
                            </p>
                        </TooltipContent>
                    </UITooltip>
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-[300px]">
                    <Line ref={chartRef} data={chartData} options={options} />
                </div>
            </CardContent>
        </Card>
    )
}

interface CategoryChartProps {
    data: CategoryDistribution[]
    departments?: { id: string; name: string }[]
    selectedDepartment?: string | null
    onDepartmentChange?: (departmentId: string) => void
    isLoading?: boolean
    title?: string
    description?: string
}

export function CategoryChart({
    data,
    departments = [],
    selectedDepartment,
    onDepartmentChange,
    isLoading = false,
    title = 'Task Distribution by Category',
    description = 'Breakdown of tasks across categories'
}: CategoryChartProps) {
    // Filter out items with undefined/null names and ensure valid data
    const validData = data.filter(d => d.name && d.name !== 'undefined' && d.count > 0)

    // Transform data for Recharts
    const chartData = validData.map((item) => ({
        name: item.name,
        value: item.count,
        color: item.color || getCategoryColor(item.name, 0),
        percentage: item.percentage,
    }))

    return (
        <Card className="border-0 bg-card shadow-sm">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-lg font-display">{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                    {departments.length > 0 && onDepartmentChange && (
                        <Select
                            value={selectedDepartment || 'all'}
                            onValueChange={onDepartmentChange}
                        >
                            <SelectTrigger className="w-[140px] h-8 text-xs">
                                <SelectValue placeholder="All Depts" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Depts</SelectItem>
                                {departments.map((dept) => (
                                    <SelectItem key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="h-[280px] flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                ) : validData.length === 0 ? (
                    <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
                        No category data available
                    </div>
                ) : (
                    <>
                        <div className="h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={3}
                                        dataKey="value"
                                        label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                                        labelLine={false}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--card))',
                                            border: '1px solid hsl(var(--border))',
                                            borderRadius: '8px',
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        {/* Legend */}
                        <div className="flex flex-wrap justify-center gap-4 mt-4">
                            {chartData.map((item) => (
                                <div key={item.name} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-xs text-muted-foreground">{item.name}</span>
                                    <span className="text-xs font-semibold">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    )
}

interface DepartmentChartProps {
    data: DepartmentPerformance[]
    title?: string
    description?: string
}

export function DepartmentChart({ data, title = 'Department Performance Analysis', description = 'Efficiency scores and completion rates by department' }: DepartmentChartProps) {
    const chartRef = useRef<ChartJS<'bar'>>(null)

    // Sort by efficiency score descending
    const sortedData = [...data].sort((a, b) => b.efficiencyScore - a.efficiencyScore)

    const chartData: ChartData<'bar'> = {
        labels: sortedData.map(d => d.name),
        datasets: [
            {
                label: 'Efficiency Score',
                data: sortedData.map(d => d.efficiencyScore),
                backgroundColor: CHART_COLORS.blue,
                borderRadius: 4,
                barThickness: 24,
            },
            {
                label: 'Completion Rate (%)',
                data: sortedData.map(d => d.completionRate),
                backgroundColor: CHART_COLORS.emerald,
                borderRadius: 4,
                barThickness: 24,
            },
        ],
    }

    const options: ChartOptions<'bar'> = {
        indexAxis: 'y' as const,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    color: '#9ca3af',
                },
            },
            tooltip: {
                backgroundColor: '#1f2937',
                titleColor: '#f3f4f6',
                bodyColor: '#d1d5db',
                borderColor: '#374151',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 12,
                callbacks: {
                    afterLabel: (context) => {
                        const dept = sortedData[context.dataIndex]
                        return [
                            `Total Tasks: ${dept.totalTasks}`,
                            `Completed: ${dept.completedTasks}`,
                            `On-Time Rate: ${dept.onTimeRate.toFixed(1)}%`,
                        ]
                    },
                },
            },
        },
        scales: {
            x: {
                grid: { color: '#374151' },
                ticks: { color: '#9ca3af' },
                max: 100,
            },
            y: {
                grid: { color: '#374151' },
                ticks: { color: '#9ca3af' },
            },
        },
    }

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                    <UITooltip>
                        <TooltipTrigger asChild>
                            <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted">
                                <Info className="h-4 w-4" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-[280px] p-3">
                            <p className="font-medium text-sm mb-2">Efficiency Score Formula</p>
                            <div className="text-xs space-y-1 text-muted-foreground">
                                <p><span className="text-blue-400">40%</span> Completion Rate</p>
                                <p><span className="text-emerald-400">40%</span> On-Time Delivery Rate</p>
                                <p><span className="text-amber-400">20%</span> Speed Score (faster = higher)</p>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-border">
                                Higher scores indicate better overall department performance.
                            </p>
                        </TooltipContent>
                    </UITooltip>
                </div>
            </CardHeader>
            <CardContent>
                <div className="h-[300px]">
                    <Bar ref={chartRef} data={chartData} options={options} />
                </div>
            </CardContent>
        </Card>
    )
}

// Export chart canvas reference for PDF export
export function getChartCanvas(chartRef: React.RefObject<ChartJS>): HTMLCanvasElement | null {
    return chartRef.current?.canvas || null
}
