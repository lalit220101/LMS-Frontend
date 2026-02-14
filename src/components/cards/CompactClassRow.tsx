import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, Calendar, Video, ExternalLink } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ROUTES, generateRoute } from '@/routes';
import type { Class } from '@/types';

interface CompactClassRowProps {
    classData: Class;
    index: number;
}

export const CompactClassRow = ({ classData, index }: CompactClassRowProps) => {
    // Determine the URL to navigate to
    const classUrl = classData.status === 'COMPLETED' && classData.hasRecording && classData.recordingUrl
        ? classData.recordingUrl
        : generateRoute(ROUTES.CUSTOMER.CLASS_DETAIL, { classId: classData.id });

    // Format date
    const formatDate = (dateString: string) => {
        try {
            const date = parseISO(dateString);
            if (!isValid(date)) return 'Invalid Date';
            return format(date, 'MMM d, yyyy');
        } catch {
            return 'Invalid Date';
        }
    };

    // Get status badge
    const getStatusBadge = () => {
        switch (classData.status) {
            case 'JOIN':
                return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">Live</Badge>;
            case 'UPCOMING':
                return <Badge variant="outline" className="border-orange-200 text-orange-700 bg-orange-50">Upcoming</Badge>;
            case 'COMPLETED':
                return <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">Completed</Badge>;
            default:
                return <Badge variant="outline">Unknown</Badge>;
        }
    };

    // Get button props
    const getButtonProps = () => {
        switch (classData.status) {
            case 'JOIN':
                return {
                    text: 'Join',
                    variant: 'default' as const,
                    className: 'bg-blue-600 hover:bg-blue-700 text-white'
                };
            case 'UPCOMING':
                return {
                    text: 'Details',
                    variant: 'outline' as const,
                    className: ''
                };
            case 'COMPLETED':
                return classData.hasRecording
                    ? {
                        text: 'Watch',
                        variant: 'default' as const,
                        className: 'bg-green-600 hover:bg-green-700 text-white'
                    }
                    : {
                        text: 'Details',
                        variant: 'outline' as const,
                        className: ''
                    };
            default:
                return {
                    text: 'View',
                    variant: 'outline' as const,
                    className: ''
                };
        }
    };

    const buttonProps = getButtonProps();

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.03 }}
            className={cn(
                'grid grid-cols-12 gap-4 items-center p-4 rounded-lg border transition-all hover:shadow-md hover:border-primary/50',
                index % 2 === 0 ? 'bg-muted/30' : 'bg-background'
            )}
        >
            {/* Status Badge */}
            <div className="col-span-12 sm:col-span-2 flex items-center">
                {getStatusBadge()}
            </div>

            {/* Title */}
            <div className="col-span-12 sm:col-span-4">
                <Link to={classUrl} className="hover:underline">
                    <h3 className="font-semibold text-base line-clamp-1">{classData.title}</h3>
                </Link>
            </div>

            {/* Date & Time */}
            <div className="col-span-6 sm:col-span-2 flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(classData.date)}</span>
            </div>

            <div className="col-span-6 sm:col-span-2 flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>{classData.time}</span>
            </div>

            {/* Recording Indicator & Action */}
            <div className="col-span-12 sm:col-span-2 flex items-center justify-end gap-2">
                {classData.hasRecording && classData.status === 'COMPLETED' && (
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-purple-200">
                        <Video className="h-3 w-3 mr-1" />
                        Recording
                    </Badge>
                )}
                <Button
                    size="sm"
                    variant={buttonProps.variant}
                    className={buttonProps.className}
                    asChild
                >
                    <Link to={classUrl}>
                        {buttonProps.text}
                        {classData.status === 'JOIN' && <ExternalLink className="ml-1 h-3 w-3" />}
                    </Link>
                </Button>
            </div>
        </motion.div>
    );
};
