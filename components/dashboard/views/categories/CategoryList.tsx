"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
    Plus,
    GraduationCap,
    Search,
    ChevronRight,
    Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { TaskCategory } from "@/lib/types"
import { getIconByName, normalizeLegacyIcon } from "@/components/ui/icon-picker"

const getColorClasses = (color: string) => {
    const colorMap: Record<string, { bg: string; text: string; glow: string; border: string }> = {
        primary: { bg: "bg-blue-500/10", text: "text-blue-500", glow: "shadow-blue-500/20", border: "border-blue-500/30" },
        success: { bg: "bg-emerald-500/10", text: "text-emerald-500", glow: "shadow-emerald-500/20", border: "border-emerald-500/30" },
        warning: { bg: "bg-amber-500/10", text: "text-amber-500", glow: "shadow-amber-500/20", border: "border-amber-500/30" },
        destructive: { bg: "bg-red-500/10", text: "text-red-500", glow: "shadow-red-500/20", border: "border-red-500/30" },
        purple: { bg: "bg-violet-500/10", text: "text-violet-500", glow: "shadow-violet-500/20", border: "border-violet-500/30" },
        cyan: { bg: "bg-cyan-500/10", text: "text-cyan-500", glow: "shadow-cyan-500/20", border: "border-cyan-500/30" },
    }
    return colorMap[color] || colorMap.primary
}

interface CategoryListProps {
    categories: TaskCategory[]
    selectedId: string | null
    onSelect: (category: TaskCategory) => void
    onAdd: () => void
    onToggleActive: (id: string) => void
    isCreating?: boolean
}

export function CategoryList({
    categories,
    selectedId,
    onSelect,
    onAdd,
    onToggleActive,
    isCreating,
}: CategoryListProps) {
    const [search, setSearch] = React.useState("")
    const [hoveredId, setHoveredId] = React.useState<string | null>(null)

    const filteredCategories = React.useMemo(() => {
        if (!search.trim()) return categories
        const query = search.toLowerCase()
        return categories.filter(
            (c) =>
                c.name.toLowerCase().includes(query) ||
                c.description.toLowerCase().includes(query)
        )
    }, [categories, search])

    const activeCount = categories.filter((c) => c.isActive).length
    const totalTasks = categories.reduce((acc, c) => acc + c.taskCount, 0)

    return (
        <div className="h-full flex flex-col">
            {/* Header with Stats */}
            <div className="px-5 pt-5 pb-4 border-b border-border/50 bg-linear-to-b from-background to-transparent">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-primary" />
                            Categories
                        </h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {activeCount} active • {totalTasks} total tasks
                        </p>
                    </div>
                    <Button
                        size="sm"
                        onClick={onAdd}
                        disabled={isCreating}
                        className="h-8 gap-1.5 text-xs font-semibold shadow-lg shadow-primary/20"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        New
                    </Button>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search categories..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 h-9 text-sm bg-muted/50 border-transparent focus:border-primary/50 focus:bg-background transition-all"
                    />
                </div>
            </div>

            {/* Category Grid */}
            <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-1 gap-2">
                    <AnimatePresence mode="popLayout">
                        {filteredCategories.map((category, index) => {
                            const IconComponent = getIconByName(normalizeLegacyIcon(category.icon))
                            const colors = getColorClasses(category.color)
                            const isSelected = selectedId === category.id
                            const isHovered = hoveredId === category.id

                            return (
                                <motion.div
                                    key={category.id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{
                                        duration: 0.2,
                                        delay: index * 0.03,
                                    }}
                                    onMouseEnter={() => setHoveredId(category.id)}
                                    onMouseLeave={() => setHoveredId(null)}
                                    onClick={() => onSelect(category)}
                                    className={cn(
                                        "group relative cursor-pointer rounded-xl p-3 transition-all duration-200",
                                        "border border-transparent",
                                        "hover:bg-accent/50 hover:border-border/50",
                                        isSelected && "bg-accent border-primary/30 shadow-lg",
                                        !category.isActive && "opacity-50"
                                    )}
                                >
                                    {/* Glow Effect */}
                                    {(isSelected || isHovered) && (
                                        <motion.div
                                            layoutId="category-glow"
                                            className={cn(
                                                "absolute inset-0 rounded-xl opacity-50",
                                                colors.bg
                                            )}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 0.5 }}
                                            transition={{ duration: 0.2 }}
                                        />
                                    )}

                                    <div className="relative flex items-center gap-3">
                                        {/* Icon */}
                                        <div
                                            className={cn(
                                                "w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200",
                                                colors.bg,
                                                isSelected && "shadow-lg",
                                                isSelected && colors.glow
                                            )}
                                        >
                                            <IconComponent className={cn("w-5 h-5", colors.text)} />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-sm truncate">
                                                    {category.name}
                                                </span>
                                                {!category.isActive && (
                                                    <Badge variant="outline" className="text-[10px] h-4 px-1">
                                                        OFF
                                                    </Badge>
                                                )}
                                                {category.requiresAcademicContext && (
                                                    <GraduationCap className="w-3 h-3 text-muted-foreground" />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-xs text-muted-foreground">
                                                    {category.taskCount} tasks
                                                </span>
                                                <span className="text-muted-foreground/50">•</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {category.templates?.length || 0} templates
                                                </span>
                                            </div>
                                        </div>

                                        {/* Arrow */}
                                        <ChevronRight
                                            className={cn(
                                                "w-4 h-4 text-muted-foreground transition-all duration-200",
                                                isSelected && "text-primary translate-x-0.5"
                                            )}
                                        />
                                    </div>
                                </motion.div>
                            )
                        })}
                    </AnimatePresence>

                    {/* Empty State */}
                    {filteredCategories.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center justify-center py-12 text-center"
                        >
                            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                                <Search className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <p className="text-sm font-medium text-muted-foreground">
                                No categories found
                            </p>
                            <p className="text-xs text-muted-foreground/70 mt-1">
                                Try a different search term
                            </p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    )
}
