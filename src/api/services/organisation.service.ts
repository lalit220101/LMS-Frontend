import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { Course, Batch, OrganisationMentor, InterviewPreparation } from '@/types';

export const organisationService = {
  // Courses
  async getCourses(): Promise<ApiResponse<Course[]>> {
    const response = await apiClient.get(API_ENDPOINTS.ORGANISATION.COURSES);
    return response.data;
  },

  // Batches
  async getBatches(params?: { courseId?: number }): Promise<ApiResponse<Batch[]>> {
    const response = await apiClient.get(API_ENDPOINTS.ORGANISATION.BATCHES, { params });
    return response.data;
  },

  async getBatchDetails(id: number): Promise<ApiResponse<Batch>> {
    const response = await apiClient.get(`${API_ENDPOINTS.ORGANISATION.BATCHES}/${id}`);
    return response.data;
  },

  // Mentors
  async getMentors(): Promise<ApiResponse<OrganisationMentor[]>> {
    const response = await apiClient.get(API_ENDPOINTS.ORGANISATION.MENTORS);
    return response.data;
  },

  async getMentorDetails(id: number): Promise<ApiResponse<OrganisationMentor>> {
    const response = await apiClient.get(`${API_ENDPOINTS.ORGANISATION.MENTORS}/${id}`);
    return response.data;
  },

  // Interview Preparation
  async getInterviewPreps(params?: { category?: string }): Promise<ApiResponse<InterviewPreparation[]>> {
    const response = await apiClient.get(API_ENDPOINTS.INTERVIEW_PREP.LIST, { params });
    return response.data;
  },

  async getInterviewPrepDetails(id: number): Promise<ApiResponse<InterviewPreparation>> {
    const response = await apiClient.get(API_ENDPOINTS.INTERVIEW_PREP.DETAILS(id));
    return response.data;
  },

  // Jobs - moved from jobs service for organisation-level operations
  async getJobs(params?: { page?: number; pageSize?: number }): Promise<ApiResponse<unknown[]>> {
    const response = await apiClient.get(API_ENDPOINTS.JOBS.LIST, { params });
    return response.data;
  },
};
