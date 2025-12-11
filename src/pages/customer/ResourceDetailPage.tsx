import { useMemo } from 'react';
import { motion } from 'motion/react';
import { useParams, useLocation, Link } from 'react-router-dom';
import {
  Video, FileText, ArrowLeft, Calendar, Clock,
  Download, ExternalLink, Play
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/common';
import { ROUTES } from '@/routes';
import type { Resource } from '@/api';

const ResourceDetailPage = () => {
  useParams<{ resourceId: string }>();
  const location = useLocation();

  // Get resource from location state (passed from ResourcesPage)
  const resource = useMemo(() => {
    if (location.state?.resource) {
      return location.state.resource as Resource;
    }
    return null;
  }, [location.state]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!resource) {
    return (
      <EmptyState
        type="error"
        title="Resource not found"
        description="The resource you're looking for doesn't exist or has been removed"
        action={{ label: 'Go back to resources', onClick: () => history.back() }}
      />
    );
  }

  const isRecording = resource.type === 'recording';

  // Helper function to check if URL is from Vimeo
  const isVimeoUrl = (url: string) => {
    return url.includes('vimeo.com') || url.includes('player.vimeo.com');
  };

  // Helper function to get Vimeo embed URL
  const getVimeoEmbedUrl = (url: string) => {
    // Extract video ID from various Vimeo URL formats
    const vimeoRegex = /(?:vimeo\.com\/)(?:.*#|.*\/videos\/|.*\/|channels\/.*\/|groups\/.*\/videos\/|album\/.*\/video\/|video\/)?([0-9]+)(?:$|\/|\?)/;
    const match = url.match(vimeoRegex);
    if (match && match[1]) {
      return `https://player.vimeo.com/video/${match[1]}?badge=0&autopause=0&player_id=0&app_id=58479`;
    }
    return url; // fallback to original URL
  };

  const renderVideoContent = () => {
    if (!resource.url) {
      return (
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center">
            <Video className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Video not available</p>
          </div>
        </div>
      );
    }

    if (isVimeoUrl(resource.url)) {
      // Vimeo embed
      const embedUrl = getVimeoEmbedUrl(resource.url);
      return (
        <iframe
          src={embedUrl}
          className="w-full h-full border-0"
          title={resource.title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      );
    } else {
      // Regular video player
      return (
        <video
          src={resource.url}
          controls
          className="w-full h-full"
          poster={resource.thumbnailUrl}
        >
          Your browser does not support the video tag.
        </video>
      );
    }
  };

  const renderEmbeddedContent = () => {
    if (!resource.url) {
      return (
        <div className="border rounded-lg p-8 bg-muted/50 min-h-[300px] flex items-center justify-center">
          <div className="text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Document not available</p>
          </div>
        </div>
      );
    }

    const fileType = resource.fileType?.toLowerCase();
    const isImage = fileType && ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(fileType);
    const isPDF = fileType === 'pdf';

    if (isImage) {
      return (
        <div className="border rounded-lg overflow-hidden bg-muted/50">
          <img
            src={resource.url}
            alt={resource.title}
            className="w-full h-auto max-h-[800px] object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling!.classList.remove('hidden');
            }}
          />
          <div className="hidden p-8 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Failed to load image</p>
          </div>
        </div>
      );
    }

    if (isPDF) {
      return (
        <div className="border rounded-lg overflow-hidden bg-muted/50">
          <iframe
            src={resource.url}
            className="w-full h-[800px] border-0"
            title={resource.title}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling!.classList.remove('hidden');
            }}
          />
          <div className="hidden p-8 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Failed to load PDF</p>
          </div>
        </div>
      );
    }

    // For other file types, try iframe embedding
    return (
      <div className="border rounded-lg overflow-hidden bg-muted/50">
        <iframe
          src={resource.url}
          className="w-full h-[800px] border-0"
          title={resource.title}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling!.classList.remove('hidden');
          }}
        />
        <div className="hidden p-8 text-center">
          <FileText className="h-16 w-16 text-primary mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">{resource.title}</h3>
          {resource.fileType && (
            <Badge variant="secondary" className="mb-4">
              {resource.fileType.toUpperCase()}
            </Badge>
          )}
          <p className="text-muted-foreground mb-6">
            This file type cannot be previewed directly. Click below to open or download.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" asChild>
        <Link to={ROUTES.CUSTOMER.RESOURCES}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Resources
        </Link>
      </Button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                isRecording ? 'bg-red-500/10' : 'bg-blue-500/10'
              }`}>
                {isRecording ? (
                  <Video className="h-5 w-5 text-red-500" />
                ) : (
                  <FileText className="h-5 w-5 text-blue-500" />
                )}
              </div>
              <Badge variant={isRecording ? 'destructive' : 'default'}>
                {isRecording ? 'Recording' : 'Note'}
              </Badge>
            </div>
            <h1 className="text-2xl font-bold mb-2">{resource.title}</h1>
            {resource.description && (
              <p className="text-muted-foreground">{resource.description}</p>
            )}
          </div>
        </div>

        {/* Meta Information */}
        <div className="flex flex-wrap gap-4">
          <Card className="flex-1 min-w-[200px]">
            <CardContent className="p-4 flex items-center gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Added On</p>
                <p className="font-medium">{formatDate(resource.createdAt)}</p>
              </div>
            </CardContent>
          </Card>

          {isRecording && resource.duration && (
            <Card className="flex-1 min-w-[200px]">
              <CardContent className="p-4 flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">{resource.duration}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {isRecording && resource.url && (
            <Card className="flex-1 min-w-[200px]">
              <CardContent className="p-4 flex items-center gap-3">
                <Video className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Source</p>
                  <p className="font-medium">{isVimeoUrl(resource.url) ? 'Vimeo' : 'Direct Upload'}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {!isRecording && resource.fileType && (
            <Card className="flex-1 min-w-[200px]">
              <CardContent className="p-4 flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">File Type</p>
                  <p className="font-medium">{resource.fileType.toUpperCase()}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Content */}
        {isRecording ? (
          <Card>
            <CardHeader>
              <CardTitle>Video Recording</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Video Player */}
              <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                {renderVideoContent()}
              </div>

              {/* Actions */}
              <div className="mt-6 flex flex-wrap gap-3">
                {resource.url && (
                  <>
                    <Button onClick={() => window.open(resource.url, '_blank')}>
                      <Play className="h-4 w-4 mr-2" />
                      {isVimeoUrl(resource.url) ? 'Watch on Vimeo' : 'Watch in New Tab'}
                    </Button>
                    {!isVimeoUrl(resource.url) && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = resource.url;
                          link.download = resource.title;
                          link.click();
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Video
                      </Button>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Document</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Embedded Document */}
              {renderEmbeddedContent()}

              {/* Actions */}
              <div className="mt-6 flex flex-wrap gap-3">
                {resource.url && (
                  <>
                    <Button onClick={() => window.open(resource.url, '_blank')}>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open Document
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = resource.url;
                        link.download = resource.title;
                        link.click();
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
};

export default ResourceDetailPage;
