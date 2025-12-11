import { useState } from 'react';
import { useEffect } from 'react';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Video, FileText, Play, Clock, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader, EmptyState } from '@/components/common';
import { resourcesService } from '@/api';
import type { Resource } from '@/api';
import { useBatchStore } from '@/store';
import { ROUTES, generateRoute } from '@/routes';

const ResourcesPage = () => {
  const navigate = useNavigate();
  const { selectedBatchId, batches, loadBatches } = useBatchStore();
  const [activeTab, setActiveTab] = useState<'recordings' | 'notes'>('recordings');

  // Find the selected batch object
  const selectedBatch = batches.find(b => b.batchId === selectedBatchId) || null;

  // Load batches if not already loaded
  useEffect(() => {
    if (batches.length === 0) {
      loadBatches();
    }
  }, [batches.length, loadBatches]);

  const { data: recordings, isLoading: recordingsLoading } = useQuery({
    queryKey: ['recordings', selectedBatchId],
    queryFn: async () => {
      if (!selectedBatchId) return [];
      return resourcesService.getRecordings({
        BatchId: selectedBatchId,
        page: 1,
        pagesize: 20,
      });
    },
    enabled: !!selectedBatchId,
  });

  const { data: notes, isLoading: notesLoading } = useQuery({
    queryKey: ['notes', selectedBatchId],
    queryFn: async () => {
      if (!selectedBatchId) return [];
      return resourcesService.getNotes({
        BatchId: selectedBatchId,
        page: 1,
        pagesize: 20,
      });
    },
    enabled: !!selectedBatchId,
  });

  const isLoading = recordingsLoading || notesLoading;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleResourceClick = (resource: Resource) => {
    // For recordings with Vimeo references, navigate to lecture page
    if (resource.type === 'recording' && resource.url && resource.url.includes('vimeo')) {
      // Extract Vimeo ID from URL (similar to old frontend logic)
      const vimeoId = resource.url.split('/')[3]; // Assuming URL format like vimeo.com/123456789
      navigate(`${ROUTES.CUSTOMER.RESOURCE_LECTURE}?v=${btoa(vimeoId)}`);
    } else {
      // For notes or direct video uploads, navigate to detail page
      navigate(generateRoute(ROUTES.CUSTOMER.RESOURCE_DETAIL, { resourceId: resource.id }), {
        state: { resource, type: resource.type },
      });
    }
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
  }  if (isLoading) {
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
    <div className="space-y-6 mt-10">
      <PageHeader
        title="Resources"
        description={`Access recordings and notes for ${selectedBatch?.batchName || 'your batch'}`}
      />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'recordings' | 'notes')}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="recordings" className="flex items-center gap-2">
            <Video className="h-4 w-4" />
            Recordings ({recordings?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="notes" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Notes ({notes?.length || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recordings" className="mt-6">
          {recordings && recordings.length > 0 ? (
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
                    className="hover:shadow-md transition-shadow cursor-pointer h-full overflow-hidden"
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
          ) : (
            <EmptyState
              icon={<Video className="h-8 w-8" />}
              title="No recordings available"
              description="Recordings will appear here after your classes are completed"
            />
          )}
        </TabsContent>

        <TabsContent value="notes" className="mt-6">
          {notes && notes.length > 0 ? (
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
                    className="hover:shadow-md transition-shadow cursor-pointer h-full"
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
