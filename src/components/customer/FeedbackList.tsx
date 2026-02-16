import { useState } from 'react';
import { useFeedbacks } from '@/hooks/useFeedback';
import { FeedbackCard } from './FeedbackCard';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Search, Loader2, Inbox } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface FeedbackListProps {
    onSelectFeedback?: (feedbackId: string) => void;
}

export const FeedbackList = ({ onSelectFeedback }: FeedbackListProps) => {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<string | undefined>(undefined);
    const [status, setStatus] = useState<string | undefined>(undefined);

    const { data: feedbacks, isLoading, error } = useFeedbacks({
        search: search || undefined,
        Category: category,
        Status: status,
    });

    return (
        <div className="flex flex-col h-full">
            {/* Filters */}
            <div className="space-y-3 pb-4 border-b">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search feedback..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <div className="grid grid-cols-2 gap-2">
                    <Select value={category} onValueChange={(value) => setCategory(value === 'ALL' ? undefined : value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Categories" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Categories</SelectItem>
                            <SelectItem value="BUG">Bug</SelectItem>
                            <SelectItem value="FEATURE_REQUEST">Feature</SelectItem>
                            <SelectItem value="GENERAL">General</SelectItem>
                            <SelectItem value="COMPLAINT">Complaint</SelectItem>
                            <SelectItem value="SUGGESTION">Suggestion</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={status} onValueChange={(value) => setStatus(value === 'ALL' ? undefined : value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="All Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Status</SelectItem>
                            <SelectItem value="OPEN">Open</SelectItem>
                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                            <SelectItem value="RESOLVED">Resolved</SelectItem>
                            <SelectItem value="CLOSED">Closed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* List */}
            <ScrollArea className="flex-1 mt-4">
                {isLoading && (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                )}

                {error && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <p className="text-sm text-destructive">Failed to load feedback</p>
                        <p className="text-xs text-muted-foreground mt-1">
                            {error instanceof Error ? error.message : 'Please try again'}
                        </p>
                    </div>
                )}

                {!isLoading && !error && feedbacks && feedbacks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Inbox className="h-12 w-12 text-muted-foreground mb-3" />
                        <p className="text-sm font-medium">No feedback found</p>
                        <p className="text-xs text-muted-foreground mt-1">
                            {search || category || status
                                ? 'Try adjusting your filters'
                                : 'Submit your first feedback to get started'}
                        </p>
                    </div>
                )}

                {!isLoading && !error && feedbacks && feedbacks.length > 0 && (
                    <div className="space-y-3 pr-4">
                        {feedbacks.map((feedback) => (
                            <FeedbackCard
                                key={feedback.Id}
                                feedback={feedback}
                                onClick={() => onSelectFeedback?.(feedback.Id)}
                            />
                        ))}
                    </div>
                )}
            </ScrollArea>
        </div>
    );
};
