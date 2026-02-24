import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { User, Customer, UserRole } from '@/types';
import { setAuthCookie, getAuthCookie, clearAuthCookies } from '@/utils/cookies';

interface AuthState {
  // State
  user: User | null;
  customer: Customer | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: UserRole | null;

  // Actions
  setUser: (user: User | null) => void;
  setCustomer: (customer: Customer | null) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setRole: (role: UserRole | null) => void;
  setLoading: (isLoading: boolean) => void;
  login: (data: {
    user: User;
    customer: Customer;
    accessToken: string;
    refreshToken: string;
    role: UserRole;
  }) => void;
  logout: () => void;
  updateCustomer: (updates: Partial<Customer>) => void;
  initialize: () => Promise<void>;
}

const initialState = {
  user: null,
  customer: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  role: null,
};

export const useAuthStore = create<AuthState>()(
  subscribeWithSelector(
    (set, get) => ({
      ...initialState,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
        }),

      setCustomer: (customer) =>
        set({ customer }),

      setTokens: (accessToken, refreshToken) =>
        set({
          accessToken,
          refreshToken,
          isAuthenticated: true,
        }),

      setRole: (role) =>
        set({ role }),

      setLoading: (isLoading) =>
        set({ isLoading }),

      login: async ({ user, customer, accessToken, refreshToken, role }) => {
        // Store in cookies
        await setAuthCookie('AUTH_TOKEN', accessToken);
        await setAuthCookie('AUTH_CUSTID', user.custId.toString());
        await setAuthCookie('AUTH_INFO', JSON.stringify(customer));

        // Store auth source and university context if present
        if (user.authSource) {
          await setAuthCookie('AUTH_SOURCE', user.authSource);
        }
        if (user.universityContext) {
          await setAuthCookie('UNIVERSITY_CONTEXT', JSON.stringify(user.universityContext));
        }

        set({
          user,
          customer,
          accessToken,
          refreshToken,
          role,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: async () => {
        await clearAuthCookies();

        // Clear batch store to prevent data persistence across sessions
        try {
          const { useBatchStore } = await import('./batch.store');
          useBatchStore.getState().clearBatches();
        } catch (error) {
          console.error('Failed to clear batch store on logout:', error);
        }

        set(initialState);
      },

      updateCustomer: (updates) => {
        const currentCustomer = get().customer;
        if (currentCustomer) {
          const updatedCustomer = { ...currentCustomer, ...updates };
          set({
            customer: updatedCustomer,
          });
          // Update cookie
          setAuthCookie('AUTH_INFO', JSON.stringify(updatedCustomer));
        }
      },

      initialize: async () => {
        set({ isLoading: true });
        try {
          const [token, custId, authInfo, authSource, universityContext] = await Promise.all([
            getAuthCookie('AUTH_TOKEN'),
            getAuthCookie('AUTH_CUSTID'),
            getAuthCookie('AUTH_INFO'),
            getAuthCookie('AUTH_SOURCE'),
            getAuthCookie('UNIVERSITY_CONTEXT'),
          ]);

          if (token && custId && authInfo) {
            const customerData = JSON.parse(authInfo);
            const parsedUniversityContext = universityContext ? JSON.parse(universityContext) : undefined;

            const user: User = {
              id: parseInt(custId),
              custId: parseInt(custId),
              name: customerData.name,
              email: customerData.email,
              phone: customerData.phone,
              profilePicture: customerData.profilePicture,
              role: 'Customer',
              isActive: customerData.isActive,
              createdAt: '',
              updatedAt: '',
              authSource: (authSource as any) || 'NORMAL',
              universityContext: parsedUniversityContext,
            };

            set({
              user,
              customer: {
                ...customerData,
                authSource: (authSource as any) || 'NORMAL',
                universityContext: parsedUniversityContext,
              },
              accessToken: token,
              isAuthenticated: true,
              role: 'Customer',
            });
          }
        } catch (error) {
          console.error('Failed to initialize auth from cookies:', error);
          // Clear corrupted cookies
          await clearAuthCookies();
        } finally {
          set({ isLoading: false });
        }
      },
    })
  )
);

// Selectors for performance optimization
export const selectUser = (state: AuthState) => state.user;
export const selectCustomer = (state: AuthState) => state.customer;
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
export const selectAccessToken = (state: AuthState) => state.accessToken;
export const selectRole = (state: AuthState) => state.role;
