import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { Course, CoursesResponse, EnrichedEnrollment } from '@/types/course.types';

export const coursesService = {
    /**
     * Get all available courses from the organization
     */
    getAllCourses: async (params?: {
        page?: number;
        limit?: number;
    }): Promise<CoursesResponse> => {
        const response = await apiClient.get<CoursesResponse>(
            API_ENDPOINTS.ORGANISATION.COURSES,
            { params }
        );
        return response.data;
    },

    /**
     * Get enriched enrollments with batch details
     */
    getMyCourses: async (custId: string | number): Promise<EnrichedEnrollment[]> => {
        console.log(`🌐 [Frontend] Fetching enrollments for customer: ${custId}`);
        const response = await apiClient.get<EnrichedEnrollment[]>(
            `/Customer/Enrollments/${custId}`
        );
        console.log(`📥 [Frontend] Received ${response.data.length} enriched enrollments from backend`);
        console.log(`📊 [Frontend] Enrollment data:`, response.data);
        return response.data;
    },

    /**
     * Get a single course by ID
     */
    getCourseById: async (courseId: string): Promise<Course> => {
        const response = await apiClient.get<Course[]>(
            `${API_ENDPOINTS.ORGANISATION.COURSES}/${courseId}`
        );
        return response.data[0];
    },
};
