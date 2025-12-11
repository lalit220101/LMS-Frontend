import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, Cart } from '@/types';

interface CartState {
  // State
  items: CartItem[];
  cart: Cart | null;
  isLoading: boolean;
  appliedCoupon: string | null;
  appliedCoins: number;
  
  // Actions
  setItems: (items: CartItem[]) => void;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateItem: (itemId: string, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  setCart: (cart: Cart | null) => void;
  setLoading: (loading: boolean) => void;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  applyCoins: (coins: number) => void;
  removeCoins: () => void;
  getItemCount: () => number;
  getTotalPrice: () => number;
}

const initialState = {
  items: [] as CartItem[],
  cart: null as Cart | null,
  isLoading: false,
  appliedCoupon: null as string | null,
  appliedCoins: 0,
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setItems: (items) =>
        set({ items }),

      addItem: (item) =>
        set((state) => {
          // Check if item already exists
          const existingItem = state.items.find((i) => i.id === item.id);
          if (existingItem) {
            return state; // Item already in cart
          }
          return { items: [...state.items, item] };
        }),

      removeItem: (itemId) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== itemId),
        })),

      updateItem: (itemId, updates) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.id === itemId ? { ...i, ...updates } : i
          ),
        })),

      clearCart: () =>
        set({
          items: [],
          cart: null,
          appliedCoupon: null,
          appliedCoins: 0,
        }),

      setCart: (cart) =>
        set({ cart }),

      setLoading: (isLoading) =>
        set({ isLoading }),

      applyCoupon: (code) =>
        set({ appliedCoupon: code }),

      removeCoupon: () =>
        set({ appliedCoupon: null }),

      applyCoins: (coins) =>
        set({ appliedCoins: coins }),

      removeCoins: () =>
        set({ appliedCoins: 0 }),

      getItemCount: () => get().items.length,

      getTotalPrice: () =>
        get().items.reduce((total, item) => total + (item.price || 0), 0),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        appliedCoupon: state.appliedCoupon,
        appliedCoins: state.appliedCoins,
      }),
    }
  )
);

// Selectors
export const selectCartItems = (state: CartState) => state.items;
export const selectCart = (state: CartState) => state.cart;
export const selectCartItemCount = (state: CartState) => state.items.length;
export const selectAppliedCoupon = (state: CartState) => state.appliedCoupon;
export const selectAppliedCoins = (state: CartState) => state.appliedCoins;
export const selectIsCartLoading = (state: CartState) => state.isLoading;
export const selectIsItemInCart = (state: CartState, itemId: string) =>
  state.items.some((i) => i.id === itemId);
