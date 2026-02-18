import React from "react"
import { ScheduleCalendar, type ViewType } from "@/components/customer/Schedule/ScheduleCalendar"
import { ScheduleSidebar } from "@/components/customer/Schedule/ScheduleSidebar"

export default function SchedulePage() {
    // Shared state for the selected date (default to today)
    const [currentDate, setCurrentDate] = React.useState<Date>(new Date())

    // Shared state for the current view (Month, Week, Day, Agenda)
    const [currentView, setCurrentView] = React.useState<ViewType>("month")

    return (
        <div className="container mx-auto p-6 max-w-[1600px] mt-10 h-screen overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-6 shrink-0">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Schedule</h1>
                    <p className="text-muted-foreground">Manage your classes, assignments, and personal tasks.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
                <div className="lg:col-span-9 h-full flex flex-col min-h-0">
                    <ScheduleCalendar
                        currentDate={currentDate}
                        onDateChange={setCurrentDate}
                        currentView={currentView}
                        onViewChange={setCurrentView}
                    />
                </div>

                <div className="lg:col-span-3 h-full flex flex-col min-h-0 overflow-y-auto pr-1 pb-4">
                    <ScheduleSidebar
                        selectedDate={currentDate}
                        onDateSelect={(date) => {
                            if (date) setCurrentDate(date)
                        }}
                    />
                </div>
            </div>
        </div>
    )
}
