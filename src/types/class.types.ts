// Class Related Types
export type ClassStatus = 'UPCOMING' | 'COMPLETED' | 'JOIN';

export interface Class {
  id: string;
  title: string;
  description?: string;
  mentorId: number;
  mentorName: string;
  batchId: string;
  batchName: string;
  courseId: number;
  courseName: string;
  scheduledAt: string;
  date: string;
  time: string;
  duration: string;
  durationMinutes: number;
  status: ClassStatus;
  isInteractive: boolean;
  meetingUrl?: string;
  recordingId?: string;
  recordingUrl?: string;
  hasRecording?: boolean;
  thumbnailUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassDetails extends Class {
  notes?: ClassNote[];
  caseStudy?: CaseStudy;
  recordings?: Recording[];
  attendance?: ClassAttendance;
}

export interface ClassNote {
  id: number;
  classId: number;
  title: string;
  content: string;
  fileUrl?: string;
  createdAt: string;
}

export interface CaseStudy {
  id: number;
  classId: number;
  title: string;
  content: string;
  fileUrl?: string;
  createdAt: string;
}

export interface Recording {
  id: number;
  classId: number;
  title: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: string;
  createdAt: string;
}

export interface ClassAttendance {
  classId: number;
  attended: boolean;
  joinedAt?: string;
  leftAt?: string;
  duration?: number;
}

export interface ClassFilters {
  batchId?: string;
  courseId?: string;
  Status?: ClassStatus;
  mentorId?: string;
  startDate?: string;
  endDate?: string;
  Deleted?: boolean;
  page?: number;
  pageSize?: number;
}
