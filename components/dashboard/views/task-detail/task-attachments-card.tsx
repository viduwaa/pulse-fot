"use client"

import { useState } from "react"
import {
    Link2,
    Plus,
    ExternalLink,
    Trash2,
    FileText,
    Loader2,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"

interface Attachment {
    id: string
    name: string
    url: string
    addedAt?: string
}

interface TaskAttachmentsCardProps {
    attachments: Attachment[]
    canEditTask?: boolean
    onAddLink?: (name: string, url: string) => void
    onDeleteLink?: (id: string) => void
    isAdding?: boolean
}

// Detect link type for icon
function getLinkIcon(url: string) {
    if (url.includes("drive.google.com")) return "🗂️"
    if (url.includes("docs.google.com")) return "📄"
    if (url.includes("onedrive") || url.includes("sharepoint")) return "☁️"
    if (url.includes("dropbox")) return "📦"
    if (url.includes("github")) return "🐙"
    if (url.includes("figma")) return "🎨"
    if (url.includes("notion")) return "📝"
    return "🔗"
}

export function TaskAttachmentsCard({
    attachments,
    canEditTask = false,
    onAddLink,
    onDeleteLink,
    isAdding = false,
}: TaskAttachmentsCardProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [linkName, setLinkName] = useState("")
    const [linkUrl, setLinkUrl] = useState("")

    const handleAddLink = () => {
        if (linkName.trim() && linkUrl.trim() && onAddLink) {
            onAddLink(linkName.trim(), linkUrl.trim())
            setLinkName("")
            setLinkUrl("")
            setIsDialogOpen(false)
        }
    }

    return (
        <>
            <Card className="border-border/50">
                <CardHeader className="py-3 px-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-sm font-semibold">Attachments</CardTitle>
                            <Badge variant="secondary" className="text-xs">{attachments.length}</Badge>
                        </div>
                        {canEditTask && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={() => setIsDialogOpen(true)}
                            >
                                <Plus className="w-3 h-3 mr-1.5" />
                                Add Link
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="px-4 pb-4 pt-0">
                    {attachments.length > 0 ? (
                        <div className="space-y-2">
                            {attachments.map((link) => (
                                <a
                                    key={link.id}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 p-2.5 rounded-lg border bg-card hover:border-primary/50 hover:bg-primary/5 transition-colors group"
                                >
                                    <span className="text-lg shrink-0">{getLinkIcon(link.url)}</span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                                            {link.name}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground truncate">
                                            {link.url}
                                        </p>
                                    </div>
                                    <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                    {canEditTask && onDeleteLink && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive shrink-0"
                                            onClick={(e) => {
                                                e.preventDefault()
                                                e.stopPropagation()
                                                onDeleteLink(link.id)
                                            }}
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    )}
                                </a>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-6 text-muted-foreground">
                            <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                            <p className="text-xs">No attachments</p>
                            {canEditTask && (
                                <p className="text-[10px] mt-1">Add links to Drive, OneDrive, or other resources</p>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Link Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Link2 className="w-5 h-5" />
                            Add External Link
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="linkName" className="text-sm">Link Name</Label>
                            <Input
                                id="linkName"
                                placeholder="e.g., Project Requirements Doc"
                                value={linkName}
                                onChange={(e) => setLinkName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="linkUrl" className="text-sm">URL</Label>
                            <Input
                                id="linkUrl"
                                type="url"
                                placeholder="https://drive.google.com/..."
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleAddLink}
                            disabled={!linkName.trim() || !linkUrl.trim() || isAdding}
                        >
                            {isAdding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                            Add Link
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
