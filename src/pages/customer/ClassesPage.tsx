import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, ArrowUpDown, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { PaginationControls } from '@/components/ui/pagination';
import { FeaturedClassCard, ClassCard } from '@/components/cards';
import { PageHeader, EmptyState } from '@/components/common';
import { classesService } from '@/api';
import { useBatchStore } from '@/store';
import type { Class, ClassFilters } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import CustomerCalendar from '@/components/customer/CustomerCalendar';

type FilterValue = 'all' | 'live' | 'upcoming' | 'completed';
type SortOption = 'title' | 'createdAt' | 'startDate';

const ClassesPage = () => {
  const [statusFilter, setStatusFilter] = useState<FilterValue>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>('startDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const pageSize = 10;

  const { selectedBatchId } = useBatchStore();

  const filters: ClassFilters & { sortBy?: SortOption; sortOrder?: 'asc' | 'desc' } = {
    Status:
      statusFilter === 'all'
        ? undefined
        : statusFilter === 'upcoming'
          ? 'UPCOMING'
          : statusFilter === 'completed'
            ? 'COMPLETED'
            : statusFilter === 'live'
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

  // Get featured class (first live or upcoming class)
  const featuredClass = filteredClasses.find(
    (c: Class) => c.status === 'JOIN' || c.status === 'UPCOMING'
  );

  // Remaining classes (excluding featured)
  const remainingClasses = featuredClass
    ? filteredClasses.filter((c: Class) => c.id !== featuredClass.id)
    : filteredClasses;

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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex gap-3 w-full sm:w-auto">
          {/* Status Filter */}
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as FilterValue)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          {/* Search */}
          <div className="relative flex-1 sm:flex-none">
            <Input
              placeholder="Search classes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 sm:w-64"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        {/* Sort Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Sort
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
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-6">
          {/* Featured skeleton */}
          <div className="rounded-lg border p-8">
            <div className="flex gap-6">
              <Skeleton className="h-64 w-80 rounded-lg" />
              <div className="flex-1 space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-12 w-32 mt-6" />
              </div>
            </div>
          </div>
          {/* List skeletons */}
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="rounded-lg border p-4">
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredClasses.length > 0 ? (
        <>
          {/* Featured Class */}
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
            {featuredClass && <FeaturedClassCard classData={featuredClass} />}
            <CustomerCalendar />
          </div>

          {/* Remaining Classes */}
          {remainingClasses.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">All Classes</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {remainingClasses.map((classItem: Class) => (
                  <ClassCard
                    key={classItem.id}
                    classData={classItem}
                    variant="compact"
                  />
                ))}
              </div>
            </div>
          )}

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
