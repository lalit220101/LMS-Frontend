# API Integration Plan

## 🌐 API Architecture

### API Client Setup

We'll use **Axios** with **TanStack Query** for optimal data fetching, caching, and state synchronization.

---

## 📁 API Structure

### `/src/api/client.ts`
```typescript
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/store/authStore';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create Axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const { token, organisationCode } = useAuthStore.getState();
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (organisationCode) {
      config.headers['X-Organisation-Code'] = organisationCode;
    }
    
    // Add request signature if needed
    // config.headers['X-Request-Signature'] = generateSignature(config);
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login
      useAuthStore.getState().logout();
      window.location.href = '/login';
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
  config: AxiosRequestConfig
): Promise<ApiResponse<T>> {
  try {
    const response = await apiClient.request<ApiResponse<T>>(config);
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
```

### `/src/api/endpoints.ts`
```typescript
// API Endpoint Constants
// Organized by module

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/Session/validate',
    CURRENT_USER: '/Session/currentUser',
    LOGOUT: '/Session/logout',
    MENTOR_LOGIN: '/auth/mentor',
    VERIFY_OTP: '/auth/verify',
  },

  // Customer (v2 endpoints prioritized)
  CUSTOMER: {
    PROFILE: '/Customer',
    ALL: '/CustomerAll',
    STATUS: '/CustomerStatus',
    SIGNUP: '/CustomerSignup',
    DASHBOARD: '/CustomerDashboardDetails',
    PROFILE_PICTURE: '/CustomerProfilePicture',
  },

  // Classes (v2 endpoints)
  CLASSES: {
    LIST: '/CustomerClasses.v2',
    DETAILS: (id: string) => `/CustomerClasses.v2/${id}`,
    RECORDINGS: '/OrganisationClassRecordings',
    NOTES: '/OrganisationClassNotes',
    CASE_STUDY: '/OrganisationClassCaseStudy',
    INTERACTIVE: '/OrganisationInteractiveClasses',
  },

  // Assignments
  ASSIGNMENTS: {
    LIST: '/CustomerAssignments',
    DETAILS: (id: string) => `/CustomerAssignments/${id}`,
    SUBMIT: '/CustomerAssignments',
    ADVANCE_SEARCH: '/CustomerAssignmentsAdvanceSearch',
  },

  // Doubts
  DOUBTS: {
    LIST: '/CustomerDoubts',
    CREATE: '/CustomerDoubts',
    DETAILS: (id: string) => `/CustomerDoubts/${id}`,
    MENTOR: '/organisationMentorDoubts',
  },

  // Certificates
  CERTIFICATES: {
    LIST: '/CustomerCertificates',
    DETAILS: (id: string) => `/CustomerCertificates/${id}`,
  },

  // Cart (v2 endpoints)
  CART: {
    LIST: '/CustomerCarts.v2',
    ITEMS: '/CustomerCartItems.v2',
    COINS: '/CustomerCartCoins.v2',
    ADD_ITEM: '/CustomerCartItems.v2',
    REMOVE_ITEM: (id: string) => `/CustomerCartItems.v2/${id}`,
    CHECKOUT: '/CustomerCheckout.v2',
    WEBHOOK: '/CustomerCheckoutWebhook.v2',
  },

  // Wallet
  WALLET: {
    BALANCE: '/CustomerWallets',
    TRANSACTIONS: '/CustomerWalletTransactions',
    REFERRALS: '/CustomerReferrals',
    REFERRED_LIST: '/CustomerReferredList',
  },

  // Payments
  PAYMENTS: {
    LIST: '/CustomerPayments',
    VERIFY: '/CustomerPaymentVerify',
    HISTORY: '/CustomerPurchaseHistory',
    EMI_CALCULATOR: '/CustomerEMICalculator',
    COUPON: '/CustomerCouponCodes',
  },

  // Jobs
  JOBS: {
    LIST: '/OrganisationJobs',
    DETAILS: (id: string) => `/OrganisationJobs/${id}`,
    APPLY: '/CustomerJobsApplied',
    APPLIED: '/CustomerJobsApplied',
    APPLICATIONS: '/OrganisationJobApplications',
  },

  // Interview Preparation
  INTERVIEW_PREP: {
    LIST: '/OrganisationInterviewPreparations',
    DETAILS: (id: string) => `/OrganisationInterviewPreparations/${id}`,
  },

  // Portfolio
  PORTFOLIO: {
    GET: '/CustomerPortfolio',
    UPDATE: '/CustomerPortfolio',
  },

  // Notifications
  NOTIFICATIONS: {
    LIST: '/CustomerNotifications',
    UNREAD_COUNT: '/CustomerNotificationsUnreadCount',
    MARK_READ: '/CustomerNotificationsMarkRead',
    MARK_ALL_READ: '/CustomerNotificationsReadAll',
    DEVICE_TOKEN: '/CustomerDeviceTokenRefresh',
    REGISTER_DEVICE: '/CustomerRegisterDevice',
    TOGGLE_PUSH: '/CustomerTogglePushPermission',
  },

  // Enrollments
  ENROLLMENTS: {
    LIST: '/CustomerEnrollments',
    FREE: '/CustomerFreeEnrollment',
    WEBSITE: '/Enrollments',
  },

  // Organisation (Admin)
  ORGANISATION: {
    COURSES: '/OrganisationCourses',
    BATCHES: '/OrganisationBatches',
    CLASSES: '/OrganisationClasses.v2',
    ASSIGNMENTS: '/OrganisationAssignments',
    MENTORS: '/OrganisationMentors',
    MENTORS_ALL: '/organisationMentorsAll',
    DISCOUNTS: '/OrganisationDiscounts',
    TAXES: '/OrganisationTaxes',
  },

  // Workshops
  WORKSHOP: {
    LIST: '/Workshop',
    DETAILS: '/WorkshopDetails',
    UPCOMING: '/WorkshopUpcoming',
    REGISTER: '/WorkshopRegistration',
    BY_MENTOR: '/WorkshopByMentor',
    BY_STATUS: '/WorkshopByStatus',
    TESTIMONIALS: '/WorkshopTestimonials',
    TOOLS: '/WorkshopTools',
  },

  // Promotions
  PROMOTIONS: {
    LIST: '/CustomerPromotions',
    ACTIVE: '/CustomerPromotionsActive',
  },

  // Talk Sessions
  TALK_SESSIONS: {
    LIST: '/CustomerTalkSessions',
    PLANS: '/OrganisationTalkSessionPlans',
  },

  // Website
  WEBSITE: {
    BOOKINGS: '/Bookings',
    ENQUIRIES: '/Enquiries',
    MENTORS: '/Mentors',
  },
} as const;
```

---

## 🔄 TanStack Query Setup

### `/src/lib/queryClient.ts`
```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000,   // 10 minutes (previously cacheTime)
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Query Keys Factory
export const queryKeys = {
  // Auth
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
  },

  // Classes
  classes: {
    all: ['classes'] as const,
    list: (filters?: object) => [...queryKeys.classes.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.classes.all, 'detail', id] as const,
    recordings: (classId: string) => [...queryKeys.classes.all, 'recordings', classId] as const,
    notes: (classId: string) => [...queryKeys.classes.all, 'notes', classId] as const,
  },

  // Assignments
  assignments: {
    all: ['assignments'] as const,
    list: (filters?: object) => [...queryKeys.assignments.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.assignments.all, 'detail', id] as const,
  },

  // Doubts
  doubts: {
    all: ['doubts'] as const,
    list: (filters?: object) => [...queryKeys.doubts.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.doubts.all, 'detail', id] as const,
  },

  // Certificates
  certificates: {
    all: ['certificates'] as const,
    list: () => [...queryKeys.certificates.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.certificates.all, 'detail', id] as const,
  },

  // Cart
  cart: {
    all: ['cart'] as const,
    items: () => [...queryKeys.cart.all, 'items'] as const,
    summary: () => [...queryKeys.cart.all, 'summary'] as const,
  },

  // Wallet
  wallet: {
    all: ['wallet'] as const,
    balance: () => [...queryKeys.wallet.all, 'balance'] as const,
    transactions: (page?: number) => [...queryKeys.wallet.all, 'transactions', page] as const,
    referrals: () => [...queryKeys.wallet.all, 'referrals'] as const,
  },

  // Jobs
  jobs: {
    all: ['jobs'] as const,
    list: (filters?: object) => [...queryKeys.jobs.all, 'list', filters] as const,
    detail: (id: string) => [...queryKeys.jobs.all, 'detail', id] as const,
    applied: () => [...queryKeys.jobs.all, 'applied'] as const,
  },

  // Notifications
  notifications: {
    all: ['notifications'] as const,
    list: (page?: number) => [...queryKeys.notifications.all, 'list', page] as const,
    unreadCount: () => [...queryKeys.notifications.all, 'unreadCount'] as const,
  },

  // Portfolio
  portfolio: {
    all: ['portfolio'] as const,
    data: () => [...queryKeys.portfolio.all, 'data'] as const,
  },

  // Dashboard
  dashboard: {
    all: ['dashboard'] as const,
    stats: () => [...queryKeys.dashboard.all, 'stats'] as const,
    upcoming: () => [...queryKeys.dashboard.all, 'upcoming'] as const,
  },

  // Organisation (Admin)
  organisation: {
    all: ['organisation'] as const,
    courses: () => [...queryKeys.organisation.all, 'courses'] as const,
    batches: () => [...queryKeys.organisation.all, 'batches'] as const,
    mentors: () => [...queryKeys.organisation.all, 'mentors'] as const,
  },
} as const;
```

---

## 📦 API Service Examples

### `/src/api/services/auth.service.ts`
```typescript
import { apiClient, ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { User, LoginCredentials } from '@/types/auth.types';

export const authService = {
  async getCurrentUser(): Promise<ApiResponse<{ user: User; custId: number }>> {
    const response = await apiClient.get(API_ENDPOINTS.AUTH.CURRENT_USER);
    return response.data;
  },

  async login(credentials: LoginCredentials): Promise<ApiResponse<{ token: string; user: User }>> {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data;
  },

  async logout(): Promise<ApiResponse<null>> {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT);
    return response.data;
  },

  async verifyOTP(phone: string, otp: string): Promise<ApiResponse<{ token: string; user: User }>> {
    const response = await apiClient.post(API_ENDPOINTS.AUTH.VERIFY_OTP, { phone, otp });
    return response.data;
  },
};
```

### `/src/api/services/classes.service.ts`
```typescript
import { apiClient, ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { Class, ClassDetails, ClassFilters, Recording, Note } from '@/types/class.types';

export const classesService = {
  async getClasses(filters?: ClassFilters): Promise<ApiResponse<Class[]>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.LIST, { params: filters });
    return response.data;
  },

  async getClassDetails(id: string): Promise<ApiResponse<ClassDetails>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.DETAILS(id));
    return response.data;
  },

  async getRecordings(classId: string): Promise<ApiResponse<Recording[]>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.RECORDINGS, {
      params: { classId },
    });
    return response.data;
  },

  async getNotes(classId: string): Promise<ApiResponse<Note[]>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.NOTES, {
      params: { classId },
    });
    return response.data;
  },

  async getCaseStudy(classId: string): Promise<ApiResponse<{ content: string }>> {
    const response = await apiClient.get(API_ENDPOINTS.CLASSES.CASE_STUDY, {
      params: { classId },
    });
    return response.data;
  },
};
```

### `/src/api/services/cart.service.ts` (v2 APIs)
```typescript
import { apiClient, ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { Cart, CartItem, CheckoutData, PaymentResult } from '@/types/cart.types';

export const cartService = {
  // v2 Cart APIs
  async getCart(): Promise<ApiResponse<Cart>> {
    const response = await apiClient.get(API_ENDPOINTS.CART.LIST);
    return response.data;
  },

  async getCartItems(): Promise<ApiResponse<CartItem[]>> {
    const response = await apiClient.get(API_ENDPOINTS.CART.ITEMS);
    return response.data;
  },

  async addToCart(itemId: string, itemType: string): Promise<ApiResponse<CartItem>> {
    const response = await apiClient.post(API_ENDPOINTS.CART.ADD_ITEM, {
      itemId,
      itemType,
    });
    return response.data;
  },

  async removeFromCart(itemId: string): Promise<ApiResponse<null>> {
    const response = await apiClient.delete(API_ENDPOINTS.CART.REMOVE_ITEM(itemId));
    return response.data;
  },

  async applyCoins(amount: number): Promise<ApiResponse<{ discount: number }>> {
    const response = await apiClient.post(API_ENDPOINTS.CART.COINS, { amount });
    return response.data;
  },

  async checkout(data: CheckoutData): Promise<ApiResponse<PaymentResult>> {
    const response = await apiClient.post(API_ENDPOINTS.CART.CHECKOUT, data);
    return response.data;
  },
};
```

---

## 🪝 Custom Hooks

### `/src/features/classes/hooks/useClasses.ts`
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { classesService } from '@/api/services/classes.service';
import { queryKeys } from '@/lib/queryClient';
import type { ClassFilters } from '@/types/class.types';

export function useClasses(filters?: ClassFilters) {
  return useQuery({
    queryKey: queryKeys.classes.list(filters),
    queryFn: () => classesService.getClasses(filters),
    select: (data) => data.payload,
  });
}

export function useClassDetails(id: string) {
  return useQuery({
    queryKey: queryKeys.classes.detail(id),
    queryFn: () => classesService.getClassDetails(id),
    select: (data) => data.payload,
    enabled: !!id,
  });
}

export function useClassRecordings(classId: string) {
  return useQuery({
    queryKey: queryKeys.classes.recordings(classId),
    queryFn: () => classesService.getRecordings(classId),
    select: (data) => data.payload,
    enabled: !!classId,
  });
}

export function useClassNotes(classId: string) {
  return useQuery({
    queryKey: queryKeys.classes.notes(classId),
    queryFn: () => classesService.getNotes(classId),
    select: (data) => data.payload,
    enabled: !!classId,
  });
}
```

### `/src/features/cart/hooks/useCart.ts`
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '@/api/services/cart.service';
import { queryKeys } from '@/lib/queryClient';
import { toast } from 'sonner';

export function useCart() {
  return useQuery({
    queryKey: queryKeys.cart.items(),
    queryFn: () => cartService.getCartItems(),
    select: (data) => data.payload,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, itemType }: { itemId: string; itemType: string }) =>
      cartService.addToCart(itemId, itemType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      toast.success('Added to cart!');
    },
    onError: (error) => {
      toast.error('Failed to add to cart');
      console.error(error);
    },
  });
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartService.removeFromCart(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      toast.success('Removed from cart');
    },
    onError: (error) => {
      toast.error('Failed to remove item');
      console.error(error);
    },
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cartService.checkout,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      // Also invalidate enrollments as user might have enrolled
      queryClient.invalidateQueries({ queryKey: ['enrollments'] });
    },
  });
}
```

---

## 🔐 Request Signature (if needed)

### `/src/utils/request.ts`
```typescript
import CryptoJS from 'crypto-js';

export function generateRequestSignature(
  method: string,
  endpoint: string,
  body?: object
): string {
  const timestamp = Date.now().toString();
  const secret = import.meta.env.VITE_API_SECRET || '';
  
  const data = [
    method.toUpperCase(),
    endpoint,
    timestamp,
    body ? JSON.stringify(body) : '',
  ].join('|');

  const signature = CryptoJS.HmacSHA256(data, secret).toString(CryptoJS.enc.Base64);
  
  return `${timestamp}.${signature}`;
}
```

---

## 📊 Pagination Hook

### `/src/hooks/usePagination.ts`
```typescript
import { useState } from 'react';

interface PaginationOptions {
  initialPage?: number;
  initialPageSize?: number;
}

export function usePagination({ 
  initialPage = 1, 
  initialPageSize = 10 
}: PaginationOptions = {}) {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const pagination = {
    page,
    pageSize,
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1); // Reset to first page
  };

  const reset = () => {
    setPage(initialPage);
    setPageSize(initialPageSize);
  };

  return {
    pagination,
    page,
    pageSize,
    setPage: handlePageChange,
    setPageSize: handlePageSizeChange,
    reset,
  };
}
```

---

## 🎯 Best Practices

1. **Use v2 APIs**: Prioritize v2 endpoints for cart, checkout, and classes
2. **Query Key Factory**: Use consistent query keys for cache management
3. **Error Handling**: Handle errors gracefully with toast notifications
4. **Optimistic Updates**: Use for better UX on mutations
5. **Infinite Queries**: Use for long lists with pagination
6. **Prefetching**: Prefetch data on hover for faster navigation
7. **Retry Logic**: Configure appropriate retry strategies
8. **Cache Invalidation**: Invalidate related queries after mutations
