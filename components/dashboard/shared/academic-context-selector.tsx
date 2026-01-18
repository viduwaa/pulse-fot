"use client"

import * as React from "react"
import { Check, ChevronsUpDown, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { useAcademicYears, useSubjects } from "@/lib/hooks/api"

interface AcademicContextSelectorProps {
    academicYearId: string
    semesterId: string
    subjectId?: string
    onAcademicYearChange: (value: string) => void
    onSemesterChange: (value: string) => void
    onSubjectChange?: (value: string) => void
    showSubject?: boolean
    required?: boolean
    disabled?: boolean
}

export function AcademicContextSelector({
    academicYearId,
    semesterId,
    subjectId = "",
    onAcademicYearChange,
    onSemesterChange,
    onSubjectChange,
    showSubject = true,
    required = true,
    disabled = false,
}: AcademicContextSelectorProps) {
    const { data: academicYears = [] } = useAcademicYears()
    const { data: subjects = [] } = useSubjects()
    const [open, setOpen] = React.useState(false)

    const selectedSubject = React.useMemo(() =>
        subjects.find((sub) => sub.id === subjectId),
        [subjects, subjectId])

    return (
        <div className="p-4 rounded-lg border bg-accent/5 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
                <div className="p-1 px-2 bg-primary/10 text-primary rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-primary animate-pulse" />
                    Academic Context {required ? "Required" : ""}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label className="text-sm font-semibold">Academic Year {required && "*"}</Label>
                    <Select value={academicYearId} onValueChange={onAcademicYearChange} disabled={disabled}>
                        <SelectTrigger className="w-full bg-background border-muted-foreground/20 hover:border-primary/50 transition-colors">
                            <SelectValue placeholder="Select year" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                            {academicYears.map((year) => (
                                <SelectItem key={year.id} value={year.id} className="cursor-pointer hover:bg-accent focus:bg-accent">
                                    {year.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label className="text-sm font-semibold">Semester {required && "*"}</Label>
                    <Select value={semesterId} onValueChange={onSemesterChange} disabled={disabled}>
                        <SelectTrigger className="w-full bg-background border-muted-foreground/20 hover:border-primary/50 transition-colors">
                            <SelectValue placeholder="Select semester" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1" className="cursor-pointer hover:bg-accent focus:bg-accent">Semester 01</SelectItem>
                            <SelectItem value="2" className="cursor-pointer hover:bg-accent focus:bg-accent">Semester 02</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {showSubject && onSubjectChange && (
                    <div className="col-span-2 space-y-2">
                        <Label className="text-sm font-semibold flex items-center justify-between">
                            Subject (Optional)
                            {subjectId && subjectId !== "none" && (
                                <button
                                    onClick={() => onSubjectChange("none")}
                                    className="text-[10px] font-normal text-muted-foreground hover:text-destructive transition-colors underline"
                                >
                                    Clear selection
                                </button>
                            )}
                        </Label>

                        <Popover open={open} onOpenChange={setOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={open}
                                    className={cn(
                                        "w-full justify-between bg-background border-muted-foreground/20 hover:border-primary/50 transition-all text-left font-normal",
                                        !subjectId || subjectId === "none" ? "text-muted-foreground" : "text-foreground"
                                    )}
                                    disabled={disabled}
                                >
                                    <div className="flex items-center gap-2 truncate">
                                        {selectedSubject ? (
                                            <>
                                                <Badge variant="outline" className="text-[10px] h-4 px-1 py-0 pointer-events-none border-primary/20 bg-primary/5">
                                                    {selectedSubject.code}
                                                </Badge>
                                                <span className="truncate">{selectedSubject.name}</span>
                                            </>
                                        ) : (
                                            "Search for a subject..."
                                        )}
                                    </div>
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[calc(100vw-2rem)] sm:w-[500px] p-0 shadow-2xl border-primary/10" align="start">
                                <Command className="rounded-lg shadow-lg">
                                    <CommandInput placeholder="Search subject code or name..." className="h-10 text-sm" />
                                    <CommandList className="max-h-[300px] overflow-y-auto">
                                        <CommandEmpty className="py-6 flex flex-col items-center gap-2 opacity-60">
                                            <Search className="h-8 w-8 text-muted-foreground" />
                                            <p className="text-sm">No subjects found matching your search.</p>
                                        </CommandEmpty>
                                        <CommandGroup>
                                            <CommandItem
                                                value="none"
                                                onSelect={() => {
                                                    onSubjectChange("none")
                                                    setOpen(false)
                                                }}
                                                className="cursor-pointer py-2.5"
                                            >
                                                <div className="flex items-center gap-2 text-muted-foreground italic">
                                                    No specific subject
                                                </div>
                                            </CommandItem>
                                            {subjects.map((sub) => (
                                                <CommandItem
                                                    key={sub.id}
                                                    value={`${sub.code} ${sub.name}`}
                                                    onSelect={() => {
                                                        onSubjectChange(sub.id)
                                                        setOpen(false)
                                                    }}
                                                    className="cursor-pointer py-2.5 group"
                                                >
                                                    <div className="flex items-center gap-3 w-full">
                                                        <div className={cn(
                                                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary transition-colors",
                                                            subjectId === sub.id ? "bg-primary text-primary-foreground" : "opacity-50"
                                                        )}>
                                                            {subjectId === sub.id && <Check className="h-3 w-3" />}
                                                        </div>
                                                        <div className="flex flex-col min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-xs text-primary bg-primary/10 px-1.5 rounded">
                                                                    {sub.code}
                                                                </span>
                                                                <span className="font-medium truncate group-hover:text-primary transition-colors">
                                                                    {sub.name}
                                                                </span>
                                                            </div>
                                                            {sub.department?.name && (
                                                                <span className="text-[10px] text-muted-foreground mt-0.5">
                                                                    {sub.department.name}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                )}
            </div>
        </div>
    )
}
