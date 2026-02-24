import axios, { AxiosError } from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { generateRequestSignature } from '@/utils/generateRequestSignature';
import { getAuthCookie } from '@/utils/cookies';

// API Configuration
// Use relative path /api for Vite proxy in development
// The proxy will forward to VITE_API_URL
const API_BASE_URL = import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL;
const API_ACTUAL_URL = import.meta.env.VITE_API_URL || 'https://localhost:8008';
const API_KEY = import.meta.env.VITE_API_KEY || '';
const API_SECRET = import.meta.env.VITE_API_SECRET || '';

// Debug flag for logging
const DEBUG_API = import.meta.env.DEV;

// Console log helper for API calls
const logApiRequest = (method: string, url: string, data?: unknown) => {
  if (DEBUG_API) {
    console.log('🚀 API Request:', {
      method: method.toUpperCase(),
      url,
      data,
      timestamp: new Date().toISOString(),
    });
  }
};

const logApiResponse = (method: string, url: string, response: AxiosResponse) => {
  if (DEBUG_API) {
    console.log('✅ API Response:', {
      method: method.toUpperCase(),
      url,
      status: response.status,
      data: response.data,
      timestamp: new Date().toISOString(),
    });
  }
};

const logApiError = (method: string, url: string, error: AxiosError) => {
  if (DEBUG_API) {
    console.error('❌ API Error:', {
      method: method.toUpperCase(),
      url,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data,
      timestamp: new Date().toISOString(),
    });
  }
};

// Create Axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - adds authentication and signature
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Log the request
    logApiRequest(config.method || 'GET', config.url || '', config.data);

    // Get token from cookies
    const authToken = await getAuthCookie('AUTH_TOKEN');

    // Don't add Authorization header for /auth/customer endpoint (it provides the token)
    const isAuthEndpoint = config.url?.includes('/auth/customer');

    if (authToken && !isAuthEndpoint) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }

    // Generate request signature for API authentication
    // Use the actual API URL for signature generation (not the proxy path)
    if (API_KEY && API_SECRET) {
      const nounce = new Date().toISOString();
      const method = config.method?.toUpperCase() || 'GET';
      // Build the actual URL the backend will see (without /api prefix)
      const actualPath = config.url || '';

      // Build full URL including query parameters for signature
      let fullUrl = `${API_ACTUAL_URL}${actualPath}`;
      if (config.params) {
        const url = new URL(fullUrl);
        Object.entries(config.params).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            url.searchParams.set(key, String(value));
          }
        });
        fullUrl = url.toString();
      }

      const authorization = (authToken && !isAuthEndpoint) ? authToken : '';

      try {
        const signature = await generateRequestSignature({
          method,
          url: fullUrl,
          nounce,
          authorization,
          apiSecret: API_SECRET,
        });

        config.headers['x-api-key'] = API_KEY;
        config.headers['x-nounce'] = nounce;
        config.headers['x-signature'] = signature;

        if (DEBUG_API) {
          console.log('🔐 Request Signature Details:', {
            method,
            url: fullUrl,
            nounce,
            authorization: authorization ? 'Bearer ***' : '',
            signature: signature.substring(0, 20) + '...',
            headers: {
              'x-api-key': API_KEY.substring(0, 8) + '...',
              'x-nounce': nounce,
              'x-signature': signature.substring(0, 20) + '...',
            },
          });
        }
      } catch (error) {
        console.error('Failed to generate request signature:', error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    // Log successful response
    logApiResponse(response.config.method || 'GET', response.config.url || '', response);
    return response;
  },
  async (error: AxiosError) => {
    // Log error response
    logApiError(error.config?.method || 'GET', error.config?.url || '', error);

    if (error.response?.status === 401) {
      console.warn('🔒 Unauthorized - Clearing auth and redirecting to login');

      // Clear auth state (cookies + Zustand store)
      const { useAuthStore } = await import('@/store/auth.store');
      await useAuthStore.getState().logout();

      // Only redirect if not already on an auth page.
      // Dispatch a custom event so ProtectedRoute can use React Router's
      // navigate (avoiding a full page reload that would re-run initialize())
      if (
        !window.location.pathname.startsWith('/login') &&
        !window.location.pathname.startsWith('/verify-user') &&
        !window.location.pathname.startsWith('/otp')
      ) {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }

    return Promise.reject(error);
  }
);

// Generic API response type
export interface ApiResponse<T = unknown> {
  success: boolean;
  payload?: T;
  errorMessage?: string;
  errorCode?: string;
}

// Generic request function
export async function apiRequest<T>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: unknown,
  params?: Record<string, unknown>
): Promise<ApiResponse<T>> {
  try {
    const response = await apiClient.request<ApiResponse<T>>({
      method,
      url,
      data: method !== 'get' ? data : undefined,
      params,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return error.response.data as ApiResponse<T>;
    }
    return {
      success: false,
      errorMessage: 'Network error occurred',
    };
  }
}

export default apiClient;
