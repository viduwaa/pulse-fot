"use client"

import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarIcon,
  Clock,
  MapPin,
  Users,
  MoreHorizontal,
  Filter,
  List,
  LayoutGrid,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface CalendarEvent {
  id: string
  title: string
  type: "task" | "meeting" | "deadline" | "reminder"
  date: string
  startTime?: string
  endTime?: string
  location?: string
  attendees?: string[]
  color: string
  description?: string
}

const mockEvents: CalendarEvent[] = [
  {
    id: "1",
    title: "Faculty Meeting",
    type: "meeting",
    date: "2025-06-10",
    startTime: "10:00",
    endTime: "11:30",
    location: "Conference Room A",
    attendees: ["Dr. Silva", "Dr. Perera", "Dr. Fernando"],
    color: "bg-blue-500",
    description: "Monthly faculty meeting to discuss department updates",
  },
  {
    id: "2",
    title: "Semester Report Due",
    type: "deadline",
    date: "2025-06-15",
    color: "bg-red-500",
    description: "Complete and submit the end-of-semester academic report",
  },
  {
    id: "3",
    title: "Research Paper Review",
    type: "task",
    date: "2025-06-12",
    startTime: "14:00",
    endTime: "16:00",
    color: "bg-amber-500",
    description: "Review submitted research papers for faculty journal",
  },
  {
    id: "4",
    title: "Student Evaluations Due",
    type: "deadline",
    date: "2025-06-10",
    color: "bg-red-500",
  },
  {
    id: "5",
    title: "Grant Proposal Meeting",
    type: "meeting",
    date: "2025-06-14",
    startTime: "09:00",
    endTime: "10:00",
    location: "Dean's Office",
    attendees: ["Dr. Silva", "Dr. Kumari"],
    color: "bg-blue-500",
  },
  {
    id: "6",
    title: "Lab Equipment Check",
    type: "reminder",
    date: "2025-06-11",
    color: "bg-emerald-500",
  },
  {
    id: "7",
    title: "Curriculum Review",
    type: "task",
    date: "2025-06-18",
    startTime: "13:00",
    endTime: "15:00",
    color: "bg-amber-500",
  },
  {
    id: "8",
    title: "Department Budget Review",
    type: "meeting",
    date: "2025-06-20",
    startTime: "11:00",
    endTime: "12:30",
    location: "Finance Office",
    attendees: ["Dr. Silva", "Admin"],
    color: "bg-blue-500",
  },
]

const eventTypeColors = {
  task: "bg-amber-500",
  meeting: "bg-blue-500",
  deadline: "bg-red-500",
  reminder: "bg-emerald-500",
}

interface CalendarViewProps {
  onTaskSelect: (taskId: string) => void
}

export function CalendarView({ onTaskSelect }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 5, 1)) // June 2025
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [viewMode, setViewMode] = useState<"month" | "week">("month")
  const [filterType, setFilterType] = useState<string>("all")
  const [isAddEventOpen, setIsAddEventOpen] = useState(false)

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: (Date | null)[] = []

    // Add empty slots for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }

    return days
  }

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0]
    return mockEvents.filter((event) => {
      if (filterType !== "all" && event.type !== filterType) return false
      return event.date === dateStr
    })
  }

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date(2025, 5, 1)) // For demo, set to June 2025
    setSelectedDate(new Date(2025, 5, 10))
  }

  const days = getDaysInMonth(currentDate)
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const selectedDateEvents = selectedDate ? getEventsForDate(selectedDate) : []

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-border bg-background">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Calendar</h1>
            <p className="text-muted-foreground text-sm">Track deadlines, meetings, and important dates</p>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={isAddEventOpen} onOpenChange={setIsAddEventOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Event
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Event</DialogTitle>
                  <DialogDescription>Create a new event or deadline</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input placeholder="Event title" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select defaultValue="meeting">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="meeting">Meeting</SelectItem>
                          <SelectItem value="task">Task</SelectItem>
                          <SelectItem value="deadline">Deadline</SelectItem>
                          <SelectItem value="reminder">Reminder</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Time</Label>
                      <Input type="time" />
                    </div>
                    <div className="space-y-2">
                      <Label>End Time</Label>
                      <Input type="time" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Location (optional)</Label>
                    <Input placeholder="Meeting location" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description (optional)</Label>
                    <Textarea placeholder="Event description" />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddEventOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setIsAddEventOpen(false)}>Create Event</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => navigateMonth(-1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigateMonth(1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" onClick={goToToday}>
              Today
            </Button>
            <h2 className="text-lg font-semibold ml-2">
              {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[140px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                <SelectItem value="meeting">Meetings</SelectItem>
                <SelectItem value="task">Tasks</SelectItem>
                <SelectItem value="deadline">Deadlines</SelectItem>
                <SelectItem value="reminder">Reminders</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center border rounded-md">
              <Button
                variant="ghost"
                size="icon"
                className={cn("h-9 w-9 rounded-r-none", viewMode === "month" && "bg-muted")}
                onClick={() => setViewMode("month")}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={cn("h-9 w-9 rounded-l-none", viewMode === "week" && "bg-muted")}
                onClick={() => setViewMode("week")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main Calendar */}
        <div className="flex-1 p-6">
          <div className="h-full flex flex-col border rounded-lg overflow-hidden">
            {/* Week Days Header */}
            <div className="grid grid-cols-7 border-b bg-muted/50">
              {weekDays.map((day) => (
                <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="flex-1 grid grid-cols-7 auto-rows-fr">
              {days.map((day, idx) => {
                if (!day) {
                  return <div key={`empty-${idx}`} className="border-b border-r bg-muted/20 p-2" />
                }

                const dayEvents = getEventsForDate(day)
                const isToday = day.toDateString() === new Date(2025, 5, 10).toDateString()
                const isSelected = selectedDate?.toDateString() === day.toDateString()

                return (
                  <div
                    key={day.toISOString()}
                    className={cn(
                      "border-b border-r p-2 cursor-pointer hover:bg-muted/50 transition-colors overflow-hidden",
                      isSelected && "bg-primary/5",
                    )}
                    onClick={() => setSelectedDate(day)}
                  >
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full flex items-center justify-center text-sm mb-1",
                        isToday && "bg-primary text-primary-foreground font-bold",
                        isSelected && !isToday && "bg-muted",
                      )}
                    >
                      {day.getDate()}
                    </div>
                    <div className="space-y-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <div
                          key={event.id}
                          className={cn("text-xs px-1.5 py-0.5 rounded truncate text-white", event.color)}
                          title={event.title}
                        >
                          {event.startTime && <span className="mr-1">{event.startTime}</span>}
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-muted-foreground px-1.5">+{dayEvents.length - 3} more</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Event Details Sidebar */}
        <div className="w-80 border-l border-border p-4 bg-muted/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">
              {selectedDate
                ? selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                : "Select a date"}
            </h3>
          </div>

          <ScrollArea className="h-[calc(100vh-280px)]">
            {selectedDateEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedDateEvents.map((event) => (
                  <Card key={event.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-3">
                      <div className="flex items-start gap-3">
                        <div className={cn("w-1 h-full rounded-full self-stretch", event.color)} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-medium text-sm">{event.title}</h4>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6 -mt-1">
                                  <MoreHorizontal className="w-3.5 h-3.5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>Edit</DropdownMenuItem>
                                <DropdownMenuItem>Duplicate</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          <Badge variant="secondary" className="text-xs mt-1 capitalize">
                            {event.type}
                          </Badge>

                          {event.startTime && (
                            <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                              <Clock className="w-3.5 h-3.5" />
                              {event.startTime} {event.endTime && `- ${event.endTime}`}
                            </div>
                          )}

                          {event.location && (
                            <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                              <MapPin className="w-3.5 h-3.5" />
                              {event.location}
                            </div>
                          )}

                          {event.attendees && event.attendees.length > 0 && (
                            <div className="flex items-center gap-1.5 mt-2">
                              <Users className="w-3.5 h-3.5 text-muted-foreground" />
                              <div className="flex -space-x-2">
                                {event.attendees.slice(0, 4).map((attendee, idx) => (
                                  <Avatar key={idx} className="w-5 h-5 border border-background">
                                    <AvatarFallback className="text-[8px]">
                                      {attendee
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")}
                                    </AvatarFallback>
                                  </Avatar>
                                ))}
                              </div>
                            </div>
                          )}

                          {event.description && (
                            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{event.description}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <CalendarIcon className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-sm">No events for this date</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 bg-transparent"
                  onClick={() => setIsAddEventOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Event
                </Button>
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}
