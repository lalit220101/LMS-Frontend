import { PageHeader, EmptyState } from '@/components/common';
import { Users } from 'lucide-react';

const MentorStudentsPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Students"
        description="View and manage your students"
      />
      <EmptyState
        icon={<Users className="h-8 w-8" />}
        title="Student Management"
        description="Student features coming soon"
      />
    </div>
  );
};

export default MentorStudentsPage;
