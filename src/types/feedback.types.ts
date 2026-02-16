export interface Feedback {
    Id: string;
    CustId: number;
    Title?: string;
    Message: string;
    Category: string;
    Severity?: string;
    Rating?: number;
    Status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
    ResolvedAt?: string;
    CreatedAt: string;
    UpdatedAt?: string;
    Deleted: boolean;
}

export interface FeedbackReply {
    Id: string;
    FeedbackId: string;
    SenderType: 'STUDENT' | 'SUPPORT' | 'SYSTEM';
    CustId?: number;
    Message: string;
    CreatedAt: string;
    Deleted: boolean;
}

export interface FeedbackWithReplies extends Feedback {
    replies: FeedbackReply[];
}

export interface CreateFeedbackPayload {
    CustId: number;
    Title?: string;
    Message: string;
    Category: string;
    Severity?: string;
    Rating?: number;
}

export interface CreateReplyPayload {
    senderType: 'STUDENT' | 'SUPPORT' | 'SYSTEM';
    custId?: number;
    message: string;
}

export interface UpdateStatusPayload {
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
}

export type FeedbackCategory = 'BUG' | 'FEATURE_REQUEST' | 'GENERAL' | 'COMPLAINT' | 'SUGGESTION';
export type FeedbackSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
