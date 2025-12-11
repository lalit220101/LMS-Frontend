import { PageHeader, EmptyState } from '@/components/common';
import { Video } from 'lucide-react';

const ClassVideoPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Class Recording"
        description="Watch the class recording"
      />
      <EmptyState
        icon={<Video className="h-8 w-8" />}
        title="Video Player"
        description="Video player component coming soon"
      />
    </div>
  );
};

export default ClassVideoPage;
