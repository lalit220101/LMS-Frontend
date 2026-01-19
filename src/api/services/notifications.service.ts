import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Notification } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export interface NotificationsResponse {
  notifications: Notification[];
  pagination: {
    limit: number;
    offset: number;
    total: number;
    hasMore: boolean;
  };
  unreadCount: number;
}

export interface NotificationsParams {
  page?: number;
  pageSize?: number;
  type?: string;
  read?: boolean;
}

export const notificationsService = {
  // GET /Customer/Notifications?CustId=...&type=...&read=...
  async getNotifications(params?: NotificationsParams): Promise<NotificationsResponse> {
    const custId = getCustId();
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const offset = (page - 1) * pageSize;

    const queryParams: Record<string, string> = {
      CustId: custId,
      limit: pageSize.toString(),
      offset: offset.toString(),
    };

    // Add optional filters
    if (params?.type) {
      queryParams.type = params.type;
    }
    if (params?.read !== undefined) {
      queryParams.read = params.read.toString();
    }

    const response = await apiClient.get(API_ENDPOINTS.NOTIFICATIONS.LIST, {
      params: queryParams
    });
    return response.data;
  },

  // GET /Customer/Notifications/UnreadCount?CustId=...
  async getUnreadCount(): Promise<ApiResponse<{ count: number }>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT, {
      params: { CustId: custId }
    });
    return response.data;
  },

  // POST /Customer/Notifications/MarkRead
  async markAsRead(id: string): Promise<ApiResponse<null>> {
    // Backend expects array with notificationId field
    const response = await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.MARK_READ, [{
      notificationId: id,
    }]);
    return response.data;
  },

  // POST /Customer/Notifications/MarkAllRead
  async markAllAsRead(): Promise<ApiResponse<null>> {
    const custId = getCustId();
    // Backend expects array with CustId field
    const response = await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, [{
      CustId: Number(custId),
    }]);
    return response.data;
  },

  async registerDevice(token: string): Promise<ApiResponse<null>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.REGISTER_DEVICE, [{
      CustId: custId,
      Token: token,
    }]);
    return response.data;
  },

  async togglePushPermission(enabled: boolean): Promise<ApiResponse<null>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.TOGGLE_PUSH, [{
      CustId: custId,
      Enabled: enabled,
    }]);
    return response.data;
  },
};

