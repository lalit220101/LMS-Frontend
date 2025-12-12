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
  BatchId: string;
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
    const response = await apiClient.get(`${API_ENDPOINTS.ORGANISATION.RECORDINGS}/${filters.BatchId}`, {
      params: {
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
    
    const response = await apiClient.get(`${API_ENDPOINTS.ORGANISATION.RECORDINGS}/${filters.BatchId}`, {
      params: {
        Active: filters.Active ?? true,
        page,
        pagesize: pageSize,
      },
    });

    // Get total rows from header
    const totalRows = parseInt(response.headers?.['x-total-rows'] || '0', 10);
    
    // Backend sometimes returns { data: [...] } or [...] directly
    const rawData = response.data?.data || response.data || [];
    const data = Array.isArray(rawData) ? rawData.map(transformRecording) : [];
    
    // Sort data on frontend if sortBy is provided
    if (filters.sortBy) {
      data.sort((a, b) => {
        const aVal = filters.sortBy === 'createdAt' ? new Date(a.createdAt).getTime() : a.title.toLowerCase();
        const bVal = filters.sortBy === 'createdAt' ? new Date(b.createdAt).getTime() : b.title.toLowerCase();
        
        if (filters.sortOrder === 'desc') {
          return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
        }
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      });
    }

    return {
      data,
      totalRows,
      page,
      pageSize,
      totalPages: Math.ceil(totalRows / pageSize) || 1,
    };
  },

  // GET /Organisation/ClassNotes/:BatchId - with query params for filtering
  async getNotes(filters: ResourceFilters): Promise<Resource[]> {
    const response = await apiClient.get(`${API_ENDPOINTS.ORGANISATION.NOTES}/${filters.BatchId}`, {
      params: {
        Active: filters.Active ?? true,
        page: filters.page ?? 1,
        pagesize: filters.pagesize ?? 10,
      },
    });

    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data.map(transformNote) : [];
  },

  // GET /Organisation/ClassNotes/:BatchId - with pagination info
  async getNotesPaginated(filters: ResourceFilters): Promise<PaginatedResources> {
    const page = filters.page ?? 1;
    const pageSize = filters.pagesize ?? 10;
    
    const response = await apiClient.get(`${API_ENDPOINTS.ORGANISATION.NOTES}/${filters.BatchId}`, {
      params: {
        Active: filters.Active ?? true,
        page,
        pagesize: pageSize,
      },
    });

    // Get total rows from header
    const totalRows = parseInt(response.headers?.['x-total-rows'] || '0', 10);
    
    // Backend sometimes returns { data: [...] } or [...] directly
    const rawData = response.data?.data || response.data || [];
    const data = Array.isArray(rawData) ? rawData.map(transformNote) : [];
    
    // Sort data on frontend if sortBy is provided
    if (filters.sortBy) {
      data.sort((a, b) => {
        const aVal = filters.sortBy === 'createdAt' ? new Date(a.createdAt).getTime() : a.title.toLowerCase();
        const bVal = filters.sortBy === 'createdAt' ? new Date(b.createdAt).getTime() : b.title.toLowerCase();
        
        if (filters.sortOrder === 'desc') {
          return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
        }
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      });
    }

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
  async getRecordingById(id: string, batchId: string): Promise<Resource | null> {
    const recordings = await this.getRecordings({ BatchId: batchId, page: 1, pagesize: 100 });
    return recordings.find(r => r.id === id) || null;
  },

  // Get a specific note by ID
  async getNoteById(id: string, batchId: string): Promise<Resource | null> {
    const notes = await this.getNotes({ BatchId: batchId, page: 1, pagesize: 100 });
    return notes.find(n => n.id === id) || null;
  },
};
