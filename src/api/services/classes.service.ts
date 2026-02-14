import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Class, ClassDetails, ClassFilters, ClassNote, CaseStudy, Recording, ClassStatus } from '@/types';

// Type for backend class data
interface BackendClass {
  Id: string;
  BatchId: string;
  Topic: string;
  Description?: string;
  ZoomClassId?: string;
  ZoomClassURL?: string;
  ClassStartDateTime: string;
  ClassEndDateTime: string;
  IsInteractiveClass: boolean;
  ImageUrl?: string;
  Status: string;
  Active: boolean;
  Deleted: boolean;
  Recording?: {
    Id: string;
    VimeoReference: string;
    ThumbnailURL?: string;
  } | null;
}

// Helper function to transform backend class data to frontend format
const transformClassData = (backendClass: BackendClass): Class => {
  const startDate = new Date(backendClass.ClassStartDateTime);
  const endDate = new Date(backendClass.ClassEndDateTime);
  const durationMs = endDate.getTime() - startDate.getTime();
  const durationMinutes = Math.round(durationMs / (1000 * 60));
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  const duration = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  const transformed = {
    id: backendClass.Id,
    title: backendClass.Topic,
    description: backendClass.Description,
    mentorId: 0, // TODO: Get from backend when available
    mentorName: 'Mentor Name', // TODO: Get from backend when available
    batchId: backendClass.BatchId,
    batchName: 'Batch Name', // TODO: Get from backend when available
    courseId: 0, // TODO: Get from backend when available
    courseName: 'Course Name', // TODO: Get from backend when available
    scheduledAt: backendClass.ClassStartDateTime,
    date: startDate.toISOString(),
    time: startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    duration,
    durationMinutes,
    status: backendClass.Status as ClassStatus,
    isInteractive: backendClass.IsInteractiveClass,
    meetingUrl: backendClass.ZoomClassURL,
    recordingId: backendClass.Recording?.Id,
    recordingUrl: backendClass.Recording?.Id
      ? `/resources/lecture/${backendClass.Recording.Id}`
      : undefined,
    hasRecording: !!backendClass.Recording,
    thumbnailUrl: backendClass.ImageUrl,
    createdAt: backendClass.ClassStartDateTime, // TODO: Get actual createdAt when available
    updatedAt: backendClass.ClassStartDateTime, // TODO: Get actual updatedAt when available
  };

  return transformed;
};

// Helper to get custId from auth store

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export interface ClassesResponse {
  data: Class[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const classesService = {
  // GET /Customer/Classes/v2/:CustId?Status=COMPLETED
  async getClasses(filters?: ClassFilters): Promise<ClassesResponse> {
    const custId = getCustId();

    // Build query parameters manually to preserve case
    const queryParams = new URLSearchParams();
    if (filters?.Status) queryParams.set('Status', filters.Status);
    if (filters?.Deleted !== undefined) queryParams.set('Deleted', filters.Deleted.toString());
    if (filters?.batchId) queryParams.set('BatchId', filters.batchId);
    if (filters?.courseId) queryParams.set('CourseId', filters.courseId);
    if (filters?.mentorId) queryParams.set('MentorId', filters.mentorId);
    if (filters?.startDate) queryParams.set('StartDate', filters.startDate);
    if (filters?.endDate) queryParams.set('EndDate', filters.endDate);
    if (filters?.page !== undefined) queryParams.set('page', filters.page.toString());
    if (filters?.pageSize !== undefined) queryParams.set('pageSize', filters.pageSize.toString());

    const url = queryParams.toString()
      ? `${API_ENDPOINTS.CLASSES.LIST(custId)}?${queryParams.toString()}`
      : API_ENDPOINTS.CLASSES.LIST(custId);

    const response = await apiClient.get(url);
    return {
      ...response.data,
      data: response.data.data.map(transformClassData),
    };
  },

  // Paginated version with backend sorting support
  async getClassesPaginated(
    page: number = 1,
    pageSize: number = 10,
    filters?: ClassFilters & {
      sortBy?: 'title' | 'createdAt' | 'startDate';
      sortOrder?: 'asc' | 'desc';
    }
  ): Promise<{ data: Class[]; total: number }> {
    const custId = getCustId();

    // Build query parameters with sorting
    const queryParams = new URLSearchParams();
    queryParams.set('page', page.toString());
    queryParams.set('pagesize', pageSize.toString());

    if (filters?.Status) queryParams.set('Status', filters.Status);
    if (filters?.Deleted !== undefined) queryParams.set('Deleted', filters.Deleted.toString());
    if (filters?.batchId) queryParams.set('BatchId', filters.batchId);
    if (filters?.sortBy) queryParams.set('sortBy', filters.sortBy);
    if (filters?.sortOrder) queryParams.set('sortOrder', filters.sortOrder);

    const url = `${API_ENDPOINTS.CLASSES.LIST(custId)}?${queryParams.toString()}`;

    const response = await apiClient.get(url);

    const totalRows = response.headers['x-total-rows'];
    const total = totalRows ? parseInt(totalRows, 10) : response.data.data?.length || 0;

    return {
      data: (response.data.data || []).map(transformClassData),
      total,
    };
  },

  async getClassDetails(id: string | number): Promise<ApiResponse<ClassDetails>> {
    // Since there's no separate details endpoint, fetch from the list and filter by ID
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.LIST(custId));

    // Find the class with the matching ID
    const classData = response.data.data.find((cls: BackendClass) => cls.Id === id);

    if (!classData) {
      throw new Error('Class not found');
    }

    // Transform the backend data to frontend format
    const transformedClass = transformClassData(classData);

    return {
      success: true,
      payload: transformedClass as unknown as ClassDetails, // Cast since Class and ClassDetails should be compatible
    };
  },

  // GET /Organisation/ClassRecordings?BatchId=...&page=1&pageSize=10
  async getRecordings(params: { BatchId: string; page?: number; pageSize?: number }): Promise<ApiResponse<Recording[]>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.RECORDINGS, { params });
    return response.data;
  },

  // GET /Organisation/ClassNotes?BatchId=...&page=1&pageSize=10
  async getNotes(params: { BatchId: string; page?: number; pageSize?: number }): Promise<ApiResponse<ClassNote[]>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.NOTES, { params });
    return response.data;
  },

  async getCaseStudy(classId: string | number): Promise<ApiResponse<CaseStudy>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.CASE_STUDY, {
      params: { classId },
    });
    return response.data;
  },

  /**
   * Fetch classes for a date range (calendar view). Returns simplified items: id, topic, startDateTime (ISO), status
   */
  async getClassesForMonth(startIso: string, endIso: string, batchId?: string): Promise<Array<{
    id: string;
    topic: string;
    startDateTime: string;
    status: string;
    recording?: { id: string; vimeoReference: string } | null;
  }>> {
    const custId = getCustId();
    const params: Record<string, string> = {
      StartDate: startIso,
      EndDate: endIso,
    };
    if (batchId) params.BatchId = batchId;

    const url = `${API_ENDPOINTS.CLASSES.CALENDAR(custId)}?${new URLSearchParams(params).toString()}`;
    const response = await apiClient.get(url);
    return response.data as Array<{ id: string; topic: string; startDateTime: string; status: string }>;
  },

  /**
   * Fetch batch progress: total classes, completed classes, upcoming classes
   */
  async getBatchProgress(batchId: string): Promise<{ totalClasses: number; completedClasses: number; upcomingClasses: number }> {
    const custId = getCustId();
    const params = new URLSearchParams({ BatchId: batchId });
    const url = `${API_ENDPOINTS.CLASSES.PROGRESS(custId)}?${params.toString()}`;
    const response = await apiClient.get(url);
    return response.data as { totalClasses: number; completedClasses: number; upcomingClasses: number };
  },
};
