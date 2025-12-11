import { PageHeader, EmptyState } from '@/components/common';
import { MessageCircle } from 'lucide-react';

const MentorDoubtsPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Doubts"
        description="Respond to student doubts"
      />
      <EmptyState
        icon={<MessageCircle className="h-8 w-8" />}
        title="Doubt Resolution"
        description="Doubt management coming soon"
      />
    </div>
  );
};

export default MentorDoubtsPage;
