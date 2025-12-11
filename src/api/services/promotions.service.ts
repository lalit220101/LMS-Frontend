import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';

export interface Promotion {
  Id: string;
  Title: string;
  Description: string;
  Type: string;
  Active: boolean;
  StartDate: string;
  EndDate: string;
  DiscountPercentage?: number;
  DiscountAmount?: number;
}

export const promotionsService = {
  // GET /Customer/Promotions/?Type=course&Active=false
  async getPromotions(params?: { Type?: string; Active?: boolean }): Promise<ApiResponse<Promotion[]>> {
    const response = await apiClient.get(API_ENDPOINTS.PROMOTIONS.LIST, { params });
    return response.data;
  },
};
