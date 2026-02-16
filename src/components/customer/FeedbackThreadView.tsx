import { useState, useRef, useEffect } from 'react';
import { formatDistanceToNow, format } from 'date-fns';
import { useFeedbackThread, useAddReply } from '@/hooks/useFeedback';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ArrowLeft, Send, Loader2, User, Headset } from 'lucide-react';
import type { FeedbackReply } from '@/types/feedback.types';

interface FeedbackThreadViewProps {
    feedbackId: string;
    onBack?: () => void;
}

const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
        OPEN: 'bg-blue-500/10 text-blue-500',
        IN_PROGRESS: 'bg-yellow-500/10 text-yellow-500',
        RESOLVED: 'bg-green-500/10 text-green-500',
        CLOSED: 'bg-gray-500/10 text-gray-500',
    };
    return colors[status] || colors.OPEN;
};

const ReplyMessage = ({ reply }: { reply: FeedbackReply }) => {
    const isStudent = reply.SenderType === 'STUDENT';

    return (
        <div className={cn('flex gap-3', isStudent ? 'flex-row-reverse' : 'flex-row')}>
            <div className={cn(
                'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                isStudent ? 'bg-primary/10 text-primary' : 'bg-muted'
            )}>
                {isStudent ? <User className="h-4 w-4" /> : <Headset className="h-4 w-4" />}
            </div>
            <div className={cn('flex flex-col gap-1 max-w-[75%]', isStudent ? 'items-end' : 'items-start')}>
                <div className={cn(
                    'rounded-lg px-4 py-2',
                    isStudent ? 'bg-primary text-primary-foreground' : 'bg-muted'
                )}>
                    <p className="text-sm whitespace-pre-wrap wrap-break-word">{reply.Message}</p>
                </div>
                <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(reply.CreatedAt), { addSuffix: true })}
                </span>
            </div>
        </div>
    );
};

export const FeedbackThreadView = ({ feedbackId, onBack }: FeedbackThreadViewProps) => {
    const [replyMessage, setReplyMessage] = useState('');
    const scrollRef = useRef<HTMLDivElement>(null);

    const { data: feedback, isLoading, error } = useFeedbackThread(feedbackId);
    const addReply = useAddReply();

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [feedback?.replies]);

    const handleSendReply = async () => {
        if (!replyMessage.trim()) return;

        try {
            await addReply.mutateAsync({
                feedbackId,
                message: replyMessage.trim(),
            });
            setReplyMessage('');
        } catch (error) {
            console.error('Failed to send reply:', error);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !feedback) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <p className="text-sm text-destructive">Failed to load feedback thread</p>
                <Button variant="outline" onClick={onBack} className="mt-4">
                    Go Back
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="pb-4 border-b">
                <Button variant="ghost" size="sm" onClick={onBack} className="mb-3">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to List
                </Button>

                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className={getStatusColor(feedback.Status)}>
                            {feedback.Status.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                            Created {format(new Date(feedback.CreatedAt), 'PPp')}
                        </span>
                    </div>
                    {feedback.Title && (
                        <h3 className="font-semibold">{feedback.Title}</h3>
                    )}
                </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 py-4" ref={scrollRef}>
                <div className="space-y-4 pr-4">
                    {feedback.replies && feedback.replies.length > 0 ? (
                        feedback.replies.map((reply) => (
                            <ReplyMessage key={reply.Id} reply={reply} />
                        ))
                    ) : (
                        <div className="text-center text-sm text-muted-foreground py-8">
                            No messages yet
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Reply Input */}
            <div className="pt-4 border-t">
                <div className="flex gap-2">
                    <Textarea
                        placeholder="Type your message..."
                        value={replyMessage}
                        onChange={(e) => setReplyMessage(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendReply();
                            }
                        }}
                        className="min-h-[60px] max-h-[120px] resize-none"
                        disabled={addReply.isPending}
                    />
                    <Button
                        onClick={handleSendReply}
                        disabled={!replyMessage.trim() || addReply.isPending}
                        size="icon"
                        className="h-[60px] w-[60px]"
                    >
                        {addReply.isPending ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <Send className="h-5 w-5" />
                        )}
                    </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                    Press Enter to send, Shift+Enter for new line
                </p>
            </div>
        </div>
    );
};
