import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Video, FileText, Play, Clock, Calendar, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PageHeader, EmptyState, useFeatureToast } from '@/components/common';
import { PaginationControls } from '@/components/ui/pagination';
import { resourcesService } from '@/api';
import type { Resource } from '@/api';
import { useBatchStore } from '@/store';
import { ROUTES, generateRoute } from '@/routes';

type SortBy = 'createdAt' | 'title';
type SortOrder = 'asc' | 'desc';

const PAGE_SIZE = 12;

const ResourcesPage = () => {
  const navigate = useNavigate();
  const { selectedBatchId, batches, loadBatches } = useBatchStore();
  const [activeTab, setActiveTab] = useState<'recordings' | 'notes'>('recordings');
  const { showToast } = useFeatureToast();

  // Pagination and sorting state for recordings
  const [recordingsPage, setRecordingsPage] = useState(1);
  const [recordingsSortBy, setRecordingsSortBy] = useState<SortBy>('createdAt');
  const [recordingsSortOrder, setRecordingsSortOrder] = useState<SortOrder>('desc');

  // Pagination and sorting state for notes
  const [notesPage, setNotesPage] = useState(1);
  const [notesSortBy, setNotesSortBy] = useState<SortBy>('createdAt');
  const [notesSortOrder, setNotesSortOrder] = useState<SortOrder>('desc');

  // Find the selected batch object
  const selectedBatch = batches.find(b => b.batchId === selectedBatchId) || null;

  // Load batches if not already loaded
  useEffect(() => {
    if (batches.length === 0) {
      loadBatches();
    }
  }, [batches.length, loadBatches]);

  // Show feature toast on page load
  useEffect(() => {
    if (selectedBatchId) {
      const timer = setTimeout(() => {
        showToast({
          title: 'Access Resources from Classes',
          description: 'You can now open class recordings, notes, and files directly from the Classes page.',
          ctaText: 'Check it out',
          ctaRoute: ROUTES.CUSTOMER.CLASSES,
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [selectedBatchId, showToast]);

  const { data: recordingsData, isLoading: recordingsLoading } = useQuery({
    queryKey: ['recordings', selectedBatchId, recordingsPage, recordingsSortBy, recordingsSortOrder],
    queryFn: async () => {
      if (!selectedBatchId) return { data: [], totalRows: 0, page: 1, pageSize: PAGE_SIZE, totalPages: 1 };
      return resourcesService.getRecordingsPaginated({
        BatchId: selectedBatchId,
        page: recordingsPage,
        pagesize: PAGE_SIZE,
        sortBy: recordingsSortBy,
        sortOrder: recordingsSortOrder,
      });
    },
    enabled: !!selectedBatchId,
  });

  const { data: notesData, isLoading: notesLoading } = useQuery({
    queryKey: ['notes', selectedBatchId, notesPage, notesSortBy, notesSortOrder],
    queryFn: async () => {
      if (!selectedBatchId) return { data: [], totalRows: 0, page: 1, pageSize: PAGE_SIZE, totalPages: 1 };
      return resourcesService.getNotesPaginated({
        BatchId: selectedBatchId,
        page: notesPage,
        pagesize: PAGE_SIZE,
        sortBy: notesSortBy,
        sortOrder: notesSortOrder,
      });
    },
    enabled: !!selectedBatchId,
  });

  // Extract data from paginated responses
  const recordings = recordingsData?.data || [];
  const recordingsTotalPages = recordingsData?.totalPages || 1;
  const recordingsTotalRows = recordingsData?.totalRows || 0;

  const notes = notesData?.data || [];
  const notesTotalPages = notesData?.totalPages || 1;
  const notesTotalRows = notesData?.totalRows || 0;

  const isLoading = recordingsLoading || notesLoading;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Toggle sort order handler
  const toggleRecordingsSort = (field: SortBy) => {
    if (recordingsSortBy === field) {
      setRecordingsSortOrder(recordingsSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setRecordingsSortBy(field);
      setRecordingsSortOrder('desc');
    }
    setRecordingsPage(1); // Reset to first page when sorting changes
  };

  const toggleNotesSort = (field: SortBy) => {
    if (notesSortBy === field) {
      setNotesSortOrder(notesSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setNotesSortBy(field);
      setNotesSortOrder('desc');
    }
    setNotesPage(1); // Reset to first page when sorting changes
  };

  const getSortIcon = (field: SortBy, currentSortBy: SortBy, currentSortOrder: SortOrder) => {
    if (currentSortBy !== field) return <ArrowUpDown className="h-4 w-4" />;
    return currentSortOrder === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  const handleResourceClick = async (resource: Resource) => {
    // Navigate to the integrated lecture page with the raw resource ID
    if (resource.type === 'recording') {
      navigate(generateRoute(ROUTES.CUSTOMER.RESOURCE_LECTURE, { resourceId: resource.id }));
      return;
    }

    // For notes or other direct uploads, navigate to detail page
    navigate(generateRoute(ROUTES.CUSTOMER.RESOURCE_DETAIL, { resourceId: resource.id }), {
      state: { resource, type: resource.type },
    });
  };

  // Show loading if batches are not loaded yet
  if (batches.length === 0) {
    return (
      <div className="space-y-6 mt-10">
        <PageHeader
          title="Resources"
          description="Access your class recordings and notes"
        />
        <div className="flex items-center justify-center py-12">
          <Skeleton className="h-8 w-48" />
        </div>
      </div>
    );
  }

  if (!selectedBatchId) {
    return (
      <div className="space-y-6 mt-10">
        <PageHeader
          title="Resources"
          description="Access your class recordings and notes"
        />
        <EmptyState
          icon={<Video className="h-8 w-8" />}
          title="No Batch Selected"
          description="Please select a batch from the dropdown to view resources"
        />
      </div>
    );
  } if (isLoading) {
    return (
      <div className="space-y-6 mt-10">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-20">
      <PageHeader
        title="Resources"
        description={`Access recordings and notes for ${selectedBatch?.batchName || 'your batch'}`}
      />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'recordings' | 'notes')}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="recordings" className="flex items-center gap-2">
            <Video className="h-4 w-4" />
            Recordings ({recordingsTotalRows})
          </TabsTrigger>
          <TabsTrigger value="notes" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Notes ({notesTotalRows})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recordings" className="mt-6">
          {/* Sorting controls */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {recordings.length} of {recordingsTotalRows} recordings
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {getSortIcon(recordingsSortBy, recordingsSortBy, recordingsSortOrder)}
                  Sort by {recordingsSortBy === 'createdAt' ? 'Date' : 'Title'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toggleRecordingsSort('createdAt')}>
                  {getSortIcon('createdAt', recordingsSortBy, recordingsSortOrder)}
                  <span className="ml-2">Date</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleRecordingsSort('title')}>
                  {getSortIcon('title', recordingsSortBy, recordingsSortOrder)}
                  <span className="ml-2">Title</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {recordings && recordings.length > 0 ? (
            <>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {recordings.map((recording, index) => (
                  <motion.div
                    key={`recording-${recording.id ?? index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className="hover:shadow-md transition-shadow cursor-pointer p-0 h-full overflow-hidden"
                      onClick={() => handleResourceClick(recording)}
                    >
                      {/* Thumbnail */}
                      <div className="relative aspect-video bg-muted">
                        {recording.thumbnailUrl ? (
                          <img
                            src={recording.thumbnailUrl}
                            alt={recording.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/10 to-primary/5">
                            <Video className="h-12 w-12 text-primary/50" />
                          </div>
                        )}
                        {/* Play overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 hover:opacity-100 transition-opacity">
                          <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center">
                            <Play className="h-6 w-6 text-primary-foreground ml-1" />
                          </div>
                        </div>
                        {/* Duration badge */}
                        {recording.duration && (
                          <Badge className="absolute bottom-2 right-2 bg-black/70 text-white">
                            {recording.duration}
                          </Badge>
                        )}
                      </div>

                      <CardContent className="p-4">
                        <h3 className="font-semibold text-lg line-clamp-2 mb-2">
                          {recording.title}
                        </h3>
                        {recording.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {recording.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(recording.createdAt)}</span>
                          </div>
                          {recording.duration && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{recording.duration}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>

              {/* Pagination for recordings */}
              {recordingsTotalPages > 1 && (
                <div className="mt-8">
                  <PaginationControls
                    currentPage={recordingsPage}
                    totalPages={recordingsTotalPages}
                    onPageChange={setRecordingsPage}
                  />
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={<Video className="h-8 w-8" />}
              title="No recordings available"
              description="Recordings will appear here after your classes are completed"
            />
          )}
        </TabsContent>

        <TabsContent value="notes" className="mt-6">
          {/* Sorting controls */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {notes.length} of {notesTotalRows} notes
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {getSortIcon(notesSortBy, notesSortBy, notesSortOrder)}
                  Sort by {notesSortBy === 'createdAt' ? 'Date' : 'Title'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toggleNotesSort('createdAt')}>
                  {getSortIcon('createdAt', notesSortBy, notesSortOrder)}
                  <span className="ml-2">Date</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleNotesSort('title')}>
                  {getSortIcon('title', notesSortBy, notesSortOrder)}
                  <span className="ml-2">Title</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {notes && notes.length > 0 ? (
            <>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {notes.map((note, index) => (
                  <motion.div
                    key={`note-${note.id ?? index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className="hover:shadow-md transition-shadow cursor-pointer h-full p-0"
                      onClick={() => handleResourceClick(note)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <FileText className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg line-clamp-2 mb-1">
                              {note.title}
                            </h3>
                            {note.fileType && (
                              <Badge variant="secondary" className="mb-2">
                                {note.fileType.toUpperCase()}
                              </Badge>
                            )}
                            {note.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                {note.description}
                              </p>
                            )}
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(note.createdAt)}</span>
                            </div>
                          </div>
                        </div>


                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>

              {/* Pagination for notes */}
              {notesTotalPages > 1 && (
                <div className="mt-8">
                  <PaginationControls
                    currentPage={notesPage}
                    totalPages={notesTotalPages}
                    onPageChange={setNotesPage}
                  />
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={<FileText className="h-8 w-8" />}
              title="No notes available"
              description="Notes will appear here when your mentor uploads them"
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ResourcesPage;
