import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Assignment, AssignmentFilters, AssignmentSubmission, AssignmentStatus } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

// Type for backend assignment data
interface BackendAssignment {
  Id: string;
  AssignmentId: string;
  CustId: string;
  Deleted: boolean;
  Active: boolean;
  Topic: string;
  Module: string;
  DueDate: string;
  Status: string;
  AssignmentLink: string;
  SubmittedDate: string | null;
}

// Helper function to transform backend assignment data to frontend format
const transformAssignmentData = (backendAssignment: BackendAssignment): Assignment => {
  return {
    id: backendAssignment.AssignmentId, // Use AssignmentId (UUID string) as id
    title: backendAssignment.Topic,
    description: backendAssignment.Module || '',
    batchId: 0, // TODO: Get from backend when available
    batchName: 'Batch Name', // TODO: Get from backend when available
    courseId: 0, // TODO: Get from backend when available
    courseName: 'Course Name', // TODO: Get from backend when available
    dueDate: backendAssignment.DueDate,
    maxMarks: 100, // TODO: Get from backend when available
    status: backendAssignment.Status.toLowerCase() as AssignmentStatus,
    submittedAt: backendAssignment.SubmittedDate || undefined,
    assignmentLink: backendAssignment.AssignmentLink || undefined,
    createdAt: backendAssignment.DueDate, // TODO: Get actual createdAt when available
    updatedAt: backendAssignment.DueDate, // TODO: Get actual updatedAt when available
  };
};

export const assignmentsService = {
  // GET /Customer/SearchAssignments/:CustId?page=1&pageSize=10&BatchId=...
  async getAssignments(filters?: AssignmentFilters): Promise<Assignment[]> {
    const custId = getCustId();
    
    // Transform frontend filters to backend format
    const backendFilters = filters ? {
      ...filters,
      Status: filters.status ? filters.status.toUpperCase() : undefined,
      status: undefined, // Remove frontend status field
    } : undefined;
    
    const response = await apiClient.get(API_ENDPOINTS.ASSIGNMENTS.LIST(custId), { params: backendFilters });
    return response.data.map(transformAssignmentData);
  },

  // Paginated version - uses backend sorting and pagination
  async getAssignmentsPaginated(
    page: number = 1,
    pageSize: number = 10,
    filters?: AssignmentFilters & { 
      sortBy?: 'title' | 'createdAt' | 'dueDate';
      sortOrder?: 'asc' | 'desc';
    }
  ): Promise<{ data: Assignment[]; total: number }> {
    const custId = getCustId();
    
    // Transform frontend filters to backend format
    const backendFilters: Record<string, unknown> = {
      page,
      pagesize: pageSize,
      ...(filters?.batchId && { BatchId: filters.batchId }),
      ...(filters?.status && { Status: filters.status.toUpperCase() }),
      ...(filters?.sortBy && { sortBy: filters.sortBy }),
      ...(filters?.sortOrder && { sortOrder: filters.sortOrder }),
    };
    
    const response = await apiClient.get(API_ENDPOINTS.ASSIGNMENTS.LIST(custId), { 
      params: backendFilters 
    });
    
    const totalRows = response.headers['x-total-rows'];
    const total = totalRows ? parseInt(totalRows, 10) : response.data.length;
    
    return {
      data: response.data.map(transformAssignmentData),
      total,
    };
  },

  async getAssignmentDetails(id: string | number): Promise<Assignment> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.ASSIGNMENTS.DETAILS(custId, id));
    return transformAssignmentData(response.data);
  },

  // POST /Customer/Assignments/:CustId
  async submitAssignment(
    assignmentId: string,
    data: { content?: string; files?: File[] }
  ): Promise<ApiResponse<AssignmentSubmission>> {
    const custId = getCustId();
    const formData = new FormData();
    
    // Backend expects data in array format in request body
    const payload = {
      AssignmentId: assignmentId,
      Content: data.content || '',
    };
    
    formData.append('payload', JSON.stringify([payload]));
    
    if (data.files) {
      data.files.forEach((file) => {
        formData.append('AssignmentLink', file);
      });
    }

    console.log('Frontend submitAssignment - Sending data:', {
      url: API_ENDPOINTS.ASSIGNMENTS.SUBMIT(custId),
      assignmentId,
      custId,
      payload,
      hasFiles: !!data.files,
      fileCount: data.files?.length || 0,
    });

    const response = await apiClient.post(API_ENDPOINTS.ASSIGNMENTS.SUBMIT(custId), formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
