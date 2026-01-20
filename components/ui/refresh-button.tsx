"use client"

import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface RefreshButtonProps {
    /** Function to call when refreshing - typically from TanStack Query's refetch */
    onRefresh: () => void | Promise<void>
    /** Whether the data is currently being fetched */
    isRefreshing?: boolean
    /** Size variant */
    size?: "sm" | "md" | "lg"
    /** Optional tooltip text */
    tooltip?: string
    /** Optional className for additional styling */
    className?: string
}

/**
 * A reusable refresh button component that integrates with TanStack Query.
 * 
 * @example
 * ```tsx
 * const { refetch, isFetching } = useTasks()
 * <RefreshButton onRefresh={refetch} isRefreshing={isFetching} />
 * ```
 */
export function RefreshButton({
    onRefresh,
    isRefreshing = false,
    size = "sm",
    tooltip = "Refresh data",
    className,
}: RefreshButtonProps) {
    const sizeClasses = {
        sm: "h-7 w-7",
        md: "h-8 w-8",
        lg: "h-9 w-9",
    }

    const iconSizes = {
        sm: "h-3.5 w-3.5",
        md: "h-4 w-4",
        lg: "h-5 w-5",
    }

    const handleClick = async () => {
        if (!isRefreshing) {
            await onRefresh()
        }
    }

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleClick}
                        disabled={isRefreshing}
                        className={cn(
                            sizeClasses[size],
                            "text-muted-foreground hover:text-foreground transition-colors",
                            className
                        )}
                    >
                        <RefreshCw
                            className={cn(
                                iconSizes[size],
                                isRefreshing && "animate-spin"
                            )}
                        />
                        <span className="sr-only">{tooltip}</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                    <p>{isRefreshing ? "Refreshing..." : tooltip}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
