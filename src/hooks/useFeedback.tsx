import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feedbackService } from '@/api/services/feedback.service';
import type {
    Feedback,
    FeedbackWithReplies,
    CreateFeedbackPayload,
} from '@/types/feedback.types';
import { toast } from 'sonner';

// Query keys
export const feedbackKeys = {
    all: ['feedbacks'] as const,
    lists: () => [...feedbackKeys.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) => [...feedbackKeys.lists(), filters] as const,
    details: () => [...feedbackKeys.all, 'detail'] as const,
    detail: (id: string) => [...feedbackKeys.details(), id] as const,
};

/**
 * Hook to fetch list of feedbacks with optional filters
 */
export const useFeedbacks = (params?: {
    Category?: string;
    Status?: string;
    search?: string;
}) => {
    return useQuery({
        queryKey: feedbackKeys.list(params),
        queryFn: async () => {
            return await feedbackService.getFeedbacks(params);
        },
    });
};

/**
 * Hook to fetch a single feedback thread with all replies
 */
export const useFeedbackThread = (feedbackId: string | null) => {
    return useQuery({
        queryKey: feedbackKeys.detail(feedbackId || ''),
        queryFn: async () => {
            if (!feedbackId) throw new Error('Feedback ID is required');
            return await feedbackService.getFeedbackThread(feedbackId);
        },
        enabled: !!feedbackId,
    });
};

/**
 * Hook to create new feedback
 */
export const useCreateFeedback = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: Omit<CreateFeedbackPayload, 'CustId'>) => {
            return await feedbackService.createFeedback(data);
        },
        onSuccess: () => {
            // Invalidate and refetch feedbacks list
            queryClient.invalidateQueries({ queryKey: feedbackKeys.lists() });
            toast.success('Feedback submitted', {
                description: 'Your feedback has been successfully submitted. We\'ll get back to you soon!',
            });
        },
        onError: (error: Error) => {
            toast.error('Failed to submit feedback', {
                description: error.message || 'Something went wrong. Please try again.',
            });
        },
    });
};

/**
 * Hook to add a reply to a feedback thread
 */
export const useAddReply = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ feedbackId, message }: { feedbackId: string; message: string }) => {
            return await feedbackService.addReply(feedbackId, message);
        },
        onSuccess: (_, variables) => {
            // Invalidate the specific feedback thread
            queryClient.invalidateQueries({ queryKey: feedbackKeys.detail(variables.feedbackId) });
            // Also invalidate the list to update timestamps
            queryClient.invalidateQueries({ queryKey: feedbackKeys.lists() });
            toast.success('Reply sent', {
                description: 'Your message has been added to the thread.',
            });
        },
        onError: (error: Error) => {
            toast.error('Failed to send reply', {
                description: error.message || 'Something went wrong. Please try again.',
            });
        },
    });
};
