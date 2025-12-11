import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface SidebarState {
  isOpen: boolean;
  isCollapsed: boolean;
  activeItem: string | null;
}

interface ModalState {
  isOpen: boolean;
  type: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: Record<string, any> | null;
}

interface UIState {
  // Theme
  theme: Theme;
  
  // Sidebar
  sidebar: SidebarState;
  
  // Modal
  modal: ModalState;
  
  // Loading states
  globalLoading: boolean;
  pageLoading: boolean;
  
  // Mobile
  isMobile: boolean;
  
  // Search
  searchQuery: string;
  isSearchOpen: boolean;
  
  // Actions - Theme
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  
  // Actions - Sidebar
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  collapseSidebar: () => void;
  expandSidebar: () => void;
  setActiveItem: (item: string | null) => void;
  
  // Actions - Modal
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  openModal: (type: string, data?: Record<string, any>) => void;
  closeModal: () => void;
  
  // Actions - Loading
  setGlobalLoading: (loading: boolean) => void;
  setPageLoading: (loading: boolean) => void;
  
  // Actions - Mobile
  setIsMobile: (isMobile: boolean) => void;
  
  // Actions - Search
  setSearchQuery: (query: string) => void;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
  
  // Reset
  reset: () => void;
}

const initialState = {
  theme: 'system' as Theme,
  sidebar: {
    isOpen: true,
    isCollapsed: false,
    activeItem: null,
  },
  modal: {
    isOpen: false,
    type: null,
    data: null,
  },
  globalLoading: false,
  pageLoading: false,
  isMobile: false,
  searchQuery: '',
  isSearchOpen: false,
};

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Theme actions
      setTheme: (theme) => {
        set({ theme });
        // Apply theme to document
        const root = window.document.documentElement;
        root.classList.remove('light', 'dark');
        if (theme === 'system') {
          const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
          root.classList.add(systemTheme);
        } else {
          root.classList.add(theme);
        }
      },

      toggleTheme: () => {
        const currentTheme = get().theme;
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        get().setTheme(newTheme);
      },

      // Sidebar actions
      openSidebar: () =>
        set((state) => ({
          sidebar: { ...state.sidebar, isOpen: true },
        })),

      closeSidebar: () =>
        set((state) => ({
          sidebar: { ...state.sidebar, isOpen: false },
        })),

      toggleSidebar: () =>
        set((state) => ({
          sidebar: { ...state.sidebar, isOpen: !state.sidebar.isOpen },
        })),

      collapseSidebar: () =>
        set((state) => ({
          sidebar: { ...state.sidebar, isCollapsed: true },
        })),

      expandSidebar: () =>
        set((state) => ({
          sidebar: { ...state.sidebar, isCollapsed: false },
        })),

      setActiveItem: (item) =>
        set((state) => ({
          sidebar: { ...state.sidebar, activeItem: item },
        })),

      // Modal actions
      openModal: (type, data = {}) =>
        set({
          modal: { isOpen: true, type, data },
        }),

      closeModal: () =>
        set({
          modal: { isOpen: false, type: null, data: null },
        }),

      // Loading actions
      setGlobalLoading: (loading) =>
        set({ globalLoading: loading }),

      setPageLoading: (loading) =>
        set({ pageLoading: loading }),

      // Mobile actions
      setIsMobile: (isMobile) =>
        set({ isMobile }),

      // Search actions
      setSearchQuery: (query) =>
        set({ searchQuery: query }),

      openSearch: () =>
        set({ isSearchOpen: true }),

      closeSearch: () =>
        set({ isSearchOpen: false, searchQuery: '' }),

      toggleSearch: () =>
        set((state) => ({ isSearchOpen: !state.isSearchOpen })),

      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'ui-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebar: {
          isCollapsed: state.sidebar.isCollapsed,
        },
      }),
    }
  )
);

// Selectors
export const selectTheme = (state: UIState) => state.theme;
export const selectSidebar = (state: UIState) => state.sidebar;
export const selectModal = (state: UIState) => state.modal;
export const selectIsGlobalLoading = (state: UIState) => state.globalLoading;
export const selectIsPageLoading = (state: UIState) => state.pageLoading;
export const selectIsMobile = (state: UIState) => state.isMobile;
export const selectSearchQuery = (state: UIState) => state.searchQuery;
export const selectIsSearchOpen = (state: UIState) => state.isSearchOpen;
