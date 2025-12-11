import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

type StatusType =
  | 'active'
  | 'inactive'
  | 'pending'
  | 'completed'
  | 'cancelled'
  | 'expired'
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'draft'
  | 'published'
  | 'live'
  | 'upcoming'
  | 'in-progress'
  | 'submitted'
  | 'graded'
  | 'overdue';

interface StatusBadgeProps {
  status: StatusType | string;
  className?: string;
  size?: 'sm' | 'md';
}

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  active: { label: 'Active', variant: 'default' },
  inactive: { label: 'Inactive', variant: 'secondary' },
  pending: { label: 'Pending', variant: 'outline' },
  completed: { label: 'Completed', variant: 'default' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
  expired: { label: 'Expired', variant: 'secondary' },
  success: { label: 'Success', variant: 'default' },
  error: { label: 'Error', variant: 'destructive' },
  warning: { label: 'Warning', variant: 'outline' },
  info: { label: 'Info', variant: 'secondary' },
  draft: { label: 'Draft', variant: 'secondary' },
  published: { label: 'Published', variant: 'default' },
  live: { label: 'Live', variant: 'default' },
  upcoming: { label: 'Upcoming', variant: 'outline' },
  'in-progress': { label: 'In Progress', variant: 'outline' },
  submitted: { label: 'Submitted', variant: 'default' },
  graded: { label: 'Graded', variant: 'default' },
  overdue: { label: 'Overdue', variant: 'destructive' },
};

export const StatusBadge = ({ status, className, size = 'md' }: StatusBadgeProps) => {
  const config = statusConfig[status] || { label: status, variant: 'secondary' as const };

  return (
    <Badge
      variant={config.variant}
      className={cn(
        size === 'sm' && 'text-xs px-1.5 py-0',
        className
      )}
    >
      {config.label}
    </Badge>
  );
};
