'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import {
    BookmarkPlus,
    MoreHorizontal,
    Trash2,
    Share2,
    FileSpreadsheet,
    Calendar,
    Loader2,
    AlertCircle,
} from 'lucide-react'
import { useCreateSavedReport, useDeleteSavedReport, useSavedReports } from '@/lib/hooks/api/use-reports'
import type { SavedReport, ReportFilters } from './types'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'

interface SavedReportsProps {
    currentFilters: ReportFilters
    onLoadReport: (filters: Record<string, unknown>) => void
}

export function SavedReports({ currentFilters, onLoadReport }: SavedReportsProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [reportName, setReportName] = useState('')
    const [reportDescription, setReportDescription] = useState('')
    const [isPublic, setIsPublic] = useState(false)

    const { data: savedReports, isLoading, error } = useSavedReports()
    const createMutation = useCreateSavedReport()
    const deleteMutation = useDeleteSavedReport()

    const handleSaveReport = async () => {
        if (!reportName.trim()) {
            toast.error('Please enter a report name')
            return
        }

        try {
            await createMutation.mutateAsync({
                name: reportName,
                description: reportDescription || undefined,
                report_type: 'summary',
                filters: currentFilters as unknown as Record<string, unknown>,
                is_public: isPublic,
            })
            toast.success('Report saved successfully')
            setIsDialogOpen(false)
            setReportName('')
            setReportDescription('')
            setIsPublic(false)
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to save report')
        }
    }

    const handleDeleteReport = async (id: string) => {
        try {
            await deleteMutation.mutateAsync(id)
            toast.success('Report deleted')
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to delete report')
        }
    }

    const handleLoadReport = (report: SavedReport) => {
        onLoadReport(report.filters)
        toast.info(`Loaded report: ${report.name}`)
    }

    if (error) {
        return (
            <Card className="border-destructive/20 bg-destructive/5">
                <CardContent className="p-6 flex items-center justify-center text-center space-x-2">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                    <span className="text-sm text-destructive font-medium">
                        Failed to load saved reports: {error.message}
                    </span>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div>
                    <CardTitle className="text-lg">Saved Reports</CardTitle>
                    <CardDescription>Your saved report configurations</CardDescription>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                            <BookmarkPlus className="mr-2 h-4 w-4" />
                            Save Current
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Save Report Configuration</DialogTitle>
                            <DialogDescription>
                                Save your current filters and settings for quick access later.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Report Name</Label>
                                <Input
                                    id="name"
                                    value={reportName}
                                    onChange={(e) => setReportName(e.target.value)}
                                    placeholder="e.g., Monthly Department Summary"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="description">Description (optional)</Label>
                                <Textarea
                                    id="description"
                                    value={reportDescription}
                                    onChange={(e) => setReportDescription(e.target.value)}
                                    placeholder="Describe what this report shows..."
                                    rows={3}
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="public"
                                    checked={isPublic}
                                    onCheckedChange={setIsPublic}
                                />
                                <Label htmlFor="public" className="text-sm text-muted-foreground">
                                    Make this report visible to other admins
                                </Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleSaveReport} disabled={createMutation.isPending}>
                                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Report
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : !savedReports?.length ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <FileSpreadsheet className="mx-auto h-10 w-10 mb-2 opacity-50" />
                        <p className="text-sm">No saved reports yet</p>
                        <p className="text-xs">Save your first report configuration above</p>
                    </div>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {savedReports.map((report) => (
                            <div
                                key={report.id}
                                className="group relative rounded-lg border p-4 hover:border-primary/50 hover:bg-muted/50 transition-colors cursor-pointer"
                                onClick={() => handleLoadReport(report)}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <h4 className="font-medium text-sm line-clamp-1">{report.name}</h4>
                                        {report.description && (
                                            <p className="text-xs text-muted-foreground line-clamp-2">
                                                {report.description}
                                            </p>
                                        )}
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 opacity-0 group-hover:opacity-100"
                                            >
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={(e) => {
                                                e.stopPropagation()
                                                handleDeleteReport(report.id)
                                            }}>
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div className="flex items-center gap-2 mt-3">
                                    {report.is_public && (
                                        <Badge variant="secondary" className="text-xs">
                                            <Share2 className="mr-1 h-3 w-3" />
                                            Public
                                        </Badge>
                                    )}
                                    <span className="text-xs text-muted-foreground flex items-center">
                                        <Calendar className="mr-1 h-3 w-3" />
                                        {formatDistanceToNow(new Date(report.created_at), { addSuffix: true })}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
