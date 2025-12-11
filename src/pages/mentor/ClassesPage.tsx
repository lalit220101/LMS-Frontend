import { PageHeader, EmptyState } from '@/components/common';
import { Calendar } from 'lucide-react';

const MentorClassesPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="My Classes"
        description="Manage your scheduled classes"
      />
      <EmptyState
        icon={<Calendar className="h-8 w-8" />}
        title="Mentor Classes"
        description="Class management coming soon"
      />
    </div>
  );
};

export default MentorClassesPage;
