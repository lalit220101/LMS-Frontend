import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, Calendar, ExternalLink, Users } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ROUTES, generateRoute } from '@/routes';
import type { Class } from '@/types';

interface FeaturedClassCardProps {
    classData: Class;
    className?: string;
}

const DEFAULT_THUMBNAIL = "https://firebasestorage.googleapis.com/v0/b/acceleratorx-lms.firebasestorage.app/o/class-recordings%2F1768452805123_thumbnail_AcceleratorX_Thumbnail.jpeg?alt=media&token=03672b60-0d01-434d-af1a-e00781fc4fcb";

export const FeaturedClassCard = ({ classData, className }: FeaturedClassCardProps) => {
    const classUrl = generateRoute(ROUTES.CUSTOMER.CLASS_DETAIL, { classId: classData.id });

    // Format date
    const formatDate = (dateString: string) => {
        try {
            const date = parseISO(dateString);
            if (!isValid(date)) return 'Invalid Date';
            return format(date, 'EEEE, MMMM d, yyyy');
        } catch {
            return 'Invalid Date';
        }
    };

    // Get gradient based on status
    const getGradient = () => {
        switch (classData.status) {
            case 'JOIN':
                return 'from-red-500/60 to-red-700/80';
            case 'UPCOMING':
                return 'from-orange-500/60 to-orange-700/80';
            default:
                return 'from-gray-600 to-gray-800';
        }
    };

    // Get status badge
    const getStatusBadge = () => {
        switch (classData.status) {
            case 'JOIN':
                return <Badge className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1">Live Now</Badge>;
            case 'UPCOMING':
                return <Badge className="bg-orange-500 hover:bg-orange-600 text-white text-sm px-3 py-1">Upcoming</Badge>;
            default:
                return null;
        }
    };



    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className={cn('mb-8 h-full', className)}
        >
            <Card className="overflow-hidden border-0 shadow-2xl">
                <div className={cn('bg-linear-to-r p-8 text-white', getGradient())}>
                    <div className="flex flex-col gap-6">
                        {/* Thumbnail */}
                        <h2 className="text-3xl lg:text-4xl font-bold mb-3 leading-tight">
                            {classData.title}
                        </h2>
                        <div className="flex flex-col lg:flex-row gap-6">

                            <div className="relative max-w-80 rounded-lg overflow-hidden shadow-xl shrink-0">
                                <img
                                    src={classData.thumbnailUrl || DEFAULT_THUMBNAIL}
                                    alt={classData.title}
                                    className=" object-contain"
                                />
                                <div className="absolute top-3 left-3">
                                    {getStatusBadge()}
                                </div>
                                {classData.duration && (
                                    <div className="absolute bottom-3 right-3">
                                        <Badge className="bg-black/60 text-white backdrop-blur-sm">
                                            <Clock className="h-3 w-3 mr-1" />
                                            {classData.duration}
                                        </Badge>
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 flex flex-col justify-between">
                                <div>

                                    {classData.description && (
                                        <p className="text-white/90 text-lg mb-4 line-clamp-2">
                                            {classData.description}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-4 mb-6">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-5 w-5" />
                                            <span className="text-lg">{formatDate(classData.date)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-5 w-5" />
                                            <span className="text-lg">{classData.time}</span>
                                        </div>
                                        {classData.mentorName && (
                                            <div className="flex items-center gap-2">
                                                <Users className="h-5 w-5" />
                                                <span className="text-lg">{classData.mentorName}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <Button
                                        size="lg"
                                        className={cn('text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all duration-300 font-bold',
                                            classData.status === 'JOIN'
                                                ? 'bg-white text-red-600 hover:bg-white/90 scale-105'
                                                : 'bg-white text-orange-600 hover:bg-white/90'
                                        )}
                                        asChild
                                    >
                                        {classData.status === 'JOIN' && classData.meetingUrl ? (
                                            <a href={classData.meetingUrl} target="_blank" rel="noopener noreferrer">
                                                Join Now
                                                <ExternalLink className="ml-2 h-5 w-5" />
                                            </a>
                                        ) : (
                                            <Link to={classUrl}>
                                                {classData.status === 'JOIN' ? 'Join Now' : 'View Details'}
                                                <ExternalLink className="ml-2 h-5 w-5" />
                                            </Link>
                                        )}
                                    </Button>

                                    {classData.status === 'JOIN' && (
                                        <Button
                                            size="lg"
                                            variant="outline"
                                            className="text-lg px-8 py-6 border-white/40 text-white hover:bg-white/10 backdrop-blur-sm"
                                            asChild
                                        >
                                            <Link to={classUrl}>
                                                View Details
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </motion.div>
    );
};
