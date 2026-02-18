"use client"

import React from "react"
import { useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight, Clock, Video, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useBatchStore } from "@/store"
import { classesService } from "@/api"
import { ROUTES } from "@/routes"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export type ViewType = "month" | "week" | "day" | "agenda"

type CalendarEvent = {
    id?: string
    topic: string
    startDateTime: string
    endDateTime?: string
    status?: string
    type?: 'class' | 'task' | 'reminder'
    description?: string
    recording?: { id: string; vimeoReference: string } | null
}

export interface ScheduleCalendarProps {
    currentDate: Date
    onDateChange: (date: Date) => void
    currentView: ViewType
    onViewChange: (view: ViewType) => void
    events?: CalendarEvent[]
}

function startOfMonth(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0)
}

function endOfMonth(d: Date) {
    return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999)
}

function getCalendarDays(date: Date) {
    const start = startOfMonth(date)
    const end = endOfMonth(date)
    const startDay = start.getDay() // 0 is Sunday
    const daysInMonth = end.getDate()

    const days: (Date | null)[] = []
    // Fill previous month empty slots
    for (let i = 0; i < startDay; i++) days.push(null)
    // Fill current month days
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(date.getFullYear(), date.getMonth(), i))
    return days
}

export function ScheduleCalendar({ currentDate, onDateChange, currentView, onViewChange, events }: ScheduleCalendarProps) {
    const { selectedBatchId } = useBatchStore()
    const today = new Date()
    const navigate = useNavigate()

    const startIso = React.useMemo(() => startOfMonth(currentDate).toISOString(), [currentDate])
    const endIso = React.useMemo(() => endOfMonth(currentDate).toISOString(), [currentDate])

    // Fetch classes
    const { data: fetchedClasses = [] } = useQuery<CalendarEvent[]>({
        queryKey: ["classes", "calendar", selectedBatchId, startIso, endIso],
        queryFn: async () => {
            if (!selectedBatchId) return []
            const classes = await classesService.getClassesForMonth(startIso, endIso, selectedBatchId)
            return classes.map((c: any) => ({
                ...c,
                type: 'class'
            }))
        },
        enabled: events === undefined && !!selectedBatchId,
    })

    const allEvents = React.useMemo(() => {
        return (events ?? fetchedClasses) as CalendarEvent[]
    }, [events, fetchedClasses])

    const grouped = React.useMemo(() => {
        const map: Record<string, CalendarEvent[]> = {}
        for (const ev of allEvents) {
            const d = new Date(ev.startDateTime)
            // Group by date for Agenda/Month views
            const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
                ; (map[key] = map[key] || []).push(ev)
        }
        return map
    }, [allEvents])

    const handlePrev = () => {
        const newDate = new Date(currentDate)
        if (currentView === 'month') newDate.setMonth(newDate.getMonth() - 1)
        else if (currentView === 'week') newDate.setDate(newDate.getDate() - 7)
        else newDate.setDate(newDate.getDate() - 1)
        onDateChange(newDate)
    }

    const handleNext = () => {
        const newDate = new Date(currentDate)
        if (currentView === 'month') newDate.setMonth(newDate.getMonth() + 1)
        else if (currentView === 'week') newDate.setDate(newDate.getDate() + 7)
        else newDate.setDate(newDate.getDate() + 1)
        onDateChange(newDate)
    }

    const handleEventClick = (event: CalendarEvent) => {
        if (event.type === 'class') {
            const classId = event.id || (event as any).Id || (event as any).classId || (event as any).ClassId;
            const status = (event.status || '').toString().toUpperCase();

            if (status === 'JOIN' || status === 'UPCOMING') {
                if (classId) navigate(ROUTES.CUSTOMER.CLASS_DETAIL.replace(':classId', classId));
            } else if (status === 'COMPLETED') {
                if (event.recording?.id) navigate(`/resources/lecture/${event.recording.id}`);
                else navigate(ROUTES.CUSTOMER.RESOURCES);
            }
        }
    }

    const getStatusColor = (status?: string, type?: string) => {
        if (type === 'task') return 'bg-orange-100 text-orange-700 border-orange-200'
        const s = (status || '').toString().toUpperCase()
        switch (s) {
            case 'JOIN': return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800'
            case 'UPCOMING': return 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'
            case 'COMPLETED': return 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800'
            case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
            default: return 'bg-muted text-muted-foreground border-border'
        }
    }

    const renderMonthView = () => {
        const calendarDays = getCalendarDays(currentDate)
        const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

        return (
            <div className="flex-1 flex flex-col overflow-auto bg-muted/30">
                <div className="grid grid-cols-7 border-b border-border bg-card sticky top-0 z-10">
                    {dayHeaders.map((day) => (
                        <div key={day} className="py-4 px-2 text-center text-sm font-semibold text-muted-foreground">
                            <span className="hidden sm:inline">{day}</span>
                            <span className="sm:hidden">{day.slice(0, 3)}</span>
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 auto-rows-fr min-h-[600px] flex-1">
                    {calendarDays.map((day, idx) => {
                        if (!day) return <div key={`empty-${idx}`} className="bg-muted/50 border-r border-b border-border/60 p-2 min-h-[120px]" />

                        const isToday = day.getDate() === today.getDate() &&
                            day.getMonth() === today.getMonth() &&
                            day.getFullYear() === today.getFullYear()

                        const dateKey = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
                        const dayEvents = grouped[dateKey] || []

                        return (
                            <div key={dateKey}
                                onClick={() => onDateChange(day)}
                                className={cn(
                                    "bg-card border-r border-b border-border/60 p-2 min-h-[120px] transition-colors hover:bg-muted flex flex-col group relative cursor-pointer",
                                    isToday && "bg-primary/5"
                                )}>
                                <div className="flex justify-between items-start mb-2">
                                    <span className={cn(
                                        "h-8 w-8 flex items-center justify-center rounded-full text-sm font-medium transition-colors",
                                        isToday ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground group-hover:text-foreground group-hover:bg-muted"
                                    )}>
                                        {day.getDate()}
                                    </span>
                                    {dayEvents.length > 0 && <span className="text-[10px] text-muted-foreground font-medium px-1.5 py-0.5 rounded-full bg-muted">{dayEvents.length}</span>}
                                </div>
                                <div className="space-y-1.5 flex-1">
                                    {dayEvents.slice(0, 4).map((event, i) => (
                                        <div
                                            key={i}
                                            onClick={(e) => { e.stopPropagation(); handleEventClick(event); }}
                                            className={cn(
                                                "text-xs p-2 rounded-md border cursor-pointer hover:shadow-sm transition-all flex flex-col gap-1 group/event",
                                                getStatusColor(event.status, event.type)
                                            )}
                                        >
                                            <div className="font-semibold truncate flex items-center gap-1">
                                                {event.type === 'class' ? <Video className="h-3 w-3 opacity-70" /> : <CheckCircle2 className="h-3 w-3 opacity-70" />}
                                                <span className="truncate">{event.topic}</span>
                                            </div>
                                            <div className="text-[10px] opacity-80 flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {new Date(event.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    ))}
                                    {dayEvents.length > 4 && (
                                        <div className="text-xs text-center text-slate-500 hover:text-primary cursor-pointer font-medium py-1">
                                            View {dayEvents.length - 4} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        )
    }

    const renderHeader = () => {
        let title = ""
        if (currentView === 'month') {
            title = currentDate.toLocaleString(undefined, { month: "long", year: "numeric" })
        } else if (currentView === 'day') {
            title = currentDate.toLocaleString(undefined, { weekday: "long", month: "long", day: "numeric" })
        } else if (currentView === 'week') {
            const startOfWeek = new Date(currentDate)
            startOfWeek.setDate(currentDate.getDate() - currentDate.getDay())
            const endOfWeek = new Date(startOfWeek)
            endOfWeek.setDate(startOfWeek.getDate() + 6)
            title = `${startOfWeek.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
        }

        return (
            <div className="flex items-center justify-between p-6 border-b border-border">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">{title}</h2>
                    <p className="text-muted-foreground text-sm mt-1">
                        {currentView === 'day' ? 'Daily Schedule' : 'Manage your schedules'}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Select value={currentView} onValueChange={(v) => onViewChange(v as ViewType)}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="View" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="month">Month</SelectItem>
                            <SelectItem value="week">Week</SelectItem>
                            <SelectItem value="day">Day</SelectItem>
                        </SelectContent>
                    </Select>

                    <div className="flex items-center bg-muted/50 rounded-lg p-1 border border-border">
                        <Button variant="ghost" size="icon" onClick={handlePrev} className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-card shadow-sm">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => onDateChange(new Date())} className="font-medium text-xs px-3 h-8 text-muted-foreground hover:text-foreground hover:bg-card shadow-sm mx-1">
                            Today
                        </Button>
                        <Button variant="ghost" size="icon" onClick={handleNext} className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-card shadow-sm">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    const renderDayWeekView = () => {
        // Simple list implementation for Day/Week as per requirement focus on "Daily" and "Monthly"
        // For a true timeline view, we need a different structure, but let's start with a list of events for the selected range
        // Since the user asked specifically about "daily and the monthly view", let's make the Day view detailed

        let daysToShow: Date[] = []
        if (currentView === 'day') {
            daysToShow = [currentDate]
        } else { // week
            const start = new Date(currentDate)
            start.setDate(currentDate.getDate() - currentDate.getDay())
            for (let i = 0; i < 7; i++) {
                daysToShow.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
            }
        }

        return (
            <div className="flex-1 overflow-auto bg-muted/30 p-4">
                <div className="space-y-4 max-w-4xl mx-auto">
                    {daysToShow.map(day => {
                        const dateKey = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
                        const dayEvents = grouped[dateKey] || []

                        return (
                            <div key={dateKey} className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                                <div className={cn(
                                    "px-4 py-2 border-b border-border flex items-center justify-between",
                                    day.toDateString() === today.toDateString() ? "bg-primary/5" : "bg-muted/50"
                                )}>
                                    <h3 className={cn("font-bold", day.toDateString() === today.toDateString() ? "text-primary" : "text-foreground")}>
                                        {day.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                                    </h3>
                                    <span className="text-xs font-medium text-muted-foreground">{dayEvents.length} events</span>
                                </div>

                                <div className="divide-y divide-border">
                                    {dayEvents.length === 0 ? (
                                        <div className="p-8 text-center text-muted-foreground text-sm">
                                            No events scheduled
                                        </div>
                                    ) : (
                                        dayEvents.sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()).map((event, i) => (
                                            <div
                                                key={i}
                                                onClick={() => handleEventClick(event)}
                                                className="p-4 hover:bg-muted transition-colors flex items-start gap-4 cursor-pointer group"
                                            >
                                                <div className="flex flex-col items-center min-w-[60px] pt-1">
                                                    <span className="text-sm font-bold text-foreground">
                                                        {new Date(event.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    {event.endDateTime && (
                                                        <span className="text-xs text-muted-foreground">
                                                            {new Date(event.endDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className={cn(
                                                    "w-1 self-stretch rounded-full",
                                                    event.status === 'JOIN' ? "bg-emerald-400" :
                                                        event.status === 'UPCOMING' ? "bg-blue-400" :
                                                            event.status === 'COMPLETED' ? "bg-purple-400" : "bg-slate-300"
                                                )} />

                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                                                        {event.topic}
                                                        <span className={cn(
                                                            "text-[10px] px-1.5 py-0.5 rounded-full border",
                                                            getStatusColor(event.status, event.type)
                                                        )}>
                                                            {event.status || 'Scheduled'}
                                                        </span>
                                                    </h4>
                                                    {event.description && <p className="text-sm text-muted-foreground mt-1">{event.description}</p>}
                                                    {event.type === 'class' && (
                                                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1"><Video className="h-3 w-3" /> Online Class</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        )
    }

    return (
        <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden flex flex-col h-full">
            {renderHeader()}
            {currentView === 'month' ? renderMonthView() : renderDayWeekView()}
        </div>
    )
}
