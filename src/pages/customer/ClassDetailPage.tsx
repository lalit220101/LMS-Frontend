import { motion } from 'motion/react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  Calendar, Clock, User, 
  BookOpen, ArrowLeft, ExternalLink,
  Video, Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common';
import { classesService } from '@/api';
import { ROUTES } from '@/routes';

const ClassDetailPage = () => {
  const { classId } = useParams<{ classId: string }>();

  const { data: classDetails, isLoading } = useQuery({
    queryKey: ['class-details', classId],
    queryFn: async () => {
      const response = await classesService.getClassDetails(classId!);
      return response.payload;
    },
    enabled: !!classId,
  });

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Determine class status
  const getStatusBadge = () => {
    if (!classDetails) return <Badge variant="outline">Loading</Badge>;
    switch (classDetails.status) {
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
    if (!classDetails) return "";
    switch (classDetails.status) {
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
    if (!classDetails) return { className: "", text: "Loading" };
    switch (classDetails.status) {
      case 'JOIN':
        return {
          className: "bg-blue-600 hover:bg-blue-700 text-white",
          text: "Join Now"
        };
      case 'UPCOMING':
        return {
          className: "",
          text: "View Details"
        };
      case 'COMPLETED':
        return {
          className: "bg-green-600 hover:bg-green-700 text-white",
          text: "Watch Recording"
        };
      default:
        return {
          className: "",
          text: "View Class"
        };
    }
  };
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  console.log('Class Details:', classDetails);

  if (!classDetails) {
    return (
      <EmptyState
        type="error"
        title="Class not found"
        description="The class you're looking for doesn't exist or has been removed"
        action={{ label: 'Go back to classes', onClick: () => history.back() }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" asChild>
        <Link to={ROUTES.CUSTOMER.CLASSES}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Classes
        </Link>
      </Button>

      {/* Class Card Detail View */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <Card className={`overflow-hidden ${getCardStyling()}`}>
          {/* Thumbnail */}
          <div className="relative h-64 bg-muted">
            {classDetails.thumbnailUrl ? (
              <img
                src={classDetails.thumbnailUrl}
                alt={classDetails.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <Play className="h-16 w-16 text-muted-foreground" />
              </div>
            )}
            <div className="absolute top-4 left-4">
              {getStatusBadge()}
            </div>
            {classDetails.duration && (
              <div className="absolute bottom-4 right-4">
                <Badge variant="secondary" className="bg-black/60 text-white">
                  {classDetails.duration}
                </Badge>
              </div>
            )}
          </div>

          <CardContent className="p-6">
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold">{classDetails.title}</h1>
                {classDetails.description && (
                  <p className="text-muted-foreground mt-2">
                    {classDetails.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">{formatDate(classDetails.date)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="font-medium">{classDetails.time}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Mentor</p>
                    <p className="font-medium">{classDetails.mentorName || 'TBA'}</p>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                {classDetails.courseName && (
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span>Course: {classDetails.courseName}</span>
                  </div>
                )}
                {classDetails.batchName && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>Batch: {classDetails.batchName}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>

          <CardFooter className="p-6 pt-0">
            {/*
              Button behavior by status:
              - JOIN: open meetingUrl in a new tab (if available)
              - UPCOMING: disabled button / no action
              - COMPLETED: open recordingUrl in a new tab; if no recordingUrl, fallback to /resources
            */}
            {classDetails.status === 'JOIN' && classDetails.meetingUrl ? (
              <Button size="lg" className={getButtonProps().className} asChild>
                <a href={classDetails.meetingUrl} target="_blank" rel="noopener noreferrer">
                  <Video className="mr-2 h-5 w-5" />
                  {getButtonProps().text}
                  <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            ) : classDetails.status === 'UPCOMING' ? (
              <Button size="lg" disabled className={getButtonProps().className}>
                {getButtonProps().text}
              </Button>
            ) : classDetails.status === 'COMPLETED' ? (
              <Button size="lg" className={getButtonProps().className} asChild>
                <Link
                  to={classDetails.recordingUrl || ROUTES.CUSTOMER.RESOURCES}
                  rel="noopener noreferrer"
                >
                  <Video className="mr-2 h-5 w-5" />
                  {getButtonProps().text}
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <Button size="lg" className={getButtonProps().className}>
                {getButtonProps().text}
              </Button>
            )}
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
};

export default ClassDetailPage;
