import { PageHeader, EmptyState } from '@/components/common';
import { Search } from 'lucide-react';

const ExplorePage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Explore"
        description="Discover new courses and workshops"
      />
      <EmptyState
        icon={<Search className="h-8 w-8" />}
        title="Explore Courses"
        description="Browse available courses and workshops - Coming soon"
      />
    </div>
  );
};

export default ExplorePage;
