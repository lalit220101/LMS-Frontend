import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Cart, CartItem, CheckoutData, PaymentResult, CouponCode } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export const cartService = {
  // GET /v2/Customer/Carts/:CustId
  async getCart(): Promise<ApiResponse<Cart>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.CART.LIST(custId));
    return response.data;
  },

  // POST /v2/Customer/Cart/Items/:CustId
  async addToCart(itemId: number, itemType: string): Promise<ApiResponse<CartItem>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.CART.ADD_ITEM(custId), [{
      ItemId: itemId,
      ItemType: itemType,
    }]);
    return response.data;
  },

  // DELETE /v2/Customer/Cart/Items/:CustId/:ItemId
  async removeFromCart(itemId: string): Promise<ApiResponse<null>> {
    const custId = getCustId();
    const response = await apiClient.delete(API_ENDPOINTS.CART.REMOVE_ITEM(custId, itemId));
    return response.data;
  },

  // PATCH /Customer/Carts/:CustId - Apply coins
  async applyCoins(amount: number): Promise<ApiResponse<{ discount: number }>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.patch(API_ENDPOINTS.CART.APPLY_COINS(custId), [{
      CoinsToApply: amount,
    }]);
    return response.data;
  },

  async applyCoupon(code: string): Promise<ApiResponse<CouponCode>> {
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.PAYMENTS.COUPON, [{
      Code: code,
    }]);
    return response.data;
  },

  // POST /v2/Customer/Checkout/:CustId
  async checkout(data: CheckoutData): Promise<ApiResponse<PaymentResult>> {
    const custId = getCustId();
    // Backend expects payload as array
    const response = await apiClient.post(API_ENDPOINTS.CART.CHECKOUT(custId), [data]);
    return response.data;
  },
};
