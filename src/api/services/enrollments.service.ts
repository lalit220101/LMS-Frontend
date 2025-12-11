import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Enrollment } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export interface FreeEnrollmentData {
  CourseId: string | number;
  BatchId: string | number;
}

export const enrollmentsService = {
  async getEnrollments(): Promise<ApiResponse<Enrollment[]>> {
    const response = await apiClient.get(API_ENDPOINTS.ENROLLMENTS.LIST);
    return response.data;
  },

  // POST /Customer/FreeEnrollment/
  async freeEnrollment(data: FreeEnrollmentData): Promise<ApiResponse<Enrollment>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.ENROLLMENTS.FREE, [{
      CustId: custId,
      ...data,
    }]);
    return response.data;
  },
};
