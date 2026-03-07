// Customer Related Types
import type { AuthSource, UniversityContext } from './auth.types';

export interface Customer {
  id: number;
  custId: number;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email: string;
  phone: string;
  profilePicture?: string;
  designation?: string;
  dob?: string;
  gender?: string;
  resume?: string;
  coverLetter?: string;
  portfolio?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  yearOfExperience?: number;
  expectedSalary?: number;
  noticePeriod?: number;
  currentCompany?: string;
  skills?: string;
  education?: string;
  yearOfPassing?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  authSource?: AuthSource;
  universityContext?: UniversityContext;
}

export interface CustomerStatus {
  enrolledCourses: number;
  completedClasses: number;
  pendingAssignments: number;
  upcomingClasses: number;
  walletBalance: number;
  coins: number;
}

export interface DashboardStats {
  batches: Array<{
    batchId: string;
    batchName: string;
    course: string;
    startDateTime: string;
    upcomingClasses: Array<{
      id: string;
      topic: string;
      startDateTime: string;
      endDateTime: string;
      isInteractive: boolean;
      description: string;
      metaInfo: {
        zoomClassId: string;
        zoomClassJoiningLink: string;
      };
    }>;
  }>;
  totalClasses: number;
  classesAttended: number;
  submittedAssignments: number;
  approvedAssignments: number;
  totalAssignments: number;
}

export interface Enrollment {
  id: number;
  courseId: number;
  courseName: string;
  batchId: number;
  batchName: string;
  enrolledAt: string;
  expiresAt?: string;
  progress: number;
  status: 'active' | 'expired' | 'completed';
}
export interface AttendanceStats {
  totalClasses: number;
  present: number;
  absent: number;
  attendancePercentage: number;
}
