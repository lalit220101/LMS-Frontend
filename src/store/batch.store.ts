import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { customerService } from '@/api';

export interface Batch {
  batchId: string;
  batchName: string;
  course: string;
  startDateTime: string;
  upcomingClasses: Array<{
    id: string;
    topic: string;
    startDateTime: string;
    endDateTime: string;
    isInteractive: boolean;
    description: string;
    metaInfo: {
      zoomClassId: string;
      zoomClassJoiningLink: string;
    };
  }>;
}

interface BatchState {
  // State
  batches: Batch[];
  selectedBatchId: string | null;
  
  // Computed
  selectedBatch: Batch | null;
  
  // Actions
  setBatches: (batches: Batch[]) => void;
  selectBatch: (batchId: string | null) => void;
  clearBatches: () => void;
  loadBatches: () => Promise<void>;
}

const initialState = {
  batches: [] as Batch[],
  selectedBatchId: null as string | null,
};

export const useBatchStore = create<BatchState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // Computed getter for selected batch
      get selectedBatch() {
        const { batches, selectedBatchId } = get();
        if (!selectedBatchId) return null;
        return batches.find(b => b.batchId === selectedBatchId) || null;
      },
      
      setBatches: (batches) => {
        const currentSelectedId = get().selectedBatchId;
        // If no batch is selected, or the selected batch is not in the new list,
        // select the first batch with upcoming classes, or the first batch
        let newSelectedId = currentSelectedId;
        
        if (!currentSelectedId || !batches.find(b => b.batchId === currentSelectedId)) {
          // Find first batch with upcoming classes
          const batchWithClasses = batches.find(b => b.upcomingClasses.length > 0);
          newSelectedId = batchWithClasses?.batchId || batches[0]?.batchId || null;
        }
        
        set({ batches, selectedBatchId: newSelectedId });
      },
      
      selectBatch: (batchId) => {
        set({ selectedBatchId: batchId });
      },
      
      clearBatches: () => {
        set(initialState);
      },

      loadBatches: async () => {
        try {
          const response = await customerService.getDashboardStats();
          
          // Check if response has the expected structure
          if (Array.isArray(response) && response.length > 0) {
            const statsData = response[0];
            
            if (statsData?.batches) {
              get().setBatches(statsData.batches);
            }
          }
        } catch (error) {
          console.error('Failed to load batches:', error);
        }
      },
    }),
    {
      name: 'batch-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedBatchId: state.selectedBatchId,
      }),
    }
  )
);

// Selectors for optimized re-renders
export const selectBatches = (state: BatchState) => state.batches;
export const selectSelectedBatchId = (state: BatchState) => state.selectedBatchId;
export const selectSelectedBatch = (state: BatchState) => {
  const { batches, selectedBatchId } = state;
  if (!selectedBatchId) return null;
  return batches.find(b => b.batchId === selectedBatchId) || null;
};
