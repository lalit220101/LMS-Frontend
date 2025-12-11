# State Management Plan

## 🏪 State Management Strategy

We'll use a combination of:
1. **TanStack Query** - Server state (API data)
2. **Zustand** - Client state (UI state, user preferences)
3. **React Context** - Scoped state (themes, modals)
4. **URL State** - Shareable state (filters, pagination)

---

## 📊 State Categories

### 1. Server State (TanStack Query)
Data that comes from the backend:
- User profile data
- Classes, assignments, doubts
- Notifications
- Cart items
- Wallet balance

### 2. Client State (Zustand)
Local UI state:
- Auth token & user session
- Sidebar open/closed
- Theme preference
- Notification toasts
- Modal states

### 3. URL State (React Router)
Shareable, bookmarkable state:
- Current page/route
- Search filters
- Pagination
- Selected tab

---

## 🐻 Zustand Stores

### `/src/store/authStore.ts`
```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User } from '@/types/auth.types';

interface AuthState {
  // State
  user: User | null;
  token: string | null;
  custId: number | null;
  organisationCode: string;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  setCustId: (custId: number) => void;
  setLoading: (loading: boolean) => void;
  login: (user: User, token: string, custId: number) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      custId: null,
      organisationCode: 'default', // From env or config
      isAuthenticated: false,
      isLoading: true,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: true }),
      
      setToken: (token) => set({ token }),
      
      setCustId: (custId) => set({ custId }),
      
      setLoading: (isLoading) => set({ isLoading }),

      login: (user, token, custId) => set({
        user,
        token,
        custId,
        isAuthenticated: true,
        isLoading: false,
      }),

      logout: () => set({
        user: null,
        token: null,
        custId: null,
        isAuthenticated: false,
        isLoading: false,
      }),

      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null,
      })),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        custId: state.custId,
        organisationCode: state.organisationCode,
      }),
    }
  )
);
```

### `/src/store/uiStore.ts`
```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface UIState {
  // Sidebar
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  
  // Theme
  theme: Theme;
  
  // Mobile
  mobileMenuOpen: boolean;
  
  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: Theme) => void;
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // Initial state
      sidebarOpen: true,
      sidebarCollapsed: false,
      theme: 'system',
      mobileMenuOpen: false,

      // Actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setTheme: (theme) => set({ theme }),
      toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),
      setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
    }),
    {
      name: 'ui-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
```

### `/src/store/notificationStore.ts`
```typescript
import { create } from 'zustand';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

interface NotificationState {
  // Notification count
  unreadCount: number;
  
  // Toast notifications
  toasts: Toast[];
  
  // Actions
  setUnreadCount: (count: number) => void;
  incrementUnread: () => void;
  decrementUnread: () => void;
  clearUnread: () => void;
  
  // Toast actions
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  // Initial state
  unreadCount: 0,
  toasts: [],

  // Notification actions
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  incrementUnread: () => set((state) => ({ unreadCount: state.unreadCount + 1 })),
  decrementUnread: () => set((state) => ({ 
    unreadCount: Math.max(0, state.unreadCount - 1) 
  })),
  clearUnread: () => set({ unreadCount: 0 }),

  // Toast actions
  addToast: (toast) => set((state) => ({
    toasts: [
      ...state.toasts,
      { ...toast, id: crypto.randomUUID() },
    ],
  })),
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id),
  })),
  clearToasts: () => set({ toasts: [] }),
}));

// Helper function for easy toast creation
export const showToast = (
  message: string,
  type: Toast['type'] = 'info',
  duration = 5000
) => {
  useNotificationStore.getState().addToast({ message, type, duration });
};
```

### `/src/store/cartStore.ts`
```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface CartItem {
  id: string;
  name: string;
  price: number;
  type: 'course' | 'batch' | 'workshop';
  imageUrl?: string;
}

interface CartState {
  // State
  items: CartItem[];
  couponCode: string | null;
  coinsToUse: number;
  
  // Computed
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  
  // Actions
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  setCouponCode: (code: string | null) => void;
  setCoinsToUse: (coins: number) => void;
  syncWithServer: (items: CartItem[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],
      couponCode: null,
      coinsToUse: 0,

      // Computed (getters)
      get itemCount() {
        return get().items.length;
      },
      get subtotal() {
        return get().items.reduce((sum, item) => sum + item.price, 0);
      },
      get discount() {
        // Calculate discount based on coupon and coins
        return get().coinsToUse * 0.1; // Example: 10 coins = 1 rupee discount
      },
      get total() {
        return Math.max(0, get().subtotal - get().discount);
      },

      // Actions
      addItem: (item) => set((state) => {
        // Prevent duplicates
        if (state.items.some((i) => i.id === item.id)) {
          return state;
        }
        return { items: [...state.items, item] };
      }),

      removeItem: (id) => set((state) => ({
        items: state.items.filter((item) => item.id !== id),
      })),

      clearCart: () => set({ 
        items: [], 
        couponCode: null, 
        coinsToUse: 0 
      }),

      setCouponCode: (couponCode) => set({ couponCode }),

      setCoinsToUse: (coinsToUse) => set({ coinsToUse }),

      syncWithServer: (items) => set({ items }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

---

## 🔄 TanStack Query Patterns

### Query Provider Setup
```tsx
// /src/App.tsx
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/lib/queryClient';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* App content */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

### Query Pattern Examples

#### Simple Query
```typescript
function useClasses() {
  return useQuery({
    queryKey: queryKeys.classes.list(),
    queryFn: () => classesService.getClasses(),
    select: (data) => data.payload,
  });
}
```

#### Query with Parameters
```typescript
function useClassDetails(id: string) {
  return useQuery({
    queryKey: queryKeys.classes.detail(id),
    queryFn: () => classesService.getClassDetails(id),
    select: (data) => data.payload,
    enabled: !!id, // Only fetch if id exists
  });
}
```

#### Paginated Query
```typescript
function useAssignments(page: number, filters?: object) {
  return useQuery({
    queryKey: queryKeys.assignments.list({ page, ...filters }),
    queryFn: () => assignmentsService.getAssignments(page, filters),
    select: (data) => data.payload,
    placeholderData: keepPreviousData, // Keep previous data while loading
  });
}
```

#### Infinite Query
```typescript
function useNotifications() {
  return useInfiniteQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: ({ pageParam = 1 }) => 
      notificationsService.getNotifications(pageParam),
    getNextPageParam: (lastPage, allPages) => {
      const hasMore = lastPage.payload?.hasMore;
      return hasMore ? allPages.length + 1 : undefined;
    },
    select: (data) => ({
      pages: data.pages.flatMap((page) => page.payload?.items || []),
      pageParams: data.pageParams,
    }),
  });
}
```

---

## 🔄 Mutation Patterns

### Simple Mutation
```typescript
function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileData) => 
      customerService.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.user() });
      showToast('Profile updated successfully', 'success');
    },
    onError: (error) => {
      showToast('Failed to update profile', 'error');
    },
  });
}
```

### Optimistic Update
```typescript
function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => 
      notificationsService.markAsRead(id),
    
    // Optimistically update the cache
    onMutate: async (id) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ 
        queryKey: queryKeys.notifications.list() 
      });

      // Snapshot the previous value
      const previousNotifications = queryClient.getQueryData(
        queryKeys.notifications.list()
      );

      // Optimistically update
      queryClient.setQueryData(
        queryKeys.notifications.list(),
        (old: any) => ({
          ...old,
          items: old.items.map((n: any) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })
      );

      // Return context with snapshot
      return { previousNotifications };
    },

    // If mutation fails, rollback
    onError: (err, id, context) => {
      queryClient.setQueryData(
        queryKeys.notifications.list(),
        context?.previousNotifications
      );
    },

    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.notifications.list() 
      });
    },
  });
}
```

---

## 🌐 URL State Management

### Using Search Params
```typescript
import { useSearchParams } from 'react-router-dom';

function useFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = {
    status: searchParams.get('status') || 'all',
    batchId: searchParams.get('batchId') || '',
    page: parseInt(searchParams.get('page') || '1', 10),
    pageSize: parseInt(searchParams.get('pageSize') || '10', 10),
  };

  const setFilters = (newFilters: Partial<typeof filters>) => {
    const params = new URLSearchParams(searchParams);
    
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        params.set(key, String(value));
      } else {
        params.delete(key);
      }
    });

    setSearchParams(params);
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return { filters, setFilters, resetFilters };
}
```

---

## 🎯 Best Practices

### 1. State Colocation
Keep state as close to where it's used as possible:
- Component state → `useState`
- Feature state → Custom hooks with TanStack Query
- Global state → Zustand stores

### 2. Avoid State Duplication
Don't store server data in Zustand. Let TanStack Query manage it.

### 3. Hydration
Handle SSR hydration if needed:
```typescript
// In App.tsx
useEffect(() => {
  useAuthStore.persist.rehydrate();
}, []);
```

### 4. Selectors
Use selectors to prevent unnecessary re-renders:
```typescript
// Good - only re-renders when unreadCount changes
const unreadCount = useNotificationStore((state) => state.unreadCount);

// Bad - re-renders on any state change
const state = useNotificationStore();
const unreadCount = state.unreadCount;
```

### 5. Actions Outside Components
You can call store actions outside React components:
```typescript
// In an API interceptor or utility function
import { useAuthStore } from '@/store/authStore';

// Direct access to actions
useAuthStore.getState().logout();
```

---

## 📋 State Summary Table

| State Type | Tool | Example |
|------------|------|---------|
| API Data | TanStack Query | Classes, users, notifications |
| Auth | Zustand (persisted) | Token, user info |
| UI State | Zustand | Sidebar, theme |
| Form State | React Hook Form | Form inputs, validation |
| URL State | React Router | Filters, pagination |
| Component State | useState | Local toggles, inputs |
