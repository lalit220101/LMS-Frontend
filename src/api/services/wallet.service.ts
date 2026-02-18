import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { useAuthStore } from '@/store';
import type { Wallet, WalletTransaction, ReferralStats, Referral } from '@/types';

// Helper to get custId from auth store
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};

export const walletService = {
  // GET /Customer/Wallets/:CustId
  async getWallet(): Promise<ApiResponse<Wallet>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.WALLET.BALANCE(custId));
    return response.data;
  },

  // GET /Customer/WalletTransactions/:CustId?limit=10
  async getTransactions(params?: { page?: number; limit?: number }): Promise<ApiResponse<{
    data: WalletTransaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    }
  }>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.WALLET.TRANSACTIONS(custId), { params });
    return response.data;
  },

  // GET /Customer/Referrals/:CustId
  async getReferralStats(): Promise<ApiResponse<ReferralStats>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.WALLET.REFERRALS(custId));
    return response.data;
  },

  // PATCH /Customer/Referrals/:CustId
  async updateReferral(data: Partial<ReferralStats>): Promise<ApiResponse<ReferralStats>> {
    const custId = getCustId();
    const response = await apiClient.patch(API_ENDPOINTS.WALLET.REFERRALS(custId), [data]);
    return response.data;
  },

  // GET /Customer/Referrals/:CustId/Referred
  async getReferredList(): Promise<ApiResponse<Referral[]>> {
    const custId = getCustId();
    const response = await apiClient.get(API_ENDPOINTS.WALLET.REFERRED_LIST(custId));
    return response.data;
  },

  // POST /Customer/Referrals/:CustId
  // Generate a referral code for the user
  async generateReferralCode(): Promise<ApiResponse<{ referralCode: string }>> {
    const custId = getCustId();
    // Using the same endpoint as get/patch but with POST method
    // Note: API_ENDPOINTS.WALLET.REFERRALS(custId) returns /Customer/Referrals/:CustId
    const response = await apiClient.post(API_ENDPOINTS.WALLET.REFERRALS(custId));
    return response.data;
  },
};
