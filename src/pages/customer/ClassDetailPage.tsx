import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar, Clock, ExternalLink,
  Video, Play, CheckCircle2, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/common';
import { classesService } from '@/api';
import { ROUTES } from '@/routes';
import { useBatchStore } from '@/store';
import { cn } from '@/lib/utils';

import { format, parseISO, isValid } from 'date-fns';

const DEFAULT_THUMBNAIL = "https://firebasestorage.googleapis.com/v0/b/acceleratorx-lms.firebasestorage.app/o/class-recordings%2F1768452805123_thumbnail_AcceleratorX_Thumbnail.jpeg?alt=media&token=03672b60-0d01-434d-af1a-e00781fc4fcb";

const ClassDetailPage = () => {
  const { classId } = useParams<{ classId: string }>();
  const { selectedBatchId } = useBatchStore();
  const [classPage, setClassPage] = useState(1);
  const pageSize = 10;

  const { data: classDetails, isLoading } = useQuery({
    queryKey: ['class-details', classId],
    queryFn: async () => {
      const response = await classesService.getClassDetails(classId!);
      return response.payload;
    },
    enabled: !!classId,
  });

  // Fetch all classes for the batch (sidebar)
  const { data: batchClassesData, isLoading: batchClassesLoading } = useQuery({
    queryKey: ['batch-classes', selectedBatchId, classPage],
    queryFn: async () => {
      if (!selectedBatchId) return { data: [], total: 0 };
      return await classesService.getClassesPaginated(classPage, pageSize, {
        batchId: selectedBatchId,
      });
    },
    enabled: !!selectedBatchId,
  });

  const batchClasses = batchClassesData?.data || [];
  const totalClasses = batchClassesData?.total || 0;
  const totalPages = Math.ceil(totalClasses / pageSize);

  // Format date
  const formatDate = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      if (!isValid(date)) return 'Invalid Date';
      return format(date, 'd MMM, yyyy');
    } catch {
      return 'Invalid Date';
    }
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
      <div className="space-y-6 mt-20">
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
    <div className="relative container mx-auto mt-20 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left side - Class Details Card */}
      <div className="lg:col-span-2 space-y-6 border-r pr-8">


        {/* Class Card Detail View */}
        <Card className={`overflow-hidden ${getCardStyling()} p-0`}>
          {/* Thumbnail */}
          <div className="relative rounded-md bg-muted">
            <img
              src={classDetails.thumbnailUrl || DEFAULT_THUMBNAIL}
              alt={classDetails.title}
              className="h-full w-full object-contain"
            />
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

          <CardContent className="p-4">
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

                {/* <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Mentor</p>
                    <p className="font-medium">{classDetails.mentorName || 'TBA'}</p>
                  </div>
                </div> */}
              </div>

              {/* Additional Info */}
              {/* <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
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
              </div> */}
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
              classDetails.hasRecording ? (
                <Button size="lg" className={getButtonProps().className} asChild>
                  <Link to={classDetails.recordingUrl!}>
                    <Video className="mr-2 h-5 w-5" />
                    Watch Recording
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <Button size="lg" disabled variant="outline">
                  <Video className="mr-2 h-5 w-5" />
                  Recording Not Available
                </Button>
              )
            ) : (
              <Button size="lg" className={getButtonProps().className}>
                {getButtonProps().text}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>

      {/* Right side - Batch Classes List */}
      <div className="col-span-1 space-y-6 border-2 h-[800px] rounded-2xl flex flex-col max-h-[calc(100vh-12rem)] sticky top-20">
        <div className="flex items-center justify-between bg-accent/30 p-4 border-b border-accent">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Batch Classes
          </h2>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="px-3 py-1 font-bold">
              {totalClasses}
            </Badge>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setClassPage(p => Math.max(1, p - 1))}
                  disabled={classPage === 1 || batchClassesLoading}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-[10px] font-bold text-muted-foreground w-12 text-center">
                  {classPage} / {totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setClassPage(p => Math.min(totalPages, p + 1))}
                  disabled={classPage === totalPages || batchClassesLoading}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="h-[700px] sticky top-20 px-2 overflow-hidden">
          <ScrollArea className="flex-1 pr-2 h-full">
            <div className="space-y-4">
              {batchClassesLoading ? (
                Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)
              ) : batchClasses.map((item) => (
                <Link
                  key={item.id}
                  to={ROUTES.CUSTOMER.CLASS_DETAIL.replace(':classId', item.id)}
                  className={cn(
                    "flex gap-4 p-1 rounded-2xl transition-all group border-2",
                    item.id === classId
                      ? "bg-primary/10 border-primary ring-1 ring-primary/20 shadow-lg shadow-primary/10"
                      : "hover:bg-accent/50 border-transparent hover:border-accent"
                  )}
                >
                  <div className="relative aspect-video w-32 h-fit bg-muted rounded-xl overflow-hidden shrink-0 shadow-md">
                    <img
                      src={item.thumbnailUrl || DEFAULT_THUMBNAIL}
                      alt={item.title}
                      className="w-full h-full object-contain transition-transform group-hover:scale-105"
                    />
                    {item.id === classId && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center text-primary backdrop-blur-[1px]">
                        <Play className="h-10 w-10 animate-pulse" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-between py-1 min-w-0">
                    <h4 className={cn(
                      "text-sm font-bold line-clamp-2 leading-tight group-hover:text-primary transition-colors",
                      item.id === classId ? "text-primary" : "text-foreground"
                    )}>
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-semibold mt-2">
                      <span className="flex items-center gap-1.5 shrink-0 bg-accent/20 px-2 py-0.5 rounded-full">
                        <Calendar className="h-3 w-3" />
                        {format(parseISO(item.scheduledAt), 'd MMM')}
                      </span>
                      {item.status === 'COMPLETED' && item.id !== classId && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
};

export default ClassDetailPage;
