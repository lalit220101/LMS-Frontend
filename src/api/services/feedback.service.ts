import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type {
    Feedback,
    FeedbackWithReplies,
    CreateFeedbackPayload,
    CreateReplyPayload,
    UpdateStatusPayload,
} from '@/types/feedback.types';

// Helper to get custId from auth store
const getCustId = (): number => {
    const { customer } = useAuthStore.getState();
    const custId = customer?.custId;
    if (!custId) {
        throw new Error('Customer ID not found');
    }
    return custId;
};

export const feedbackService = {
    // GET /Customer/Feedbacks - List all feedbacks for current customer
    async getFeedbacks(params?: {
        Category?: string;
        Status?: string;
        search?: string;
        page?: number;
    }): Promise<Feedback[]> {
        const custId = getCustId();
        const response = await apiClient.get(API_ENDPOINTS.FEEDBACKS.LIST, {
            params: { CustId: custId, ...params },
        });
        // Backend returns array directly in data field, or wrapped in payload
        const data = response.data?.payload || response.data;
        return Array.isArray(data) ? data : [];
    },

    // GET /Customer/Feedbacks/:Id - Get single feedback with replies
    async getFeedbackThread(feedbackId: string): Promise<FeedbackWithReplies> {
        const response = await apiClient.get(API_ENDPOINTS.FEEDBACKS.DETAILS(feedbackId));
        // Backend returns data directly in data field, or wrapped in payload
        const data = response.data?.payload || response.data;
        if (!data || typeof data !== 'object') {
            throw new Error('Feedback not found');
        }
        return data as FeedbackWithReplies;
    },

    // POST /Customer/Feedbacks - Create new feedback
    async createFeedback(data: Omit<CreateFeedbackPayload, 'CustId'>): Promise<Feedback> {
        const custId = getCustId();

        const payload = {
            CustId: custId,
            Title: data.Title,
            Message: data.Message,
            Category: data.Category,
            Severity: data.Severity,
            Rating: data.Rating,
        };

        const response = await apiClient.post(API_ENDPOINTS.FEEDBACKS.CREATE, [payload]);
        // Backend returns data directly in data field, or wrapped in payload
        const responseData = response.data?.payload || response.data;
        if (!responseData || typeof responseData !== 'object') {
            throw new Error('Failed to create feedback');
        }
        return responseData as Feedback;
    },

    // POST /Customer/Feedbacks/:FeedbackId/Replies - Add reply to feedback thread
    async addReply(
        feedbackId: string,
        message: string
    ): Promise<FeedbackWithReplies> {
        const custId = getCustId();

        const payload: CreateReplyPayload = {
            senderType: 'STUDENT',
            custId: custId,
            message: message,
        };

        const response = await apiClient.post(
            API_ENDPOINTS.FEEDBACKS.REPLIES(feedbackId),
            [payload]
        );
        // Backend returns data directly in data field, or wrapped in payload
        const responseData = response.data?.payload || response.data;
        if (!responseData || typeof responseData !== 'object') {
            throw new Error('Failed to add reply');
        }
        return responseData as FeedbackWithReplies;
    },

    // PATCH /Customer/Feedbacks/:Id/Status - Update feedback status (admin/mentor only)
    async updateStatus(
        feedbackId: string,
        status: UpdateStatusPayload['status']
    ): Promise<Feedback> {
        const payload: UpdateStatusPayload = { status };

        const response = await apiClient.patch(
            API_ENDPOINTS.FEEDBACKS.STATUS(feedbackId),
            [payload]
        );
        // Backend returns data directly in data field, or wrapped in payload
        const responseData = response.data?.payload || response.data;
        if (!responseData || typeof responseData !== 'object') {
            throw new Error('Failed to update status');
        }
        return responseData as Feedback;
    },
};
