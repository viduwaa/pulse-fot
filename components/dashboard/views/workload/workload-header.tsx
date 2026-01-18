"use client"

import { Button } from "@/components/ui/button"
import { BarChart3 } from "lucide-react"

interface WorkloadHeaderProps {
    onExport?: () => void
}

export function WorkloadHeader({ onExport }: WorkloadHeaderProps) {
    return (
        <div className="flex-shrink-0 p-6 border-b border-border bg-background">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-2xl font-bold">Workload Dashboard</h1>
                    <p className="text-muted-foreground text-sm">
                        Monitor team capacity and task distribution
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={onExport}>
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Export Report
                    </Button>
                </div>
            </div>
        </div>
    )
}
