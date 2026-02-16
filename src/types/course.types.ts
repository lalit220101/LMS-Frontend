export interface Tax {
    Id: string;
    Percentage?: string;
    Name?: string;
}

export interface Discount {
    Id: string;
    Type?: 'amount' | 'percentage';
    Value?: string;
    Name?: string;
}

export interface Course {
    Id: string;
    Title: string;
    Image?: string;
    Brief?: string;
    Eligibility?: string;
    WhoCanDoThis?: string;
    isFree: boolean;
    taxes?: Tax[];
    discounts?: Discount[];
    finalPrice: number;
    // Only for enrolled courses
    enrollmentDate?: string;
    batchId?: string;
    batchTitle?: string;
}

export interface EnrolledBatch {
    // Batch info
    Id: string;
    batchName: string;
    startDate: string;
    endDate?: string;
    isActive: boolean;
    isFree: boolean;

    // Enrollment info
    enrollmentDate: string;
    paymentStatus: string;
    completionStatus: string;

    // Course info (embedded)
    courseId: string;
    courseTitle: string;
    courseImage?: string;
    courseBrief?: string;
    courseEligibility?: string;

    // Pricing
    finalPrice: number;
    taxes?: Tax[];
    discounts?: Discount[];
}

export interface CoursesResponse {
    courses: Course[];
    totalCount: number;
    page?: number;
    limit?: number;
}

export interface BatchesResponse {
    batches: EnrolledBatch[];
    totalCount: number;
}

// Enriched enrollment from backend with batch and course details
export interface EnrichedEnrollment {
    // Enrollment info
    Id: string;
    CustId: string | number;
    BatchId: string;
    EnrollmentDate: string;
    PaymentStatus: string;
    CompletionStatus: string;
    TotalAmount: number;
    AmountPaid: number;
    AmountDue: number;
    Active: boolean;
    CompletionDate?: string | null;

    // Batch details
    batch: {
        Id: string;
        Batch: string;
        StartDate: string;
        EndDate?: string;
        Active: boolean;
        IsFree: boolean;
        Image?: string; // Add batch image field
    } | null;

    // Course details
    course: {
        Id: string;
        Title: string;
        Image?: string;
        Brief?: string;
        Eligibility?: string;
        FinalPrice: number;
        Taxes?: Tax[];
        Discounts?: Discount[];
    } | null;
}
