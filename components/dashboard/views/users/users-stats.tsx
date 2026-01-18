"use client"

import { Card, CardContent } from "@/components/ui/card"

interface RoleStat {
    role: string
    count: number
    color: string
}

interface UsersStatsProps {
    roleStats: RoleStat[]
}

export function UsersStats({ roleStats }: UsersStatsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {roleStats.map((stat, index) => (
                <Card
                    key={stat.role}
                    className={`border-border/50 transition-all hover:shadow-md ${index === roleStats.length - 1 ? "border-t-4 border-t-primary" : ""}`}
                >
                    <CardContent className="pt-6">
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">{stat.role}</p>
                            <p className="text-4xl font-bold">{stat.count}</p>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
