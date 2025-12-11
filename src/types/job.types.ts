// Job Types
export type JobType = 'fulltime' | 'part-time' | 'internship' | 'freelance' | 'contract';
export type JobStatus = 'open' | 'closed' | 'paused';
export type ApplicationStatus = 'applied' | 'shortlisted' | 'rejected' | 'hired' | 'withdrawn';

export interface Job {
  id: string; // Changed from number to string to match API
  title: string;
  company: string;
  companyUrl?: string;
  companyLogo?: string;
  applyUrl?: string;
  location: string;
  type: JobType;
  description: string;
  category?: string;
  salary?: string;
  salaryMin?: number;
  salaryMax?: number;
  requirements?: string[];
  skills?: string[];
  experience?: string;
  status: JobStatus;
  applicationDeadline?: string;
  postedAt: string;
  expiryDate?: string;
  isEasyApply?: boolean;
  active: boolean;
  deleted: boolean;
  updatedAt: string;
}

export interface JobApplication {
  id: number;
  jobId: number;
  job: Job;
  customerId: number;
  resumeUrl: string;
  coverLetter?: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface JobFilters {
  type?: JobType;
  location?: string;
  skills?: string[];
  salaryMin?: number;
  salaryMax?: number;
  experience?: string;
  page?: number;
  pageSize?: number;
}
