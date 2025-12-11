import { apiClient } from '../client';
import type { ApiResponse } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import type { Portfolio } from '@/types';

export const portfolioService = {
  async getPortfolio(): Promise<ApiResponse<Portfolio>> {
    const response = await apiClient.get(API_ENDPOINTS.PORTFOLIO.GET);
    return response.data;
  },

  async updatePortfolio(data: Partial<Portfolio>): Promise<ApiResponse<Portfolio>> {
    // Backend expects payload as array
    const response = await apiClient.patch(API_ENDPOINTS.PORTFOLIO.UPDATE, [data]);
    return response.data;
  },
};
