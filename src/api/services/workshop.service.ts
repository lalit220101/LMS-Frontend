import { API_ENDPOINTS } from '../endpoints';
import client from '../client';
import type { WorkshopResponse } from '@/types';

export const WorkshopService = {
    getWorkshops: async (
        page = 1,
        pageSize = 10,
        status: 'UPCOMING' | 'COMPLETED' | 'ONGOING' = 'UPCOMING',
        sortBy = 'liveDate',
        sortDirection: 'ASC' | 'DESC' = 'ASC'
    ): Promise<WorkshopResponse> => {
        const response = await client.get(API_ENDPOINTS.WORKSHOP.LIST, {
            params: {
                Page: page,
                PageSize: pageSize,
                status,
                sortBy,
                sortDirection,
            },
        });
        return response.data;
    },

    getDetails: async (id: string) => {
        const response = await client.get(`${API_ENDPOINTS.WORKSHOP.DETAILS}/${id}`);
        return response.data;
    },
};
