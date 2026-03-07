import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { AttendanceStats, Customer, DashboardStats, Enrollment } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export const customerService = {
  // GET /Customer/Details/:CustId
  async getProfile(): Promise<ApiResponse<Customer>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.DETAILS(custId));
    return response.data;
  },

  // PATCH /Customer/Details/:CustId
  async updateProfile(data: Partial<Customer>): Promise<ApiResponse<Customer>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.patch(API_ENDPOINTS.CUSTOMER.DETAILS(custId), [data]);
    return response.data;
  },

  // GET /Customer/DashboardDetails/:CustId
  async getDashboardStats(): Promise<DashboardStats[]> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.DASHBOARD(custId));
    return response.data;
  },

  // GET /Customer/Universities/:CustId
  async getUniversityEnrollments(): Promise<any[]> {
    const custId = getCustId();
    // Backend returns the array directly in response.data, not wrapped in payload
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.UNIVERSITIES(custId));
    return response.data as any[];
  },

  async getEnrollments(): Promise<ApiResponse<Enrollment[]>> {
    const response = await apiClient.get(API_ENDPOINTS.ENROLLMENTS.LIST);
    return response.data;
  },

  // POST /Customer/ProfilePicture/:CustId
  async uploadProfilePicture(file: File): Promise<ApiResponse<{ url: string }>> {
    const custId = getCustId();
    const formData = new FormData();

    // Backend expects payload as array (even empty for file uploads)
    formData.append('payload', JSON.stringify([{}]));
    formData.append('ProfilePicture', file);

    const response = await apiClient.post(API_ENDPOINTS.CUSTOMER.PROFILE_PICTURE(custId), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // GET /Customer/ProfilePicture/:CustId
  async getProfilePicture(): Promise<ApiResponse<{ url: string }>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.PROFILE_PICTURE(custId));
    return response.data;
  },
  // GET /Customer/Attendance/:CustId
  async getAttendance(batchId?: string | null): Promise<AttendanceStats> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.ATTENDANCE(custId), {
      params: batchId ? { BatchId: batchId } : {},
    });
    return response.data;
  },
};
