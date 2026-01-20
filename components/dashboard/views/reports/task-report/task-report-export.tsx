'use client'

import { useState } from 'react'
import { format } from 'date-fns'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import type { TaskReportItem } from '@/lib/hooks/api/use-reports'

interface TaskReportExportProps {
    tasks: TaskReportItem[]
    selectedCount?: number
}

export function TaskReportExport({ tasks, selectedCount }: TaskReportExportProps) {
    const [isExporting, setIsExporting] = useState(false)

    const formatDuration = (hours: number | null) => {
        if (hours === null) return '-'
        if (hours < 24) return `${hours.toFixed(1)}h`
        const days = Math.floor(hours / 24)
        const remainingHours = hours % 24
        return `${days}d ${remainingHours.toFixed(0)}h`
    }

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '-'
        return format(new Date(dateStr), 'MMM d, yyyy')
    }

    const onTimeStatusLabel = (status: string) => {
        const labels: Record<string, string> = {
            on_time: 'On Time',
            delayed: 'Delayed',
            overdue: 'Overdue',
            pending: 'Pending',
        }
        return labels[status] || status
    }

    // Prepare data for export
    const prepareExportData = () => {
        return tasks.map((task) => ({
            'Task Title': task.title,
            'Status': task.status.replace('_', ' '),
            'Priority': task.priority,
            'Category': task.category || '-',
            'Department': task.department || '-',
            'Created By': task.createdBy?.name || '-',
            'Created At': formatDate(task.createdAt),
            'Due Date': formatDate(task.dueDate),
            'Completed At': formatDate(task.completedAt),
            'Assignees': task.assignees.map(a => a.name).join(', ') || '-',
            'Assignee Count': task.assignees.length,
            'Duration (Hours)': task.durationHours?.toFixed(1) || '-',
            'Days Overdue': task.daysOverdue || 0,
            'Timing Status': onTimeStatusLabel(task.onTimeStatus),
            'Delay Requests': task.delayCount,
            'Subtasks Total': task.subtaskProgress.total,
            'Subtasks Completed': task.subtaskProgress.completed,
            'Subtask Progress (%)': task.subtaskProgress.percentage,
        }))
    }

    // Export to Excel
    const exportToExcel = async () => {
        setIsExporting(true)
        try {
            const data = prepareExportData()
            const worksheet = XLSX.utils.json_to_sheet(data)
            const workbook = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Task Report')

            // Auto-size columns
            const colWidths = Object.keys(data[0] || {}).map((key) => ({
                wch: Math.max(key.length, 15),
            }))
            worksheet['!cols'] = colWidths

            const filename = `task-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
            XLSX.writeFile(workbook, filename)
            toast.success('Excel file exported successfully')
        } catch (error) {
            console.error('Export error:', error)
            toast.error('Failed to export Excel file')
        } finally {
            setIsExporting(false)
        }
    }

    // Export to PDF
    const exportToPDF = async () => {
        setIsExporting(true)
        try {
            const doc = new jsPDF({ orientation: 'landscape' })

            // Title
            doc.setFontSize(18)
            doc.text('Task Report', 14, 20)

            // Subtitle with date
            doc.setFontSize(10)
            doc.setTextColor(100)
            doc.text(`Generated on ${format(new Date(), 'MMMM d, yyyy h:mm a')}`, 14, 28)
            doc.text(`Total Tasks: ${tasks.length}`, 14, 34)

            // Reset text color
            doc.setTextColor(0)

            // Prepare table data
            const tableData = tasks.map((task) => [
                task.title.length > 40 ? task.title.substring(0, 40) + '...' : task.title,
                task.status.replace('_', ' '),
                task.priority,
                task.createdBy?.name || '-',
                task.assignees.length.toString(),
                formatDate(task.dueDate),
                formatDuration(task.durationHours),
                onTimeStatusLabel(task.onTimeStatus),
                task.daysOverdue > 0 ? `+${task.daysOverdue}d` : '-',
            ])

            // Add table
            autoTable(doc, {
                head: [['Task', 'Status', 'Priority', 'Created By', 'Assignees', 'Due Date', 'Duration', 'Timing', 'Overdue']],
                body: tableData,
                startY: 42,
                styles: {
                    fontSize: 8,
                    cellPadding: 3,
                },
                headStyles: {
                    fillColor: [59, 130, 246],
                    textColor: 255,
                    fontStyle: 'bold',
                },
                alternateRowStyles: {
                    fillColor: [245, 247, 250],
                },
                columnStyles: {
                    0: { cellWidth: 60 },
                    1: { cellWidth: 22 },
                    2: { cellWidth: 18 },
                    3: { cellWidth: 35 },
                    4: { cellWidth: 20 },
                    5: { cellWidth: 28 },
                    6: { cellWidth: 22 },
                    7: { cellWidth: 22 },
                    8: { cellWidth: 18 },
                },
            })

            // Add summary if multiple tasks
            if (tasks.length > 1) {
                const completed = tasks.filter(t => t.status === 'completed').length
                const onTime = tasks.filter(t => t.onTimeStatus === 'on_time').length
                const avgDuration = tasks.reduce((acc, t) => acc + (t.durationHours || 0), 0) / tasks.length

                const finalY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10

                doc.setFontSize(10)
                doc.setFont('helvetica', 'bold')
                doc.text('Summary', 14, finalY)

                doc.setFont('helvetica', 'normal')
                doc.setFontSize(9)
                doc.text(`• Completed: ${completed} of ${tasks.length} tasks (${((completed / tasks.length) * 100).toFixed(1)}%)`, 14, finalY + 8)
                doc.text(`• On Time: ${onTime} tasks`, 14, finalY + 14)
                doc.text(`• Average Duration: ${formatDuration(avgDuration)}`, 14, finalY + 20)
            }

            const filename = `task-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`
            doc.save(filename)
            toast.success('PDF file exported successfully')
        } catch (error) {
            console.error('Export error:', error)
            toast.error('Failed to export PDF file')
        } finally {
            setIsExporting(false)
        }
    }

    // Export detailed PDF with task cards and subtasks - Professional version
    const exportDetailedPDF = async () => {
        setIsExporting(true)
        try {
            const doc = new jsPDF()
            const pageWidth = doc.internal.pageSize.getWidth()
            const pageHeight = doc.internal.pageSize.getHeight()
            let yPos = 20

            // Helper function to add page header
            const addPageHeader = (pageNum: number, totalPages: number) => {
                // Header line
                doc.setDrawColor(59, 130, 246)
                doc.setLineWidth(0.5)
                doc.line(14, 15, pageWidth - 14, 15)

                // Page number
                doc.setFontSize(8)
                doc.setTextColor(150)
                doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - 14, 12, { align: 'right' })
                doc.setTextColor(0)
            }

            // Helper function to check and add new page
            const checkNewPage = (requiredSpace: number) => {
                if (yPos + requiredSpace > pageHeight - 25) {
                    doc.addPage()
                    yPos = 25
                    return true
                }
                return false
            }

            // Calculate total pages (rough estimate)
            const estimatedPages = Math.ceil(tasks.length / 2) + 1

            // Title page / Header
            doc.setFillColor(59, 130, 246)
            doc.rect(0, 0, pageWidth, 45, 'F')

            doc.setTextColor(255)
            doc.setFontSize(24)
            doc.setFont('helvetica', 'bold')
            doc.text('Task Report', 14, 25)

            doc.setFontSize(11)
            doc.setFont('helvetica', 'normal')
            doc.text('Detailed Analysis & Insights', 14, 35)

            // Date on right
            doc.setFontSize(9)
            doc.text(format(new Date(), 'MMMM d, yyyy'), pageWidth - 14, 25, { align: 'right' })
            doc.text(format(new Date(), 'h:mm a'), pageWidth - 14, 32, { align: 'right' })

            doc.setTextColor(0)
            yPos = 55

            // Executive Summary Box
            doc.setFillColor(248, 250, 252)
            doc.roundedRect(14, yPos, pageWidth - 28, 40, 3, 3, 'F')
            doc.setDrawColor(229, 231, 235)
            doc.setLineWidth(0.3)
            doc.roundedRect(14, yPos, pageWidth - 28, 40, 3, 3, 'S')

            doc.setFontSize(11)
            doc.setFont('helvetica', 'bold')
            doc.text('Executive Summary', 20, yPos + 10)

            const completed = tasks.filter(t => t.status === 'completed').length
            const onTime = tasks.filter(t => t.onTimeStatus === 'on_time').length
            const delayed = tasks.filter(t => t.onTimeStatus === 'delayed').length
            const avgDuration = tasks.reduce((acc, t) => acc + (t.durationHours || 0), 0) / tasks.length || 0
            const totalSubtasks = tasks.reduce((acc, t) => acc + t.subtaskProgress.total, 0)
            const completedSubtasks = tasks.reduce((acc, t) => acc + t.subtaskProgress.completed, 0)

            doc.setFont('helvetica', 'normal')
            doc.setFontSize(9)

            // Stats in columns
            const col1 = 20
            const col2 = 75
            const col3 = 130

            doc.text(`Total Tasks: ${tasks.length}`, col1, yPos + 20)
            doc.text(`Completed: ${completed} (${tasks.length > 0 ? ((completed / tasks.length) * 100).toFixed(0) : 0}%)`, col1, yPos + 28)

            doc.text(`On Time: ${onTime}`, col2, yPos + 20)
            doc.text(`Delayed: ${delayed}`, col2, yPos + 28)

            doc.text(`Avg Duration: ${formatDuration(avgDuration)}`, col3, yPos + 20)
            doc.text(`Subtasks: ${completedSubtasks}/${totalSubtasks}`, col3, yPos + 28)

            yPos += 50

            // Process each task
            for (let i = 0; i < tasks.length; i++) {
                const task = tasks[i]
                const hasSubtasks = task.subtaskProgress.subtasks && task.subtaskProgress.subtasks.length > 0
                const subtaskHeight = hasSubtasks ? (task.subtaskProgress.subtasks.length * 8 + 15) : 0
                const cardHeight = 75 + subtaskHeight

                checkNewPage(cardHeight)

                // Task number badge
                doc.setFillColor(59, 130, 246)
                doc.circle(20, yPos + 4, 4, 'F')
                doc.setTextColor(255)
                doc.setFontSize(7)
                doc.text(`${i + 1}`, 20, yPos + 5.5, { align: 'center' })
                doc.setTextColor(0)

                // Task card
                doc.setFillColor(255, 255, 255)
                doc.setDrawColor(229, 231, 235)
                doc.setLineWidth(0.3)
                doc.roundedRect(28, yPos - 4, pageWidth - 42, cardHeight, 3, 3, 'FD')

                // Status indicator line on left
                const statusColors: Record<string, [number, number, number]> = {
                    completed: [16, 185, 129],
                    in_progress: [59, 130, 246],
                    pending: [156, 163, 175],
                    overdue: [239, 68, 68],
                }
                const statusColor = statusColors[task.status] || statusColors.pending
                doc.setFillColor(...statusColor)
                doc.rect(28, yPos - 4, 3, cardHeight, 'F')

                // Task title
                doc.setFontSize(11)
                doc.setFont('helvetica', 'bold')
                doc.setTextColor(31, 41, 55)
                const title = task.title.length > 70 ? task.title.substring(0, 70) + '...' : task.title
                doc.text(title, 35, yPos + 5)

                // Status and Priority badges
                doc.setFontSize(7)
                doc.setFont('helvetica', 'normal')

                // Status badge
                const statusX = pageWidth - 55
                doc.setFillColor(...statusColor)
                doc.roundedRect(statusX, yPos - 1, 20, 6, 1, 1, 'F')
                doc.setTextColor(255)
                doc.text(task.status.replace('_', ' ').toUpperCase(), statusX + 10, yPos + 3, { align: 'center' })

                // Priority badge
                const priorityColors: Record<string, [number, number, number]> = {
                    urgent: [239, 68, 68],
                    high: [249, 115, 22],
                    medium: [234, 179, 8],
                    low: [34, 197, 94],
                }
                const priorityColor = priorityColors[task.priority] || priorityColors.medium
                const priorityX = pageWidth - 32
                doc.setFillColor(...priorityColor)
                doc.roundedRect(priorityX, yPos - 1, 16, 6, 1, 1, 'F')
                doc.text(task.priority.toUpperCase(), priorityX + 8, yPos + 3, { align: 'center' })

                doc.setTextColor(0)

                // Row 1: Category and Department
                doc.setFontSize(8)
                doc.setTextColor(107, 114, 128)
                doc.text(`${task.category || 'No Category'} • ${task.department || 'No Department'}`, 35, yPos + 14)

                // Row 2: Dates
                doc.text(`Created: ${formatDate(task.createdAt)} → Due: ${formatDate(task.dueDate)} ${task.completedAt ? `→ Completed: ${formatDate(task.completedAt)}` : ''}`, 35, yPos + 22)

                // Row 3: Created by and Assignees
                doc.setTextColor(55, 65, 81)
                doc.setFont('helvetica', 'bold')
                doc.text('Created by:', 35, yPos + 32)
                doc.setFont('helvetica', 'normal')
                doc.text(task.createdBy?.name || 'Unknown', 58, yPos + 32)

                doc.setFont('helvetica', 'bold')
                doc.text('Assignees:', 100, yPos + 32)
                doc.setFont('helvetica', 'normal')
                const assigneeNames = task.assignees.map(a => a.name).join(', ') || 'None'
                doc.text(assigneeNames.length > 40 ? assigneeNames.substring(0, 40) + '...' : assigneeNames, 123, yPos + 32)

                // Row 4: Duration and timing
                doc.setTextColor(107, 114, 128)
                doc.text(`Duration: ${formatDuration(task.durationHours)} • ${onTimeStatusLabel(task.onTimeStatus)}${task.daysOverdue > 0 ? ` (+${task.daysOverdue} days)` : ''}`, 35, yPos + 42)

                // Subtasks section
                if (hasSubtasks) {
                    doc.setDrawColor(229, 231, 235)
                    doc.line(35, yPos + 48, pageWidth - 18, yPos + 48)

                    doc.setFontSize(8)
                    doc.setFont('helvetica', 'bold')
                    doc.setTextColor(55, 65, 81)
                    doc.text(`Subtasks (${task.subtaskProgress.completed}/${task.subtaskProgress.total})`, 35, yPos + 55)

                    // Progress bar
                    const barX = 90
                    const barWidth = 50
                    doc.setFillColor(229, 231, 235)
                    doc.roundedRect(barX, yPos + 51, barWidth, 4, 1, 1, 'F')
                    doc.setFillColor(16, 185, 129)
                    doc.roundedRect(barX, yPos + 51, (task.subtaskProgress.percentage / 100) * barWidth, 4, 1, 1, 'F')
                    doc.setFontSize(7)
                    doc.text(`${task.subtaskProgress.percentage}%`, barX + barWidth + 5, yPos + 54)

                    // List subtasks
                    let subtaskY = yPos + 63
                    task.subtaskProgress.subtasks.forEach((subtask) => {
                        doc.setFontSize(7)
                        doc.setFont('helvetica', 'normal')

                        // Checkbox
                        if (subtask.isCompleted) {
                            doc.setFillColor(16, 185, 129)
                            doc.roundedRect(38, subtaskY - 2.5, 4, 4, 0.5, 0.5, 'F')
                            doc.setTextColor(16, 185, 129)
                        } else {
                            doc.setDrawColor(156, 163, 175)
                            doc.roundedRect(38, subtaskY - 2.5, 4, 4, 0.5, 0.5, 'S')
                            doc.setTextColor(107, 114, 128)
                        }

                        // Subtask title
                        const subtaskTitle = subtask.title.length > 35 ? subtask.title.substring(0, 35) + '...' : subtask.title
                        doc.text(subtaskTitle, 45, subtaskY)

                        // Assignee info
                        let infoX = 45 + doc.getTextWidth(subtaskTitle) + 2
                        if (subtask.assignee) {
                            doc.setTextColor(156, 163, 175)
                            doc.text(`[${subtask.assignee.name}]`, infoX, subtaskY)
                            infoX += doc.getTextWidth(`[${subtask.assignee.name}]`) + 2
                        }

                        // Completed by info (show who actually completed it)
                        if (subtask.isCompleted && subtask.completedBy) {
                            doc.setTextColor(16, 185, 129)
                            const completedByText = `✓ by ${subtask.completedBy.name}`
                            doc.text(completedByText, infoX, subtaskY)
                        }

                        // Completion date on right
                        if (subtask.isCompleted && subtask.completedAt) {
                            doc.setTextColor(16, 185, 129)
                            doc.text(format(new Date(subtask.completedAt), 'MMM d'), pageWidth - 25, subtaskY)
                        }

                        doc.setTextColor(0)
                        subtaskY += 8
                    })
                }

                yPos += cardHeight + 10
            }

            // Footer on last page
            doc.setFontSize(8)
            doc.setTextColor(156, 163, 175)
            doc.text('Generated by PULSE Task Management System', 14, pageHeight - 10)
            doc.text(format(new Date(), 'yyyy-MM-dd HH:mm:ss'), pageWidth - 14, pageHeight - 10, { align: 'right' })

            const filename = `task-report-detailed-${format(new Date(), 'yyyy-MM-dd')}.pdf`
            doc.save(filename)
            toast.success('Detailed PDF exported successfully')
        } catch (error) {
            console.error('Export error:', error)
            toast.error('Failed to export detailed PDF')
        } finally {
            setIsExporting(false)
        }
    }

    if (tasks.length === 0) {
        return null
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" disabled={isExporting}>
                    {isExporting ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4 mr-2" />
                    )}
                    Export {selectedCount ? `(${selectedCount})` : ''}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={exportToExcel}>
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export to Excel
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={exportToPDF}>
                    <FileText className="h-4 w-4 mr-2" />
                    PDF Summary (Table)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={exportDetailedPDF}>
                    <FileText className="h-4 w-4 mr-2" />
                    PDF Detailed (with Subtasks)
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
