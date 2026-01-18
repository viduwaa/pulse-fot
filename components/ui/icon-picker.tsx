"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
    // Academic & Education
    GraduationCap,
    BookOpen,
    Library,
    School,
    ScrollText,
    PenLine,
    BookMarked,
    FileText,
    // Work & Tasks
    ClipboardList,
    ClipboardCheck,
    ListTodo,
    CheckCircle2,
    CalendarCheck,
    Target,
    Trophy,
    Award,
    // People & Teams
    Users,
    UserCircle,
    UsersRound,
    Contact,
    Handshake,
    MessageCircle,
    Mail,
    Phone,
    // Science & Research
    FlaskConical,
    Microscope,
    Atom,
    Dna,
    Beaker,
    TestTubes,
    // Business & Admin
    Briefcase,
    Building2,
    Landmark,
    CreditCard,
    Wallet,
    Receipt,
    Calculator,
    PiggyBank,
    // Technology
    Monitor,
    Laptop,
    Smartphone,
    Tablet,
    Server,
    Database,
    Cloud,
    Code,
    // Files & Documents
    FolderOpen,
    FileStack,
    Files,
    FileSpreadsheet,
    FileCode,
    FilePlus,
    // Communication
    Send,
    Inbox,
    Archive,
    Flag,
    Bell,
    Megaphone,
    // Time & Schedule
    Clock,
    Timer,
    Hourglass,
    Calendar,
    CalendarDays,
    AlarmClock,
    // Tools & Settings
    Settings,
    Wrench,
    Hammer,
    Paintbrush,
    Palette,
    Scissors,
    // Misc
    Star,
    Heart,
    Lightbulb,
    Zap,
    Sparkles,
    Gift,
    Coffee,
    Music,
    Camera,
    Video,
    Globe,
    Map,
    Compass,
    Navigation,
    Search,
    type LucideIcon,
} from "lucide-react"

// Icon registry with categories
export const iconRegistry: { name: string; icon: LucideIcon; category: string }[] = [
    // Academic & Education
    { name: "graduation-cap", icon: GraduationCap, category: "Academic" },
    { name: "book-open", icon: BookOpen, category: "Academic" },
    { name: "library", icon: Library, category: "Academic" },
    { name: "school", icon: School, category: "Academic" },
    { name: "scroll-text", icon: ScrollText, category: "Academic" },
    { name: "pen-line", icon: PenLine, category: "Academic" },
    { name: "book-marked", icon: BookMarked, category: "Academic" },
    { name: "file-text", icon: FileText, category: "Academic" },
    // Work & Tasks
    { name: "clipboard-list", icon: ClipboardList, category: "Work" },
    { name: "clipboard-check", icon: ClipboardCheck, category: "Work" },
    { name: "list-todo", icon: ListTodo, category: "Work" },
    { name: "check-circle", icon: CheckCircle2, category: "Work" },
    { name: "calendar-check", icon: CalendarCheck, category: "Work" },
    { name: "target", icon: Target, category: "Work" },
    { name: "trophy", icon: Trophy, category: "Work" },
    { name: "award", icon: Award, category: "Work" },
    // People & Teams
    { name: "users", icon: Users, category: "People" },
    { name: "user-circle", icon: UserCircle, category: "People" },
    { name: "users-round", icon: UsersRound, category: "People" },
    { name: "contact", icon: Contact, category: "People" },
    { name: "handshake", icon: Handshake, category: "People" },
    { name: "message-circle", icon: MessageCircle, category: "People" },
    { name: "mail", icon: Mail, category: "People" },
    { name: "phone", icon: Phone, category: "People" },
    // Science & Research
    { name: "flask-conical", icon: FlaskConical, category: "Science" },
    { name: "microscope", icon: Microscope, category: "Science" },
    { name: "atom", icon: Atom, category: "Science" },
    { name: "dna", icon: Dna, category: "Science" },
    { name: "beaker", icon: Beaker, category: "Science" },
    { name: "test-tubes", icon: TestTubes, category: "Science" },
    // Business & Admin
    { name: "briefcase", icon: Briefcase, category: "Business" },
    { name: "building", icon: Building2, category: "Business" },
    { name: "landmark", icon: Landmark, category: "Business" },
    { name: "credit-card", icon: CreditCard, category: "Business" },
    { name: "wallet", icon: Wallet, category: "Business" },
    { name: "receipt", icon: Receipt, category: "Business" },
    { name: "calculator", icon: Calculator, category: "Business" },
    { name: "piggy-bank", icon: PiggyBank, category: "Business" },
    // Technology
    { name: "monitor", icon: Monitor, category: "Technology" },
    { name: "laptop", icon: Laptop, category: "Technology" },
    { name: "smartphone", icon: Smartphone, category: "Technology" },
    { name: "tablet", icon: Tablet, category: "Technology" },
    { name: "server", icon: Server, category: "Technology" },
    { name: "database", icon: Database, category: "Technology" },
    { name: "cloud", icon: Cloud, category: "Technology" },
    { name: "code", icon: Code, category: "Technology" },
    // Files & Documents
    { name: "folder-open", icon: FolderOpen, category: "Files" },
    { name: "file-stack", icon: FileStack, category: "Files" },
    { name: "files", icon: Files, category: "Files" },
    { name: "file-spreadsheet", icon: FileSpreadsheet, category: "Files" },
    { name: "file-code", icon: FileCode, category: "Files" },
    { name: "file-plus", icon: FilePlus, category: "Files" },
    // Communication
    { name: "send", icon: Send, category: "Communication" },
    { name: "inbox", icon: Inbox, category: "Communication" },
    { name: "archive", icon: Archive, category: "Communication" },
    { name: "flag", icon: Flag, category: "Communication" },
    { name: "bell", icon: Bell, category: "Communication" },
    { name: "megaphone", icon: Megaphone, category: "Communication" },
    // Time & Schedule
    { name: "clock", icon: Clock, category: "Time" },
    { name: "timer", icon: Timer, category: "Time" },
    { name: "hourglass", icon: Hourglass, category: "Time" },
    { name: "calendar", icon: Calendar, category: "Time" },
    { name: "calendar-days", icon: CalendarDays, category: "Time" },
    { name: "alarm-clock", icon: AlarmClock, category: "Time" },
    // Tools & Settings
    { name: "settings", icon: Settings, category: "Tools" },
    { name: "wrench", icon: Wrench, category: "Tools" },
    { name: "hammer", icon: Hammer, category: "Tools" },
    { name: "paintbrush", icon: Paintbrush, category: "Tools" },
    { name: "palette", icon: Palette, category: "Tools" },
    { name: "scissors", icon: Scissors, category: "Tools" },
    // Misc
    { name: "star", icon: Star, category: "Misc" },
    { name: "heart", icon: Heart, category: "Misc" },
    { name: "lightbulb", icon: Lightbulb, category: "Misc" },
    { name: "zap", icon: Zap, category: "Misc" },
    { name: "sparkles", icon: Sparkles, category: "Misc" },
    { name: "gift", icon: Gift, category: "Misc" },
    { name: "coffee", icon: Coffee, category: "Misc" },
    { name: "music", icon: Music, category: "Misc" },
    { name: "camera", icon: Camera, category: "Misc" },
    { name: "video", icon: Video, category: "Misc" },
    { name: "globe", icon: Globe, category: "Misc" },
    { name: "map", icon: Map, category: "Misc" },
    { name: "compass", icon: Compass, category: "Misc" },
    { name: "navigation", icon: Navigation, category: "Misc" },
]

// Helper to get icon component by name
export function getIconByName(name: string): LucideIcon {
    const found = iconRegistry.find((i) => i.name === name)
    return found?.icon || ClipboardList
}

// Legacy icon mapping for old icon values
const legacyIconMap: Record<string, string> = {
    clipboard: "clipboard-list",
    book: "book-open",
    graduation: "graduation-cap",
    users: "users",
    flask: "flask-conical",
    briefcase: "briefcase",
    handshake: "handshake",
}

export function normalizeLegacyIcon(iconName: string): string {
    return legacyIconMap[iconName] || iconName
}

interface IconPickerProps {
    value: string
    onChange: (value: string) => void
    disabled?: boolean
}

export function IconPicker({ value, onChange, disabled }: IconPickerProps) {
    const [open, setOpen] = React.useState(false)
    const [search, setSearch] = React.useState("")

    // Normalize legacy icon names
    const normalizedValue = normalizeLegacyIcon(value)
    const SelectedIcon = getIconByName(normalizedValue)

    const filteredIcons = React.useMemo(() => {
        if (!search.trim()) return iconRegistry
        const query = search.toLowerCase()
        return iconRegistry.filter(
            (i) =>
                i.name.toLowerCase().includes(query) ||
                i.category.toLowerCase().includes(query)
        )
    }, [search])

    // Group by category
    const groupedIcons = React.useMemo(() => {
        const groups: Record<string, typeof iconRegistry> = {}
        for (const icon of filteredIcons) {
            if (!groups[icon.category]) {
                groups[icon.category] = []
            }
            groups[icon.category].push(icon)
        }
        return groups
    }, [filteredIcons])

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                    disabled={disabled}
                >
                    <div className="flex items-center gap-2">
                        <SelectedIcon className="h-4 w-4" />
                        <span className="text-sm capitalize">
                            {normalizedValue.replace(/-/g, " ")}
                        </span>
                    </div>
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="start">
                <div className="p-3 border-b">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search icons..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                </div>
                <ScrollArea className="h-[300px]">
                    <div className="p-2">
                        {Object.entries(groupedIcons).map(([category, icons]) => (
                            <div key={category} className="mb-3">
                                <Label className="text-xs text-muted-foreground px-2 mb-2 block">
                                    {category}
                                </Label>
                                <div className="grid grid-cols-6 gap-1">
                                    {icons.map((item) => {
                                        const Icon = item.icon
                                        const isSelected = normalizedValue === item.name
                                        return (
                                            <button
                                                key={item.name}
                                                type="button"
                                                onClick={() => {
                                                    onChange(item.name)
                                                    setOpen(false)
                                                }}
                                                className={cn(
                                                    "flex items-center justify-center h-9 w-9 rounded-md transition-colors",
                                                    "hover:bg-accent hover:text-accent-foreground",
                                                    isSelected && "bg-primary text-primary-foreground"
                                                )}
                                                title={item.name.replace(/-/g, " ")}
                                            >
                                                <Icon className="h-4 w-4" />
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                        {filteredIcons.length === 0 && (
                            <div className="text-center py-6 text-muted-foreground text-sm">
                                No icons found
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </PopoverContent>
        </Popover>
    )
}
