import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';

// Backend response types
interface BackendRecording {
  Id: string;
  BatchId: string;
  ClassId?: string;
  Topic: string;
  Description?: string;
  VideoURL?: string;
  ThumbnailURL?: string;
  Duration?: string;
  VimeoReference?: string;
  Active: boolean;
  Deleted: boolean;
  CreatedDate: string;
}

interface BackendNote {
  Id: string;
  BatchId: string;
  ClassId?: string;
  Topic: string;
  Description?: string;
  NotesURL?: string;
  ThumbnailURL?: string;
  FileType?: string;
  Active: boolean;
  Deleted: boolean;
  CreatedDate: string;
}

// Frontend types
export interface Resource {
  id: string;
  batchId: string;
  classId?: string;
  title: string;
  description?: string;
  type: 'recording' | 'note';
  url: string;
  thumbnailUrl?: string;
  duration?: string;
  fileType?: string;
  active: boolean;
  createdAt: string;
}

export interface ResourceFilters {
  Id?: string;
  BatchId?: string;
  ClassId?: string;
  Active?: boolean;
  page?: number;
  pagesize?: number;
  sortBy?: 'createdAt' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResources {
  data: Resource[];
  totalRows: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Transform functions
const transformRecording = (backend: BackendRecording): Resource => ({
  id: backend.Id,
  batchId: backend.BatchId,
  classId: backend.ClassId,
  title: backend.Topic,
  description: backend.Description,
  type: 'recording',
  url: backend.VimeoReference || backend.VideoURL || '',
  thumbnailUrl: backend.ThumbnailURL,
  duration: backend.Duration,
  active: backend.Active,
  createdAt: backend.CreatedDate,
});

const transformNote = (backend: BackendNote): Resource => ({
  id: backend.Id,
  batchId: backend.BatchId,
  classId: backend.ClassId,
  title: backend.Topic,
  description: backend.Description,
  type: 'note',
  url: backend.NotesURL || '',
  thumbnailUrl: backend.ThumbnailURL,
  fileType: backend.FileType,
  active: backend.Active,
  createdAt: backend.CreatedDate,
});

export const resourcesService = {
  // GET /Organisation/ClassRecordings/{batchId}?Active=true&page=1&pagesize=10
  async getRecordings(filters: ResourceFilters): Promise<Resource[]> {
    const url = filters.BatchId
      ? `${API_ENDPOINTS.ORGANISATION.RECORDINGS}/${filters.BatchId}`
      : API_ENDPOINTS.ORGANISATION.RECORDINGS;

    const response = await apiClient.get(url, {
      params: {
        Id: filters.Id,
        ClassId: filters.ClassId,
        Active: filters.Active ?? true,
        page: filters.page ?? 1,
        pagesize: filters.pagesize ?? 10,
      },
    });

    // Backend sometimes returns { data: [...] } or [...] directly
    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data.map(transformRecording) : [];
  },

  // GET /Organisation/ClassRecordings/{batchId} with pagination info
  async getRecordingsPaginated(filters: ResourceFilters): Promise<PaginatedResources> {
    const page = filters.page ?? 1;
    const pageSize = filters.pagesize ?? 10;

    const url = filters.BatchId
      ? `${API_ENDPOINTS.ORGANISATION.RECORDINGS}/${filters.BatchId}`
      : API_ENDPOINTS.ORGANISATION.RECORDINGS;

    const response = await apiClient.get(url, {
      params: {
        Id: filters.Id,
        ClassId: filters.ClassId,
        Active: filters.Active ?? true,
        page,
        pagesize: pageSize,
        // Send sort params to backend
        ...(filters.sortBy && {
          sortBy: filters.sortBy === 'createdAt' ? 'createdAt' : 'title',
          sortOrder: filters.sortOrder ?? 'desc',
        }),
      },
    });

    // Get total rows from header
    const totalRows = parseInt(response.headers?.['x-total-rows'] || '0', 10);

    // Backend sometimes returns { data: [...] } or [...] directly
    const rawData = response.data?.data || response.data || [];
    const data = Array.isArray(rawData) ? rawData.map(transformRecording) : [];

    return {
      data,
      totalRows,
      page,
      pageSize,
      totalPages: Math.ceil(totalRows / pageSize) || 1,
    };
  },

  // GET /Organisation/ClassNotes/?BatchId=xxx&Active=true&page=1&pagesize=10
  async getNotes(filters: ResourceFilters): Promise<Resource[]> {
    const response = await apiClient.get(API_ENDPOINTS.ORGANISATION.NOTES, {
      params: {
        Id: filters.Id,
        BatchId: filters.BatchId,
        ClassId: filters.ClassId,
        Active: filters.Active ?? true,
        page: filters.page ?? 1,
        pagesize: filters.pagesize ?? 10,
      },
    });

    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data.map(transformNote) : [];
  },

  // GET /Organisation/ClassNotes/?BatchId=xxx&Active=true&page=1&pagesize=10 - with pagination info
  async getNotesPaginated(filters: ResourceFilters): Promise<PaginatedResources> {
    const page = filters.page ?? 1;
    const pageSize = filters.pagesize ?? 10;

    const response = await apiClient.get(API_ENDPOINTS.ORGANISATION.NOTES, {
      params: {
        Id: filters.Id,
        BatchId: filters.BatchId,
        ClassId: filters.ClassId,
        Active: filters.Active ?? true,
        page,
        pagesize: pageSize,
        // Send sort params to backend
        ...(filters.sortBy && {
          sortBy: filters.sortBy === 'createdAt' ? 'createdAt' : 'title',
          sortOrder: filters.sortOrder ?? 'desc',
        }),
      },
    });

    // Get total rows from header
    const totalRows = parseInt(response.headers?.['x-total-rows'] || '0', 10);

    // Backend sometimes returns { data: [...] } or [...] directly
    const rawData = response.data?.data || response.data || [];
    const data = Array.isArray(rawData) ? rawData.map(transformNote) : [];

    return {
      data,
      totalRows,
      page,
      pageSize,
      totalPages: Math.ceil(totalRows / pageSize) || 1,
    };
  },

  // Get all resources (both recordings and notes)
  async getAllResources(filters: ResourceFilters): Promise<{ recordings: Resource[]; notes: Resource[] }> {
    const [recordings, notes] = await Promise.all([
      this.getRecordings(filters),
      this.getNotes(filters),
    ]);
    return { recordings, notes };
  },

  // Get a specific recording by ID
  async getRecordingById(id: string): Promise<Resource | null> {
    const recordings = await this.getRecordings({ Id: id, page: 1, pagesize: 1 });
    return recordings[0] || null;
  },

  // Get a specific note by ID
  async getNoteById(id: string): Promise<Resource | null> {
    const notes = await this.getNotes({ Id: id, page: 1, pagesize: 1 });
    return notes[0] || null;
  },
};
