import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Video, IndianRupee, User } from 'lucide-react';
import { format } from 'date-fns';
import type { Workshop } from '@/types';

interface WorkshopCardProps {
    workshop: Workshop;
}

export function WorkshopCard({ workshop }: WorkshopCardProps) {
    const isFree = workshop.amount === 0;
    const isCompleted = workshop.status === 'COMPLETED';

    const handleCardClick = () => {
        // TODO: Navigate to workshop details page
        console.log('Navigate to workshop:', workshop.Id);
    };

    return (
        <Card
            className={`overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full cursor-pointer group ${isCompleted ? 'grayscale opacity-75 hover:grayscale-0 hover:opacity-100' : ''}`}
            onClick={handleCardClick}
        >
            {/* Workshop Image */}
            <div className="relative bg-muted overflow-hidden">
                {workshop.imageUrl ? (
                    <img
                        src={workshop.imageUrl}
                        alt={workshop.topic}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/10">
                        <Video className="w-12 h-12 text-primary/30" />
                    </div>
                )}

                {/* Status Badge - Moved to Top Left */}
                <div className="absolute top-3 left-3">
                    <Badge variant={workshop.status === 'UPCOMING' ? 'default' : 'secondary'} className="shadow-sm">
                        {workshop.status}
                    </Badge>
                </div>

                {/* Price - Moved to Top Right */}
                <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm text-sm font-bold">
                    {isFree ? (
                        <span className="text-green-600">Free</span>
                    ) : (
                        <div className="flex items-center gap-0.5">
                            <IndianRupee className="w-3 h-3" />
                            <span>{workshop.amount.toLocaleString('en-IN')}</span>
                        </div>
                    )}
                </div>
            </div>

            <CardHeader className="pb-2">
                <h3 className="font-semibold text-xl line-clamp-1 group-hover:text-primary transition-colors" title={workshop.topic}>
                    {workshop.topic}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2" title={workshop.desc}>
                    {workshop.desc}
                </p>
            </CardHeader>

            <CardContent className="space-y-3 pb-4 grow">
                {/* Date & Time */}
                <div className="flex items-center gap-2 text-sm text-foreground/80">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>{format(new Date(workshop.liveDate), 'PPP')}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-foreground/80">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{workshop.Time}</span>
                </div>

                {/* Mentor */}
                {workshop.Mentor && (
                    <div className="flex items-center gap-2 text-sm text-foreground/80">
                        <User className="w-4 h-4 text-primary" />
                        <span>By {workshop.Mentor.Name}</span>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
