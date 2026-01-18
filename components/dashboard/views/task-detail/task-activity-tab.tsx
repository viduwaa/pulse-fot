"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatTimeAgo } from "./types"

interface ActivityItem {
    id: string
    user?: { full_name: string } | null
    description: string
    created_at: string
}

interface TaskActivityTabProps {
    activities: ActivityItem[]
}

export function TaskActivityTab({ activities }: TaskActivityTabProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">Activity Log</CardTitle>
                <CardDescription>History of changes and updates</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="divide-y divide-border">
                    {activities.map((item) => (
                        <div key={item.id} className="p-4 flex gap-3 hover:bg-muted/30 transition-colors">
                            <Avatar className="w-8 h-8 shrink-0">
                                <AvatarFallback className="text-[10px]">
                                    {item.user?.full_name
                                        .split(" ")
                                        .map((n: string) => n[0])
                                        .join("") || "?"}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm">
                                    <span className="font-semibold">{item.user?.full_name || "Unknown"}</span>{" "}
                                    <span className="text-muted-foreground">{item.description}</span>
                                </p>
                                <p className="text-[11px] text-muted-foreground mt-1">{formatTimeAgo(item.created_at)}</p>
                            </div>
                        </div>
                    ))}
                    {activities.length === 0 && (
                        <div className="p-8 text-center text-muted-foreground text-sm">
                            No activity recorded yet.
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
