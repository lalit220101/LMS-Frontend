import { useState } from 'react';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Filter, Grid, List, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { PaginationControls } from '@/components/ui/pagination';
import { ClassCard } from '@/components/cards';
import { PageHeader, EmptyState } from '@/components/common';
import { classesService } from '@/api';
import { useBatchStore } from '@/store';
import type { Class, ClassFilters } from '@/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type ViewMode = 'grid' | 'list';
type TabValue = 'live' | 'all' | 'upcoming' | 'completed';
type SortOption = 'title' | 'createdAt' | 'startDate';

const ClassesPage = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeTab, setActiveTab] = useState<TabValue>('live');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>('startDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const pageSize = 10;
  
  const { selectedBatchId } = useBatchStore();

  const filters: ClassFilters & { sortBy?: SortOption; sortOrder?: 'asc' | 'desc' } = {
    Status:
      activeTab === 'all'
        ? undefined
        : activeTab === 'upcoming'
        ? 'UPCOMING'
        : activeTab === 'completed'
        ? 'COMPLETED'
        : activeTab === 'live'
        ? 'JOIN'
        : undefined,
    batchId: selectedBatchId || undefined,
    sortBy,
    sortOrder,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['classes', selectedBatchId, currentPage, sortBy, sortOrder, filters],
    queryFn: async () => {
      const response = await classesService.getClassesPaginated(
        currentPage,
        pageSize,
        filters
      );
      return response;
    },
    enabled: !!selectedBatchId,
  });

  const classes = data?.data || [];
  const totalClasses = data?.total || 0;
  const totalPages = Math.ceil(totalClasses / pageSize);

  const filteredClasses = classes.filter((classItem: Class) =>
    classItem.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortOptions = [
    { value: 'title' as const, label: 'Title' },
    { value: 'startDate' as const, label: 'Start Date' },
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
    <div className="space-y-6 mt-20">
      <PageHeader 
        title="My Classes"
        description="View and manage your enrolled classes"
      />

      {/* Filters and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)}>
          <TabsList>
              <TabsTrigger value="live">Live</TabsTrigger>
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="all">All Classes</TabsTrigger>
            </TabsList>
        </Tabs>

        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Input
              placeholder="Search classes..."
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

      {/* Classes Grid/List */}
      {isLoading ? (
        <div className={viewMode === 'grid' 
          ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' 
          : 'space-y-4'
        }>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-lg border p-4">
              <Skeleton className="h-40 w-full rounded-md mb-4" />
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredClasses.length > 0 ? (
        <>
          <motion.div 
            className={viewMode === 'grid' 
              ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3' 
              : 'space-y-4'
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {filteredClasses.map((classItem: Class, index: number) => (
              <motion.div
                key={classItem.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ClassCard 
                  classData={classItem} 
                  variant={viewMode === 'list' ? 'horizontal' : 'default'}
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
          icon={<Calendar className="h-8 w-8" />}
          title="No classes found"
          description={
            searchQuery 
              ? "Try adjusting your search query" 
              : !selectedBatchId
              ? "Please select a batch to view classes"
              : "You haven't enrolled in any classes yet"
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

export default ClassesPage;
