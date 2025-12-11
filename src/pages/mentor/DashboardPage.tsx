import { PageHeader, EmptyState } from '@/components/common';
import { LayoutDashboard } from 'lucide-react';

const MentorDashboardPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Mentor Dashboard"
        description="Overview of your teaching activities"
      />
      <EmptyState
        icon={<LayoutDashboard className="h-8 w-8" />}
        title="Mentor Dashboard"
        description="Mentor features coming soon"
      />
    </div>
  );
};

export default MentorDashboardPage;
