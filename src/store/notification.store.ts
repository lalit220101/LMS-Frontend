import { create } from 'zustand';
import type { Notification } from '@/types';

interface NotificationState {
  // State
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  hasMore: boolean;
  page: number;

  // Actions
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  addNotifications: (notifications: Notification[]) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  setLoading: (loading: boolean) => void;
  setHasMore: (hasMore: boolean) => void;
  incrementPage: () => void;
  resetPage: () => void;
  updateUnreadCount: () => void;
  setUnreadCount: (count: number) => void;
}

const initialState = {
  notifications: [] as Notification[],
  unreadCount: 0,
  isLoading: false,
  hasMore: true,
  page: 1,
};

export const useNotificationStore = create<NotificationState>()((set, get) => ({
  ...initialState,

  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.Read).length,
    }),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: notification.Read ? state.unreadCount : state.unreadCount + 1,
    })),

  addNotifications: (notifications) =>
    set((state) => ({
      notifications: [...state.notifications, ...notifications],
      unreadCount:
        state.unreadCount + notifications.filter((n) => !n.Read).length,
    })),

  markAsRead: (id) =>
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.Id === id ? { ...n, Read: true } : n
      );
      return {
        notifications,
        unreadCount: notifications.filter((n) => !n.Read).length,
      };
    }),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({
        ...n,
        Read: true,
      })),
      unreadCount: 0,
    })),

  removeNotification: (id) =>
    set((state) => {
      const notification = state.notifications.find((n) => n.Id === id);
      const notifications = state.notifications.filter((n) => n.Id !== id);
      return {
        notifications,
        unreadCount:
          notification && !notification.Read
            ? state.unreadCount - 1
            : state.unreadCount,
      };
    }),

  clearAll: () =>
    set({
      notifications: [],
      unreadCount: 0,
    }),

  setLoading: (isLoading) =>
    set({ isLoading }),

  setHasMore: (hasMore) =>
    set({ hasMore }),

  incrementPage: () =>
    set((state) => ({ page: state.page + 1 })),

  resetPage: () =>
    set({ page: 1, hasMore: true }),

  updateUnreadCount: () => {
    const unreadCount = get().notifications.filter((n) => !n.Read).length;
    set({ unreadCount });
  },

  setUnreadCount: (count) =>
    set({ unreadCount: count }),
}));

// Selectors
export const selectNotifications = (state: NotificationState) => state.notifications;
export const selectUnreadCount = (state: NotificationState) => state.unreadCount;
export const selectUnreadNotifications = (state: NotificationState) =>
  state.notifications.filter((n) => !n.Read);
export const selectIsLoading = (state: NotificationState) => state.isLoading;
export const selectHasMore = (state: NotificationState) => state.hasMore;
export const selectPage = (state: NotificationState) => state.page;
