'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Download,
    FileSpreadsheet,
    FileText,
    Loader2,
    FileDown,
    Table,
    BarChart3,
    ClipboardList,
} from 'lucide-react'
import { useExportReport, type ExportResponse } from '@/lib/hooks/api/use-reports'
import { downloadExcel, downloadPDF } from '@/lib/utils/export-reports'
import type { ReportFilters } from './types'
import { toast } from 'sonner'

interface ReportsExportProps {
    filters: ReportFilters
}

type ExportType = 'summary' | 'tasks' | 'departments'
type ExportFormat = 'csv' | 'excel' | 'pdf'

const exportTypes: { value: ExportType; label: string; icon: React.ReactNode; description: string }[] = [
    {
        value: 'summary',
        label: 'Summary Report',
        icon: <BarChart3 className="h-8 w-8" />,
        description: 'Overview with key metrics and statistics',
    },
    {
        value: 'tasks',
        label: 'Tasks Report',
        icon: <ClipboardList className="h-8 w-8" />,
        description: 'Detailed list of all tasks with statuses',
    },
    {
        value: 'departments',
        label: 'Department Report',
        icon: <Table className="h-8 w-8" />,
        description: 'Performance breakdown by department',
    },
]

export function ReportsExport({ filters }: ReportsExportProps) {
    const [isExporting, setIsExporting] = useState<string | null>(null)
    const exportMutation = useExportReport()

    const handleExport = async (reportType: ExportType, format: ExportFormat) => {
        const key = `${reportType}-${format}`
        setIsExporting(key)

        try {
            const result = await exportMutation.mutateAsync({
                format,
                reportType,
                filters: {
                    period: filters.period,
                    departmentId: filters.departmentId || undefined,
                },
                title: `${reportType}_report`,
            })

            if (format === 'csv') {
                // CSV is handled by the mutation's onSuccess (downloads blob)
                toast.success('CSV downloaded successfully')
            } else if (format === 'excel') {
                await downloadExcel(result as ExportResponse)
                toast.success('Excel file downloaded successfully')
            } else if (format === 'pdf') {
                await downloadPDF(result as ExportResponse, {
                    title: `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`,
                    subtitle: `Period: ${filters.period}${filters.departmentId ? ' | Department filtered' : ''}`,
                    includeTimestamp: true,
                    includeSummary: true,
                })
                toast.success('PDF downloaded successfully')
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Export failed')
        } finally {
            setIsExporting(null)
        }
    }

    const ExportButton = ({
        reportType,
        format,
        icon,
        label
    }: {
        reportType: ExportType
        format: ExportFormat
        icon: React.ReactNode
        label: string
    }) => {
        const key = `${reportType}-${format}`
        const loading = isExporting === key

        return (
            <DropdownMenuItem
                onClick={() => handleExport(reportType, format)}
                disabled={loading}
            >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : icon}
                {label}
            </DropdownMenuItem>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Generate & Export Reports</CardTitle>
                <CardDescription>Download reports in various formats</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                    {exportTypes.map((type) => (
                        <DropdownMenu key={type.value}>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="h-24 flex-col gap-2 bg-transparent w-full"
                                    disabled={isExporting !== null}
                                >
                                    {isExporting?.startsWith(type.value) ? (
                                        <Loader2 className="h-8 w-8 animate-spin" />
                                    ) : (
                                        type.icon
                                    )}
                                    <span className="font-medium">{type.label}</span>
                                    <span className="text-xs text-muted-foreground">{type.description}</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="center" className="w-48">
                                <div className="px-2 py-1.5 text-sm font-medium text-muted-foreground">
                                    Export Format
                                </div>
                                <DropdownMenuSeparator />
                                <ExportButton
                                    reportType={type.value}
                                    format="csv"
                                    icon={<FileDown className="mr-2 h-4 w-4" />}
                                    label="CSV"
                                />
                                <ExportButton
                                    reportType={type.value}
                                    format="excel"
                                    icon={<FileSpreadsheet className="mr-2 h-4 w-4" />}
                                    label="Excel (.xlsx)"
                                />
                                <ExportButton
                                    reportType={type.value}
                                    format="pdf"
                                    icon={<FileText className="mr-2 h-4 w-4" />}
                                    label="PDF"
                                />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

// Quick export buttons for header
interface QuickExportButtonsProps {
    filters: ReportFilters
}

export function QuickExportButtons({ filters }: QuickExportButtonsProps) {
    const [isExporting, setIsExporting] = useState<ExportFormat | null>(null)
    const exportMutation = useExportReport()

    const handleQuickExport = async (format: ExportFormat) => {
        setIsExporting(format)

        try {
            const result = await exportMutation.mutateAsync({
                format,
                reportType: 'summary',
                filters: {
                    period: filters.period,
                    departmentId: filters.departmentId || undefined,
                },
                title: 'summary_report',
            })

            if (format === 'excel') {
                await downloadExcel(result as ExportResponse)
                toast.success('Excel file downloaded')
            } else if (format === 'pdf') {
                await downloadPDF(result as ExportResponse, {
                    title: 'Summary Report',
                    includeTimestamp: true,
                })
                toast.success('PDF downloaded')
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Export failed')
        } finally {
            setIsExporting(null)
        }
    }

    return (
        <div className="flex gap-2">
            <Button
                variant="outline"
                onClick={() => handleQuickExport('excel')}
                disabled={isExporting !== null}
            >
                {isExporting === 'excel' ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                )}
                Export Excel
            </Button>
            <Button
                variant="outline"
                onClick={() => handleQuickExport('pdf')}
                disabled={isExporting !== null}
            >
                {isExporting === 'pdf' ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <FileText className="mr-2 h-4 w-4" />
                )}
                Export PDF
            </Button>
        </div>
    )
}
