import { WorkshopList } from "@/components/customer/WorkshopList";

export default function EventsPage() {
    return (
        <div className="container mx-auto p-6 mt-10">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Events & Workshops</h1>
                <p className="text-muted-foreground">
                    Join our interactive workshops and events to level up your skills.
                </p>
            </div>

            <WorkshopList />
        </div>
    );
}
