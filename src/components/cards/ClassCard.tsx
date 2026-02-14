import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, Calendar, Video } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ROUTES, generateRoute } from '@/routes';
import type { Class } from '@/types';

interface ClassCardProps {
  classData: Class;
  variant?: 'default' | 'compact' | 'horizontal';
  className?: string;
}

const DEFAULT_THUMBNAIL = "https://firebasestorage.googleapis.com/v0/b/acceleratorx-lms.firebasestorage.app/o/class-recordings%2F1768452805123_thumbnail_AcceleratorX_Thumbnail.jpeg?alt=media&token=03672b60-0d01-434d-af1a-e00781fc4fcb";

import { format, parseISO, isValid } from 'date-fns';

export const ClassCard = ({
  classData,
  variant = 'default',
  className,
}: ClassCardProps) => {
  // Determine the URL to navigate to
  // For completed classes with recordings, go directly to recording
  // Otherwise, go to class detail page
  const classUrl = classData.status === 'COMPLETED' && classData.hasRecording && classData.recordingUrl
    ? classData.recordingUrl
    : generateRoute(ROUTES.CUSTOMER.CLASS_DETAIL, { classId: classData.id });

  // Format date
  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (!isValid(date)) return 'Invalid Date';
      return format(date, 'd MMM');
    } catch {
      return 'Invalid Date';
    }
  };

  console.log("classData ", classData)

  // Determine class status
  const getStatusBadge = () => {
    switch (classData.status) {
      case 'JOIN':
        return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">Join Now</Badge>;
      case 'UPCOMING':
        return <Badge variant="outline" className="border-orange-200 text-orange-700 bg-orange-50">Upcoming</Badge>;
      case 'COMPLETED':
        return <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">Completed</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  // Get card styling based on status
  const getCardStyling = () => {
    switch (classData.status) {
      case 'JOIN':
        return "border-blue-200 bg-blue-50/30";
      case 'UPCOMING':
        return "border-orange-200 bg-orange-50/30";
      case 'COMPLETED':
        return "border-green-200 bg-green-50/30";
      default:
        return "";
    }
  };

  // Get button styling based on status
  const getButtonProps = () => {
    switch (classData.status) {
      case 'JOIN':
        return {
          className: "w-full bg-blue-600 hover:bg-blue-700 text-white",
          text: "Join Now"
        };
      case 'UPCOMING':
        return {
          className: "w-full",
          text: "View Details"
        };
      case 'COMPLETED':
        return {
          className: "w-full bg-green-600 hover:bg-green-700 text-white",
          text: "Watch Recording"
        };
      default:
        return {
          className: "w-full",
          text: "View Class"
        };
    }
  };

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
      >
        <Link to={classUrl}>
          <Card className={cn('hover:shadow-md transition-shadow overflow-hidden', getCardStyling(), className)}>
            {/* Thumbnail */}
            <div className="relative  w-full bg-muted">
              <img
                src={classData.thumbnailUrl || DEFAULT_THUMBNAIL}
                alt={classData.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-2 left-2">
                {getStatusBadge()}
              </div>
              {classData.hasRecording && classData.status === 'COMPLETED' && (
                <div className="absolute top-2 right-2">
                  <Badge variant="secondary" className="bg-purple-600 text-white hover:bg-purple-700">
                    <Video className="h-3 w-3 mr-1" />
                    Recording
                  </Badge>
                </div>
              )}
              {classData.duration && (
                <div className="absolute bottom-2 right-2">
                  <Badge variant="secondary" className="bg-black/60 text-white text-xs">
                    {classData.duration}
                  </Badge>
                </div>
              )}
            </div>

            <CardContent className="p-3">
              <h3 className="font-semibold text-sm line-clamp-1 mb-1">{classData.title}</h3>
              <p className="text-xs text-muted-foreground">
                {formatDate(classData.date)} • {classData.time}
              </p>
            </CardContent>
          </Card>
        </Link>
      </motion.div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ x: 2 }}
      >
        <Link to={classUrl}>
          <Card className={cn('hover:shadow-md transition-shadow', getCardStyling(), className)}>
            <CardContent className="p-4">
              <div className="flex gap-4">
                {/* Thumbnail */}
                <div className="relative shrink-0 rounded-lg overflow-hidden bg-muted">
                  <img
                    src={classData.thumbnailUrl || DEFAULT_THUMBNAIL}
                    alt={classData.title}
                    className="h-full w-full object-contain"
                  />
                  {getStatusBadge()}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{classData.title}</h3>
                  {classData.description && (
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {classData.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {formatDate(classData.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {classData.time}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </motion.div>
    );
  }

  // Default variant
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={cn('overflow-hidden hover:shadow-lg p-0 transition-all', getCardStyling(), className)}>
        {/* Thumbnail */}
        <div className="relative bg-muted">
          <div className="h-full w-full object-cover relative" >
            <img
              src={classData.thumbnailUrl || DEFAULT_THUMBNAIL}
              alt={classData.title}
              className="h-full w-full object-contain"
            />

            <h3 className="font-semibold line-clamp-2 absolute bottom-4 left-4 text-white">{classData.title}</h3>

          </div >
          <div className="absolute top-3 left-3">
            {getStatusBadge()}
          </div>
          {classData.hasRecording && classData.status === 'COMPLETED' && (
            <div className="absolute top-3 right-3">
              <Badge variant="secondary" className="bg-purple-600 text-white hover:bg-purple-700">
                <Video className="h-3 w-3 mr-1" />
                Recording
              </Badge>
            </div>
          )}
          {classData.duration && (
            <div className="absolute bottom-3 right-3">
              <Badge variant="secondary" className="bg-black/60 text-white">
                {classData.duration}
              </Badge>
            </div>
          )}
        </div>

        <CardContent className="p-0 px-4">

          {classData.description && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
              {classData.description}
            </p>
          )}

          <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {formatDate(classData.date)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {classData.time}
            </span>
          </div>

          {/* <p className="text-sm text-muted-foreground mt-2">
            by {classData.mentorName}
          </p> */}
        </CardContent>

        <CardFooter className="p-4 pt-0">
          <Button asChild className={getButtonProps().className}>
            <Link to={classUrl}>
              {getButtonProps().text}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};
