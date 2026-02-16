import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Feedback } from '@/types/feedback.types';
import { MessageSquare, Clock } from 'lucide-react';

interface FeedbackCardProps {
    feedback: Feedback;
    onClick?: () => void;
}

const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
        BUG: 'Bug',
        FEATURE_REQUEST: 'Feature',
        GENERAL: 'General',
        COMPLAINT: 'Complaint',
        SUGGESTION: 'Suggestion',
    };
    return labels[category] || category;
};

const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
        OPEN: 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20',
        IN_PROGRESS: 'bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20',
        RESOLVED: 'bg-green-500/10 text-green-500 hover:bg-green-500/20',
        CLOSED: 'bg-gray-500/10 text-gray-500 hover:bg-gray-500/20',
    };
    return colors[status] || colors.OPEN;
};

const getSeverityColor = (severity?: string) => {
    if (!severity) return '';
    const colors: Record<string, string> = {
        LOW: 'bg-gray-500/10 text-gray-500',
        MEDIUM: 'bg-blue-500/10 text-blue-500',
        HIGH: 'bg-orange-500/10 text-orange-500',
        CRITICAL: 'bg-red-500/10 text-red-500',
    };
    return colors[severity] || '';
};

export const FeedbackCard = ({ feedback, onClick }: FeedbackCardProps) => {
    return (
        <Card
            className={cn(
                'cursor-pointer transition-all hover:shadow-md p-4',
                onClick && 'hover:border-primary'
            )}
            onClick={onClick}
        >
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline" className={getStatusColor(feedback.Status)}>
                                {feedback.Status.replace('_', ' ')}
                            </Badge>
                            <Badge variant="outline">
                                {getCategoryLabel(feedback.Category)}
                            </Badge>
                            {feedback.Severity && (
                                <Badge variant="outline" className={getSeverityColor(feedback.Severity)}>
                                    {feedback.Severity}
                                </Badge>
                            )}
                        </div>
                        {feedback.Title && (
                            <h3 className="font-semibold text-sm line-clamp-1">
                                {feedback.Title}
                            </h3>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pb-4">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {feedback.Message}
                </p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>
                            {formatDistanceToNow(new Date(feedback.CreatedAt), { addSuffix: true })}
                        </span>
                    </div>
                    {feedback.UpdatedAt && feedback.UpdatedAt !== feedback.CreatedAt && (
                        <div className="flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            <span>Updated {formatDistanceToNow(new Date(feedback.UpdatedAt), { addSuffix: true })}</span>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
