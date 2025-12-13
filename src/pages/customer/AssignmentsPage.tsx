import { useState } from 'react';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Filter, Grid, List, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { PaginationControls } from '@/components/ui/pagination';
import { AssignmentCard } from '@/components/cards';
import { PageHeader, EmptyState } from '@/components/common';
import { assignmentsService } from '@/api';
import type { Assignment, AssignmentFilters } from '@/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useBatchStore } from '@/store';

type ViewMode = 'grid' | 'list';
type TabValue = 'all' | 'pending' | 'submitted' | 'approved';
type SortOption = 'title' | 'createdAt' | 'dueDate';

const AssignmentsPage = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeTab, setActiveTab] = useState<TabValue>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const pageSize = 10;

  const { selectedBatchId } = useBatchStore();

  const filters: AssignmentFilters & { sortBy?: SortOption; sortOrder?: 'asc' | 'desc' } = {
    status: activeTab === 'all' ? undefined : activeTab,
    batchId: selectedBatchId || undefined,
    sortBy,
    sortOrder,
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['assignments', selectedBatchId, currentPage, sortBy, sortOrder, filters],
    queryFn: async () => {
      const response = await assignmentsService.getAssignmentsPaginated(
        currentPage,
        pageSize,
        filters
      );
      return response;
    },
    enabled: !!selectedBatchId,
  });

  const assignments = data?.data || [];
  const totalAssignments = data?.total || 0;
  const totalPages = Math.ceil(totalAssignments / pageSize);

  // First filter by tab status (client-side fallback) then by search query
  const statusFiltered = activeTab === 'all' ? assignments : assignments.filter((a: Assignment) => a.status === activeTab);
  const filteredAssignments = statusFiltered.filter((assignment: Assignment) =>
    assignment.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  console.log('Filtered Assignments:', filteredAssignments);

  const sortOptions = [
    { value: 'title' as const, label: 'Title' },
    { value: 'dueDate' as const, label: 'Due Date' },
    { value: 'createdAt' as const, label: 'Created Date' },
  ];

  const handleSortChange = (newSortBy: SortOption) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 mt-10">
      <PageHeader 
        title="Assignments"
        description="View and submit your assignments"
      />

      {/* Filters and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)}>
          <TabsList>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="submitted">Submitted</TabsTrigger>
            <TabsTrigger value="graded">Graded</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Input
              placeholder="Search assignments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 sm:w-64"
            />
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          
          {/* Sort Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <ArrowUpDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {sortOptions.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => handleSortChange(option.value)}
                  className="cursor-pointer"
                >
                  {option.label}
                  {sortBy === option.value && (
                    <span className="ml-2">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex border rounded-md">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Assignments Grid/List */}
      {(isLoading || isFetching) ? (
        <div className={viewMode === 'grid' 
          ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' 
          : 'space-y-4'
        }>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-lg border p-4">
              <Skeleton className="h-4 w-3/4 mb-4" />
              <Skeleton className="h-3 w-full mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredAssignments.length > 0 ? (
        <>
          <motion.div 
            className={viewMode === 'grid' 
              ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' 
              : 'space-y-4'
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {filteredAssignments.map((assignment: Assignment, index: number) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <AssignmentCard 
                  assignment={assignment}
                  variant={viewMode === 'list' ? 'compact' : 'default'}
                />
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      ) : (
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title="No assignments found"
          description={
            searchQuery 
              ? "Try adjusting your search query" 
              : !selectedBatchId
              ? "Please select a batch to view assignments"
              : "No assignments available at the moment"
          }
          action={
            searchQuery 
              ? { label: 'Clear search', onClick: () => setSearchQuery('') }
              : undefined
          }
        />
      )}
    </div>
  );
};

export default AssignmentsPage;
