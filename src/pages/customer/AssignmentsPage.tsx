import { useState } from 'react';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Filter, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { AssignmentCard } from '@/components/cards';
import { PageHeader, EmptyState } from '@/components/common';
import { assignmentsService } from '@/api';
import type { Assignment, AssignmentFilters } from '@/types';

type ViewMode = 'grid' | 'list';
type TabValue = 'all' | 'pending' | 'submitted' | 'approved';

const AssignmentsPage = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeTab, setActiveTab] = useState<TabValue>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filters: AssignmentFilters = {
    status: activeTab === 'all' ? undefined : activeTab,
  };

  const { data: assignments, isLoading } = useQuery({
    queryKey: ['assignments', filters],
    queryFn: async () => {
      const response = await assignmentsService.getAssignments(filters);

      console.log("respons   --- e" ,response)
      return response || [];
    },
  });

  const filteredAssignments = assignments?.filter((assignment: Assignment) =>
    assignment.title.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  console.log("assignments -- ", assignments)
  console.log("filteredAssignments -- ", filteredAssignments)

  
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
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="submitted">Submitted</TabsTrigger>
            <TabsTrigger value="graded">Graded</TabsTrigger>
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
      {isLoading ? (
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
      ) : (
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title="No assignments found"
          description={
            searchQuery 
              ? "Try adjusting your search query" 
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
