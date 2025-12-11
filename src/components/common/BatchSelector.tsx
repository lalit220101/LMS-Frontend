import { useEffect } from 'react';
import { Check, ChevronsUpDown, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useBatchStore } from '@/store';

export const BatchSelector = () => {
  const { batches, selectedBatchId, selectBatch, loadBatches } = useBatchStore();

  console.log('Batches in BatchSelector:', batches);

  // Load batches if not already loaded
  useEffect(() => {
    if (batches.length === 0) {
      loadBatches();
    }
  }, [batches.length, loadBatches]);

  // Get the selected batch
  const selectedBatch = batches.find(b => b.batchId === selectedBatchId);

  // If no batches, don't render
  if (batches.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
        
      <DropdownMenuTrigger asChild>
        <Button
          variant="default"
          role="combobox"
          className="w-[200px] lg:w-[280px] justify-between"
        >
          <div className="flex items-center gap-2 truncate">
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {selectedBatch ? selectedBatch.batchName : 'Select batch...'}
            </span>
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[280px]" align="start">
        <DropdownMenuLabel>Your Batches</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {batches.map((batch) => (
          <DropdownMenuItem
            key={batch.batchId}
            onClick={() => selectBatch(batch.batchId)}
            className="cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex flex-col">
                <span className="font-medium truncate max-w-[200px]">
                  {batch.batchName}
                </span>
                <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                  {batch.course}
                </span>
              </div>
              <Check
                className={cn(
                  'ml-2 h-4 w-4 shrink-0',
                  selectedBatchId === batch.batchId ? 'opacity-100' : 'opacity-0'
                )}
              />
            </div>
          </DropdownMenuItem>
        ))}
        {batches.length > 1 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => selectBatch(null)}
              className="cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-muted-foreground">View All Batches</span>
                <Check
                  className={cn(
                    'ml-2 h-4 w-4 shrink-0',
                    selectedBatchId === null ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </div>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
