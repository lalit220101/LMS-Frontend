import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { PageHeader, EmptyState } from '@/components/common';
import { doubtsService } from '@/api';
import { ROUTES } from '@/routes';

const DoubtDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [reply, setReply] = useState('');

  const { data: doubt, isLoading } = useQuery({
    queryKey: ['doubt', id],
    queryFn: async () => {
      const response = await doubtsService.getDoubtDetails(id!);
      return response.payload;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (!doubt) {
    return (
      <EmptyState
        type="error"
        title="Doubt not found"
        description="The doubt you're looking for doesn't exist"
      />
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to={ROUTES.CUSTOMER.DOUBTS}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Doubts
        </Link>
      </Button>

      <PageHeader title={doubt.title}>
        <Badge variant={doubt.status === 'resolved' ? 'default' : 'secondary'}>
          {doubt.status}
        </Badge>
      </PageHeader>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground whitespace-pre-wrap">
              {doubt.description}
            </p>
            <p className="text-xs text-muted-foreground mt-4">
              Asked on {new Date(doubt.createdAt).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Messages Section */}
      <div className="space-y-4">
        <h3 className="font-semibold">Messages</h3>
        {doubt.messages && doubt.messages.length > 0 ? (
          doubt.messages.map((message) => (
            <Card key={message.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <MessageCircle className="h-5 w-5 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm font-medium">{message.senderName}</p>
                    <p className="text-muted-foreground">{message.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(message.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-muted-foreground text-sm">No messages yet</p>
        )}
      </div>

      {/* Reply Form */}
      {doubt.status !== 'resolved' && (
        <div className="space-y-4">
          <h3 className="font-semibold">Add a Reply</h3>
          <Textarea
            placeholder="Type your reply..."
            value={reply}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setReply(e.target.value)}
            rows={4}
          />
          <Button disabled={!reply.trim()}>
            <Send className="mr-2 h-4 w-4" />
            Send Reply
          </Button>
        </div>
      )}
    </div>
  );
};

export default DoubtDetailPage;
