import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Clock, Calendar, Play } from 'lucide-react';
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

export const ClassCard = ({
  classData,
  variant = 'default',
  className,
}: ClassCardProps) => {
  const classUrl = generateRoute(ROUTES.CUSTOMER.CLASS_DETAIL, { classId: classData.id });

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
  };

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
          <Card className={cn('hover:shadow-md transition-shadow', getCardStyling(), className)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">{classData.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDate(classData.date)} • {classData.time}
                  </p>
                </div>
                {getStatusBadge()}
              </div>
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
                <div className="relative h-24 w-40 shrink-0 rounded-lg overflow-hidden bg-muted">
                  {classData.thumbnailUrl ? (
                    <img
                      src={classData.thumbnailUrl}
                      alt={classData.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Play className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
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
        <div className="relative h-64 bg-muted">
          {classData.thumbnailUrl ? (
            <div className="h-full w-full object-cover relative" >
              <img
                src={classData.thumbnailUrl}
                alt={classData.title}
                className="h-full w-full object-cover"
              />

              <h3 className="font-semibold line-clamp-2 absolute bottom-4 left-4 text-white">{classData.title}</h3>

            </div >

          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <Play className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            {getStatusBadge()}
          </div>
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
