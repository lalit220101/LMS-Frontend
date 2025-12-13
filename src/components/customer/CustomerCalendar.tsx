"use client"

import React from "react"
import { useQuery } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight, CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useBatchStore } from "@/store"
import { classesService } from "@/api"

type CalendarEvent = {
  topic: string
  startDateTime: string
  status?: string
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
        ;(map[key] = map[key] || []).push(ev)
      }
    }
    return map
  }, [allEvents, month])

  const getStatusClass = (status?: string) => {
    const s = (status || '').toString().toUpperCase()
    switch (s) {
      // Only JOIN should be highlighted in green. Other statuses use neutral/card shade to match ClassesPage cards.
      case 'JOIN':
        return 'bg-emerald-600 hover:bg-emerald-700'
      case 'UPCOMING':
        return 'bg-primary/10 text-primary'
      case 'COMPLETED':
        return 'bg-primary/10 text-primary'
      case 'CANCELLED':
        return 'bg-primary/10 text-primary'
      default:
        return 'bg-primary/10 text-primary'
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
    <div className="w-full max-w-4xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={handlePrevMonth} aria-label="Previous month" className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="font-semibold text-sm min-w-[140px] text-center">
            {month.toLocaleString(undefined, { month: "long", year: "numeric" })}
          </div>
          <Button variant="ghost" size="icon" onClick={handleNextMonth} aria-label="Next month" className="h-8 w-8">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="text-xs text-muted-foreground flex items-center gap-1.5">
          <CalendarIcon className="h-3.5 w-3.5" />
          <span>
            {allEvents.length} event{allEvents.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      <div className="border border-border rounded-lg overflow-hidden bg-card">
        <div className="grid grid-cols-7 border-b border-border bg-muted/50">
          {dayHeaders.map((day) => (
            <div key={day} className="text-center text-[10px] font-semibold text-muted-foreground py-2 uppercase tracking-wide">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {calendarDays.map((day, idx) => {
            if (!day) {
              return <div key={`empty-${idx}`} className="border-r border-b border-border min-h-[70px] bg-muted/20" />
            }

            const dateKey = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`
            const dayEvents = grouped[dateKey] || []
            const isToday = day.getDate() === today.getDate() && day.getMonth() === today.getMonth() && day.getFullYear() === today.getFullYear()

            return (
              <div
                key={dateKey}
                className={cn(
                  "border-r border-b border-border min-h-[70px] p-1.5 relative bg-card hover:bg-accent/5 transition-colors",
                  idx % 7 === 6 && "border-r-0",
                )}
              >
                <div className="flex justify-start mb-1">
                  <div
                    className={cn(
                      "text-xs font-medium flex justify-center items-center w-6 h-6 rounded-full",
                      isToday && "bg-primary text-primary-foreground font-bold",
                      !isToday && "text-foreground",
                    )}
                  >
                    {day.getDate()}
                  </div>
                </div>

                <div className="space-y-0.5">
                  {dayEvents.slice(0, 3).map((event, eventIdx) => {
                    const statusClass = getStatusClass(event.status)
                    return (
                      <div
                        key={eventIdx}
                        className={cn(
                          'text-[10px] leading-tight px-1.5 py-0.5 rounded text-white truncate cursor-pointer transition-colors',
                          statusClass,
                        )}
                        title={`${event.topic}${event.status ? ` - ${event.status}` : ''} - ${new Date(event.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                      >
                        {event.topic}
                      </div>
                    )
                  })}
                  {dayEvents.length > 3 && (
                    <div className="text-[9px] text-muted-foreground px-1.5 font-medium">+{dayEvents.length - 3} more</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {allEvents.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <CalendarIcon className="h-10 w-10 text-muted-foreground/50 mb-3" />
          <h3 className="font-medium text-sm text-foreground mb-1">No events</h3>
          <p className="text-xs text-muted-foreground">No events scheduled for {month.toLocaleString(undefined, { month: "long" })}</p>
        </div>
      )}
    </div>
  )
}

export default CustomerCalendar
