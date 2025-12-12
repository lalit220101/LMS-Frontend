// Assignment Related Types
export type AssignmentStatus = 'pending' | 'submitted' | 'approved' | 'overdue' | 'graded';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  batchId: number;
  batchName: string;
  courseId: number;
  courseName: string;
  classId?: number;
  className?: string;
  dueDate: string;
  maxMarks: number;
  status: AssignmentStatus;
  submittedAt?: string;
  obtainedMarks?: number;
  feedback?: string;
  attachments?: AssignmentAttachment[];
  assignmentLink?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentAttachment {
  id: number;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
}

export interface AssignmentSubmission {
  id: number;
  assignmentId: number;
  customerId: number;
  content?: string;
  attachments: AssignmentAttachment[];
  submittedAt: string;
  obtainedMarks?: number;
  feedback?: string;
  gradedAt?: string;
  gradedBy?: number;
}

export interface AssignmentFilters {
  batchId?: string;
  courseId?: string;
  status?: AssignmentStatus;
  startDate?: string;
  endDate?: string;
}
