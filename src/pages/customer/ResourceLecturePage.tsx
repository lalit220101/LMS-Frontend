import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  PlayCircle,
  AlertCircle,
  Clock,
  Calendar,
  FileText,
  Download,
  CheckCircle2,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Player from '@vimeo/player';
import { resourcesService } from '@/api';
import { EmptyState } from '@/components/common';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const DEFAULT_THUMBNAIL = "https://firebasestorage.googleapis.com/v0/b/acceleratorx-lms.firebasestorage.app/o/class-recordings%2F1768452805123_thumbnail_AcceleratorX_Thumbnail.jpeg?alt=media&token=03672b60-0d01-434d-af1a-e00781fc4fcb";

const ResourceLecturePage = () => {
  const { resourceId } = useParams<{ resourceId: string }>();
  const [searchParams] = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isLoadingVideo, setIsLoadingVideo] = useState(true);
  const [recordingPage, setRecordingPage] = useState(1);
  const pageSize = 10;

  // Fetch the specific resource (recording) details
  const { data: resource, isLoading: resourceLoading } = useQuery({
    queryKey: ['resource-details', resourceId],
    queryFn: async () => {
      if (!resourceId) return null;
      return await resourcesService.getRecordingById(resourceId);
    },
    enabled: !!resourceId,
  });

  const vimeoIdFromQuery = searchParams.get("v") ? atob(searchParams.get("v") as string) : null;
  const activeVimeoId = resource?.url || vimeoIdFromQuery;
  const batchId = resource?.batchId;

  // Fetch notes for this specific class
  const { data: classNotes, isLoading: notesLoading } = useQuery({
    queryKey: ['class-notes', resource?.classId],
    queryFn: () => resourcesService.getNotes({ ClassId: resource?.classId! }),
    enabled: !!resource?.classId,
  });

  // Fetch all recordings for this batch
  const { data: batchData, isLoading: batchRecordingsLoading } = useQuery({
    queryKey: ['batch-recordings', batchId, recordingPage],
    queryFn: () => resourcesService.getRecordingsPaginated({
      BatchId: batchId!,
      page: recordingPage,
      pagesize: pageSize
    }),
    enabled: !!batchId,
  });

  const batchRecordings = batchData?.data;
  const totalPages = batchData?.totalPages || 1;
  const totalRecordings = batchData?.totalRows || 0;

  const handleError = useCallback((error: unknown) => {
    setIsLoadingVideo(false);
    setHasError(true);
    console.error('Error loading video:', error);
  }, []);

  const handleLoaded = useCallback(() => {
    setIsLoadingVideo(false);
  }, []);

  useEffect(() => {
    let timeoutId: number;

    const initializePlayer = async () => {
      if (!containerRef.current || !activeVimeoId) return;

      if (playerRef.current) {
        playerRef.current.destroy();
      }

      try {
        const numericVimeoId = isNaN(Number(activeVimeoId)) ? activeVimeoId : Number(activeVimeoId);

        playerRef.current = new Player(containerRef.current, {
          id: numericVimeoId as any,
          responsive: true,
          controls: true,
        });

        playerRef.current.on("error", handleError);
        playerRef.current.on("loaded", handleLoaded);

        timeoutId = window.setTimeout(() => {
          setIsLoadingVideo(false);
        }, 10000);
      } catch (error) {
        handleError(error);
      }
    };

    initializePlayer();

    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (error) {
          console.error('Error destroying player:', error);
        }
        playerRef.current = null;
      }
    };
  }, [activeVimeoId, handleError, handleLoaded]);

  if (resourceLoading) {
    return (
      <div className="container mx-auto p-6 max-w-5xl space-y-6 mt-20">
        <Skeleton className="h-10 w-2/3 mx-auto" />
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!resource && !vimeoIdFromQuery) {
    return (
      <div className="mt-20">
        <EmptyState
          type="error"
          title="Recording not found"
          description="The video lecture you are looking for does not exist or has been removed."
        />
      </div>
    );
  }

  return (
    <div className='relative container mx-auto mt-20 grid grid-cols-1 lg:grid-cols-3 gap-8'>
      {/* left side container for video player */}
      <div className="lg:col-span-2 space-y-8 lg:border-r lg:pr-8">
        {/* Header Info */}
        <div className="flex flex-col items-start justify-start gap-4">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {resource?.title || 'Video Lecture'}
          </h1>
          <div className="flex items-center justify-start gap-6 text-sm text-muted-foreground">
            {resource?.createdAt && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>{new Date(resource.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
              </div>
            )}
            {resource?.duration && (
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                <span>{resource.duration}</span>
              </div>
            )}
          </div>
        </div>

        {/* Video Player */}
        <div
          className="relative bg-black rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10"
          style={{ aspectRatio: '16/9' }}
        >
          {activeVimeoId ? (
            <>
              {isLoadingVideo && !hasError && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/50">
                  <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              {hasError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/80 text-white p-6 text-center">
                  <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Failed to load video</h3>
                  <p className="text-sm text-muted-foreground max-w-md">
                    There was an error loading the video recording. Please ensure you have access to this resource.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-6 border-white/20 hover:bg-white/10 text-white"
                    onClick={() => window.location.reload()}
                  >
                    Try Refreshing
                  </Button>
                </div>
              )}
              <div ref={containerRef} className="absolute inset-0" />
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground space-y-4">
              <PlayCircle className="h-16 w-16 opacity-20" />
              <p>No video source found for this resource</p>
            </div>
          )}
        </div>

        {/* Description Card */}
        {resource?.description && (
          <div className="py-6 border-t">
            <h3 className="text-xl font-bold mb-4">About this Lecture</h3>
            <p className="text-muted-foreground leading-relaxed text-lg whitespace-pre-wrap">
              {resource.description}
            </p>
          </div>
        )}

        {/* Notes Section */}
        <div className="py-6 border-t">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <FileText className="h-7 w-7 text-primary" />
            Class Resources
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notesLoading ? (
              Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
            ) : classNotes && classNotes.length > 0 ? (
              classNotes.map((note) => (
                <a
                  key={note.id}
                  href={note.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-5 rounded-2xl border bg-card hover:bg-accent hover:border-primary/30 transition-all group"
                >
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="h-12 w-12 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                      <FileText className="h-6 w-6 text-red-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{note.title}</p>
                      <p className="text-xs text-muted-foreground font-medium">PDF Document</p>
                    </div>
                  </div>
                  <Download className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </a>
              ))
            ) : (
              <p className="text-sm text-muted-foreground italic col-span-2">No additional resources available for this class.</p>
            )}
          </div>
        </div>
      </div>

      {/* list the classes that batches */}
      <div className="col-span-1 space-y-6  border-2 h-[800px] rounded-2xl flex flex-col max-h-[calc(100vh-12rem)] sticky top-20">
        <div className="flex items-center justify-between bg-accent/30 p-4 border-b border-accent">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Batch Lectures
          </h2>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="px-3 py-1 font-bold">
              {totalRecordings}
            </Badge>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setRecordingPage(p => Math.max(1, p - 1))}
                  disabled={recordingPage === 1 || batchRecordingsLoading}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-[10px] font-bold text-muted-foreground w-12 text-center">
                  {recordingPage} / {totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setRecordingPage(p => Math.min(totalPages, p + 1))}
                  disabled={recordingPage === totalPages || batchRecordingsLoading}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className='h-[700px] sticky top-20 px-2 overflow-hidden '>
          <ScrollArea className="flex-1 pr-2 h-full">
            <div className="space-y-4">
              {batchRecordingsLoading ? (
                Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)
              ) : batchRecordings?.map((item) => (
                <Link
                  key={item.id}
                  to={`/resources/lecture/${item.id}`}
                  className={cn(
                    "flex gap-4 p-1 rounded-2xl transition-all group border-2",
                    item.id === resourceId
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
                    {item.id === resourceId && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center text-primary backdrop-blur-[1px]">
                        <PlayCircle className="h-10 w-10 animate-pulse" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-between py-1 min-w-0">
                    <h4 className={cn(
                      "text-sm font-bold line-clamp-2 leading-tight group-hover:text-primary transition-colors",
                      item.id === resourceId ? "text-primary" : "text-foreground"
                    )}>
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-semibold mt-2">
                      <span className="flex items-center gap-1.5 shrink-0 bg-accent/20 px-2 py-0.5 rounded-full">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      </span>
                      {item.id !== resourceId && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />}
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

export default ResourceLecturePage;