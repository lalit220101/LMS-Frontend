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

export const notificationsService = {
  // GET /Customer/Notifications?CustId=...
  async getNotifications(params?: { page?: number; pageSize?: number }): Promise<NotificationsResponse> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.NOTIFICATIONS.LIST, { 
      params: { CustId: custId, ...params } 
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
  async markAsRead(id: number): Promise<ApiResponse<null>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.MARK_READ, [{
      Id: id,
      CustId: custId,
    }]);
    return response.data;
  },

  // POST /Customer/Notifications/MarkAllRead
  async markAllAsRead(): Promise<ApiResponse<null>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, [{
      CustId: custId,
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
