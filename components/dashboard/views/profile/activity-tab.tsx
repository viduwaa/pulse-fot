"use client"

import { format } from "date-fns"
import {
    Activity,
    CheckCircle2,
    Edit2,
    FileText,
    UserPlus,
    Loader2,
    Search,
    ChevronDown,
    Clock,
    Layout
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { UserActivity } from "@/lib/hooks/api"

// Map action types to icons and colors
const ACTION_CONFIG: Record<string, { icon: typeof Activity; color: string; label: string }> = {
    task_created: { icon: FileText, color: "text-primary", label: "Created task" },
    task_updated: { icon: Edit2, color: "text-muted-foreground", label: "Updated task" },
    task_completed: { icon: CheckCircle2, color: "text-success", label: "Completed task" },
    task_deleted: { icon: FileText, color: "text-destructive", label: "Deleted task" },
    task_assigned: { icon: UserPlus, color: "text-primary", label: "Assigned task" },
    task_unassigned: { icon: UserPlus, color: "text-muted-foreground", label: "Unassigned task" },
    comment_added: { icon: Activity, color: "text-primary", label: "Added comment" },
    file_uploaded: { icon: FileText, color: "text-primary", label: "Uploaded file" },
    user_mentioned: { icon: Activity, color: "text-warning", label: "Mentioned" },
    user_created: { icon: UserPlus, color: "text-success", label: "Created user" },
    user_updated: { icon: Edit2, color: "text-muted-foreground", label: "Updated profile" },
    user_deleted: { icon: UserPlus, color: "text-destructive", label: "Deleted user" },
    login: { icon: Activity, color: "text-success", label: "Logged in" },
    logout: { icon: Activity, color: "text-muted-foreground", label: "Logged out" },
}

interface ActivityTabProps {
    activities: UserActivity[]
    isLoading: boolean
    hasMore: boolean
    onLoadMore: () => void
    onSearch: (term: string) => void
    isLoadingMore: boolean
}

export function ActivityTab({
    activities,
    isLoading,
    hasMore,
    onLoadMore,
    onSearch,
    isLoadingMore
}: ActivityTabProps) {
    return (
        <Card className="border-primary/10 shadow-sm">
            <CardHeader className="pb-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-primary" />
                            Recent Activity
                        </CardTitle>
                        <CardDescription>System-wide actions and updates you've performed</CardDescription>
                    </div>
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search activities..."
                            className="pl-9 bg-accent/20 border-primary/10 transition-all focus:bg-background"
                            onChange={(e) => onSearch(e.target.value)}
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {isLoading && activities.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center text-muted-foreground animate-in fade-in zoom-in duration-300">
                        <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary/40" />
                        <p className="text-sm font-medium">Fetching activities...</p>
                    </div>
                ) : activities.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground bg-accent/10 rounded-xl border border-dashed border-primary/20 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <h3 className="text-lg font-medium text-foreground/80">No activity found</h3>
                        <p className="text-sm max-w-xs mx-auto mt-1">Try adjusting your search or check back later for new updates.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {activities.map((activity, idx) => {
                            const config = ACTION_CONFIG[activity.action] || {
                                icon: Activity,
                                color: "text-muted-foreground",
                                label: activity.action.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
                            }
                            const IconComponent = config.icon

                            return (
                                <div
                                    key={activity.id}
                                    className="group relative flex items-start gap-4 p-4 rounded-xl border border-primary/5 bg-card hover:bg-accent/30 hover:border-primary/20 transition-all duration-200 animate-in fade-in slide-in-from-left-4"
                                    style={{ animationDelay: `${idx * 40}ms` }}
                                >
                                    <div className={`p-2.5 rounded-full bg-primary/5 ${config.color} shrink-0 ring-4 ring-transparent group-hover:ring-primary/5 transition-all`}>
                                        <IconComponent className="h-4.5 w-4.5" />
                                    </div>
                                    <div className="flex-1 min-w-0 py-0.5">
                                        <div className="flex items-center justify-between gap-4 mb-1">
                                            <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                                                {config.label}
                                            </p>
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-accent/30 px-2 py-0.5 rounded-full shrink-0">
                                                <Clock className="w-3 h-3" />
                                                {format(new Date(activity.created_at), "MMM d, yyyy • h:mm a")}
                                            </div>
                                        </div>

                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {activity.description || `${activity.entity_type} activity`}
                                        </p>

                                        {activity.task && (
                                            <div className="mt-3 flex items-center gap-2">
                                                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10 hover:bg-primary/10 transition-colors py-0.5 px-2 font-medium">
                                                    <Layout className="w-3 h-3 mr-1.5" />
                                                    {activity.task.title}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}

                        {hasMore && (
                            <div className="pt-4 flex justify-center">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={onLoadMore}
                                    disabled={isLoadingMore}
                                    className="gap-2 px-8 border-primary/10 hover:bg-primary/5 hover:border-primary/30 transition-all shadow-sm rounded-full group"
                                >
                                    {isLoadingMore ? (
                                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                    ) : (
                                        <>
                                            <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                            <span className="font-semibold">View More Activities</span>
                                        </>
                                    )}
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
