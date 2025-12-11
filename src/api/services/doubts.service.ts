import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Doubt, DoubtMessage, CreateDoubtData } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export const doubtsService = {
  // GET /Customer/Doubts/:CustId
  async getDoubts(params?: { status?: string; page?: number }): Promise<ApiResponse<Doubt[]>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.DOUBTS.LIST(custId), { params });
    return response.data;
  },

  async getDoubtDetails(id: string | number): Promise<ApiResponse<Doubt>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.DOUBTS.DETAILS(custId, id));
    return response.data;
  },

  // POST /Customer/Doubts/:CustId
  async createDoubt(data: CreateDoubtData): Promise<ApiResponse<Doubt>> {
    const custId = getCustId();
    const formData = new FormData();
    
    // Backend expects payload as array
    const payload = {
      Title: data.title,
      Description: data.description,
      BatchId: data.batchId,
      CourseId: data.courseId,
      ClassId: data.classId,
      Priority: data.priority || 'MEDIUM',
    };
    
    formData.append('payload', JSON.stringify([payload]));
    
    if (data.attachments) {
      data.attachments.forEach((file) => {
        formData.append('Attachments', file);
      });
    }

    const response = await apiClient.post(API_ENDPOINTS.DOUBTS.CREATE(custId), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async sendMessage(
    doubtId: number,
    message: string,
    attachments?: File[]
  ): Promise<ApiResponse<DoubtMessage>> {
    const custId = getCustId();
    const formData = new FormData();
    
    // Backend expects payload as array
    const payload = {
      DoubtId: doubtId,
      Message: message,
    };
    
    formData.append('payload', JSON.stringify([payload]));
    
    if (attachments) {
      attachments.forEach((file) => {
        formData.append('Attachments', file);
      });
    }

    const response = await apiClient.post(`${API_ENDPOINTS.DOUBTS.LIST(custId)}/message`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
