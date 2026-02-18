"use client"

import React from "react"
import { useNavigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight, CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useBatchStore } from "@/store"
import { classesService } from "@/api"
import { ROUTES } from "@/routes"

type CalendarEvent = {
  id?: string
  topic: string
  startDateTime: string
  status?: string
  recording?: { id: string; vimeoReference: string } | null
}

interface CustomerCalendarProps {
  initial?: Date
  events?: CalendarEvent[]
  onMonthChange?: (month: Date) => void
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0)
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999)
}

function getCalendarDays(month: Date) {
  const start = startOfMonth(month)
  const end = endOfMonth(month)
  const startDay = start.getDay()
  const daysInMonth = end.getDate()

  const days: (Date | null)[] = []
  for (let i = 0; i < startDay; i++) days.push(null)
  for (let i = 1; i <= daysInMonth; i++) days.push(new Date(month.getFullYear(), month.getMonth(), i))
  return days
}

const CustomerCalendar: React.FC<CustomerCalendarProps> = ({ initial, events, onMonthChange }) => {
  const { selectedBatchId } = useBatchStore()
  const [month, setMonth] = React.useState<Date>(() => startOfMonth(initial ?? new Date()))
  const today = new Date()

  const startIso = React.useMemo(() => startOfMonth(month).toISOString(), [month])
  const endIso = React.useMemo(() => endOfMonth(month).toISOString(), [month])

  const { data: fetched = [] } = useQuery<CalendarEvent[]>({
    queryKey: ["classes", "calendar", selectedBatchId, startIso, endIso],
    queryFn: async () => {
      if (!selectedBatchId) return [] as CalendarEvent[]
      return await classesService.getClassesForMonth(startIso, endIso, selectedBatchId)
    },
    enabled: events === undefined && !!selectedBatchId,
  })

  const allEvents = React.useMemo(() => (events ?? fetched) as CalendarEvent[], [events, fetched])

  const grouped = React.useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {}
    for (const ev of allEvents) {
      const d = new Date(ev.startDateTime)
      if (d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()) {
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
          ; (map[key] = map[key] || []).push(ev)
      }
    }
    return map
  }, [allEvents, month])

  const getStatusClass = (status?: string) => {
    const s = (status || '').toString().toUpperCase()
    switch (s) {
      case 'JOIN':
        return 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-900/50'
      case 'UPCOMING':
        return 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50'
      case 'COMPLETED':
        return 'bg-purple-100 text-purple-700 hover:bg-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:hover:bg-purple-900/50'
      case 'CANCELLED':
        return 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50'
      default:
        return 'bg-muted text-muted-foreground hover:bg-accent'
    }
  }

  const navigate = useNavigate()

  const handleEventClick = (event: CalendarEvent) => {
    const status = (event.status || '').toString().toUpperCase()

    // Try to get the class ID from different possible field names
    const classId = event.id || (event as any).Id || (event as any).classId || (event as any).ClassId

    console.log('Event clicked:', { event, status, classId })

    // Navigate based on status
    if (status === 'JOIN' || status === 'UPCOMING') {
      // Redirect to class detail page
      if (classId) {
        const classDetailPath = ROUTES.CUSTOMER.CLASS_DETAIL.replace(':classId', classId)
        console.log('Navigating to class detail:', classDetailPath)
        navigate(classDetailPath)
      } else {
        console.warn('Cannot navigate to class detail: classId is missing', event)
      }
    } else if (status === 'COMPLETED') {
      if (event.recording?.id) {
        // Redirect to specific recording
        navigate(`/resources/lecture/${event.recording.id}`)
      } else {
        // Redirect to resources page fallback
        navigate(ROUTES.CUSTOMER.RESOURCES)
      }
    }
  }

  const calendarDays = React.useMemo(() => getCalendarDays(month), [month])

  const handlePrevMonth = () => {
    const newMonth = new Date(month.getFullYear(), month.getMonth() - 1, 1)
    setMonth(newMonth)
    onMonthChange?.(newMonth)
  }

  const handleNextMonth = () => {
    const newMonth = new Date(month.getFullYear(), month.getMonth() + 1, 1)
    setMonth(newMonth)
    onMonthChange?.(newMonth)
  }

  const dayHeaders = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]

  return (
    <div className="w-full bg-card rounded-xl shadow-sm border border-border overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrevMonth}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="font-bold text-foreground">
            {month.toLocaleString(undefined, { month: "long", year: "numeric" })}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNextMonth}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-muted/50 px-3 py-1 rounded-full">
          <CalendarIcon className="h-3.5 w-3.5" />
          <span>{allEvents.length} events</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 flex flex-col min-h-[400px]">
        {/* Day Headers */}
        <div className="grid grid-cols-7 border-b border-border">
          {dayHeaders.map((day) => (
            <div key={day} className="text-center py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 grid-rows-5 flex-1">
          {calendarDays.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="border-r border-b border-border bg-muted/30" />
            }

            const dateKey = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
            const dayEvents = grouped[dateKey] || []
            const isToday = day.getDate() === today.getDate() &&
              day.getMonth() === today.getMonth() &&
              day.getFullYear() === today.getFullYear()

            return (
              <div
                key={dateKey}
                className={cn(
                  "border-r border-b border-border p-2 bg-card relative  transition-colors hover:bg-muted/50 min-h-[35px]",
                  idx % 7 === 6 && "border-r-0",
                  // Add bottom border removal for last row if needed, typically handled by container overflow hidden
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span
                    className={cn(
                      "text-xs font-medium flex justify-center items-center w-6 h-6 rounded-full mb-1",
                      isToday
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {day.getDate()}
                  </span>
                </div>

                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event, eventIdx) => {
                    return (
                      <div
                        key={eventIdx}
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded-sm truncate cursor-pointer transition-all font-medium',
                          getStatusClass(event.status)
                        )}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEventClick(event);
                        }}
                        title={event.topic}
                      >
                        {event.topic}
                      </div>
                    )
                  })}
                  {dayEvents.length > 3 && (
                    <div className="text-[9px] text-muted-foreground pl-1 font-medium">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default CustomerCalendar
