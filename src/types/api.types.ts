// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  payload?: T;
  errorMessage?: string;
  errorCode?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalRows: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export type RequestMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';
