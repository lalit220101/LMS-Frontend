import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Certificate } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export const certificatesService = {
  // GET /Customer/Certificates/:CustId
  async getCertificates(): Promise<ApiResponse<Certificate[]>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CERTIFICATES.LIST(custId));
    return response.data;
  },

  async getCertificateDetails(id: string | number): Promise<ApiResponse<Certificate>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CERTIFICATES.DETAILS(custId, id));
    return response.data;
  },
};
