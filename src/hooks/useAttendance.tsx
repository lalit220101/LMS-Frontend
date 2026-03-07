import { useQuery } from '@tanstack/react-query';
import { customerService } from '@/api';
import { useAuthStore } from '@/store';

export const useAttendance = (batchId?: string | null) => {
    const { user } = useAuthStore();

    return useQuery({
        queryKey: ['attendance', batchId],
        queryFn: async () => {
            return await customerService.getAttendance(batchId);
        },
        enabled: !!user,
    });
};
