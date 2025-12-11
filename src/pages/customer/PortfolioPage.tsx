import { PageHeader, EmptyState } from '@/components/common';
import { FolderOpen } from 'lucide-react';

const PortfolioPage = () => {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Portfolio"
        description="Showcase your work and achievements"
      />
      <EmptyState
        icon={<FolderOpen className="h-8 w-8" />}
        title="Portfolio Builder"
        description="Build your professional portfolio - Coming soon"
      />
    </div>
  );
};

export default PortfolioPage;
