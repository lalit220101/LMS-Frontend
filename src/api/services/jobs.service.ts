import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Job, JobApplication, JobFilters } from '@/types';

// Type for backend job data
interface BackendJob {
  Id: string;
  CompanyName: string;
  CompanyURL?: string;
  CompanyLogoURL?: string;
  JobApplyURL?: string;
  JobName: string;
  JobType: string;
  JobDescription: string;
  RequiredSkills?: string;
  RequiredExperience?: string;
  Salary?: string;
  CreatedDate: string;
  ExpiryDate?: string;
  Active: boolean;
  Deleted: boolean;
  EasyApply: boolean;
  Location: string;
  Category?: string;
}

// Helper function to transform backend job data to frontend format
const transformJobData = (backendJob: BackendJob): Job => {
  return {
    id: backendJob.Id,
    title: backendJob.JobName,
    company: backendJob.CompanyName,
    companyUrl: backendJob.CompanyURL,
    companyLogo: backendJob.CompanyLogoURL,
    applyUrl: backendJob.JobApplyURL,
    location: backendJob.Location,
    type: backendJob.JobType.toLowerCase() as Job['type'],
    description: backendJob.JobDescription,
    category: backendJob.Category,
    salary: backendJob.Salary,
    experience: backendJob.RequiredExperience,
    status: backendJob.Active ? 'open' : 'closed',
    postedAt: backendJob.CreatedDate,
    expiryDate: backendJob.ExpiryDate,
    isEasyApply: backendJob.EasyApply,
    active: backendJob.Active,
    deleted: backendJob.Deleted,
    updatedAt: backendJob.CreatedDate, // Using CreatedDate as updatedAt since no separate field
  };
};

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export const jobsService = {
  // GET /Organisation/Jobs/ - All jobs
  async getJobs(filters?: JobFilters): Promise<Job[]> {
    const response = await apiClient.get(API_ENDPOINTS.JOBS.LIST, { params: filters });
    // Transform the backend data to match frontend interface
    return response.data.map(transformJobData);
  },

  /**
   * Fetch available filter options for jobs (job types, locations, categories)
   */
  async getJobFilters(): Promise<{ jobTypes: string[]; locations: string[]; categories: string[] }>{
    // Call the three backend endpoints in parallel and merge results.
    const [typesRes, locRes, catRes] = await Promise.all([
      apiClient.get(API_ENDPOINTS.JOBS.FILTER_TYPES),
      apiClient.get(API_ENDPOINTS.JOBS.FILTER_LOCATIONS),
      apiClient.get(API_ENDPOINTS.JOBS.FILTER_CATEGORIES),
    ]);

    return {
      jobTypes: (typesRes.data?.jobTypes as string[]) || [],
      locations: (locRes.data?.locations as string[]) || [],
      categories: (catRes.data?.categories as string[]) || [],
    };
  },

  async getJobDetails(id: string | number): Promise<Job> {
    // Since there might not be a separate details endpoint, fetch from the list and filter by ID
    const allJobs = await this.getJobs();
    const job = allJobs.find(job => job.id === id);
    
    if (!job) {
      throw new Error('Job not found');
    }
    
    return job;
  },

  // POST /Customer/Jobs/AppliedJobs/
  async applyForJob(jobId: number, data: { resumeUrl: string; coverLetter?: string }): Promise<ApiResponse<JobApplication>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.JOBS.APPLY, [{
      CustId: custId,
      JobId: jobId,
      ResumeUrl: data.resumeUrl,
      CoverLetter: data.coverLetter,
    }]);
    return response.data;
  },

  // GET /Customer/Jobs/AppliedJobs/:CustId?page=1&pageSize=10
  async getAppliedJobs(params?: { page?: number; pageSize?: number }): Promise<ApiResponse<JobApplication[]>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.JOBS.APPLIED(custId), { params });
    return response.data;
  },
};
