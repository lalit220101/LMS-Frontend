// Doubt Related Types
export type DoubtStatus = 'pending' | 'in-progress' | 'resolved' | 'closed';

export interface Doubt {
  id: number;
  customerId: number;
  customerName: string;
  title: string;
  description: string;
  batchId?: number;
  batchName?: string;
  courseId?: number;
  courseName?: string;
  classId?: number;
  className?: string;
  assignedMentorId?: number;
  assignedMentorName?: string;
  status: DoubtStatus;
  priority: 'low' | 'medium' | 'high';
  attachments?: DoubtAttachment[];
  messages?: DoubtMessage[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface DoubtAttachment {
  id: number;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  fileType: string;
}

export interface DoubtMessage {
  id: number;
  doubtId: number;
  senderId: number;
  senderName: string;
  senderRole: 'customer' | 'mentor';
  message: string;
  attachments?: DoubtAttachment[];
  createdAt: string;
}

export interface CreateDoubtData {
  title: string;
  description: string;
  batchId?: number;
  courseId?: number;
  classId?: number;
  priority?: 'low' | 'medium' | 'high';
  attachments?: File[];
}
