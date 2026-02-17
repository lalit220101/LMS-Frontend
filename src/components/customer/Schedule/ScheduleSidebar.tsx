
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent } from "@/components/ui/card"

interface ScheduleSidebarProps {
    selectedDate: Date
    onDateSelect: (date: Date | undefined) => void
}

export function ScheduleSidebar({ selectedDate, onDateSelect }: ScheduleSidebarProps) {
    return (
        <div className="space-y-6 h-full flex flex-col">
            {/* Mini Calendar */}
            <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardContent className="p-0 flex justify-center bg-white">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={onDateSelect}
                        showOutsideDays
                        className="p-3"
                    />
                </CardContent>
            </Card>
        </div>
    )
}
