import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { FileX, Search, Inbox, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';

type EmptyStateType = 'no-data' | 'no-results' | 'empty' | 'error';

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const defaultContent: Record<EmptyStateType, { title: string; description: string; Icon: React.ElementType }> = {
  'no-data': {
    title: 'No data available',
    description: 'There is no data to display at the moment.',
    Icon: Inbox,
  },
  'no-results': {
    title: 'No results found',
    description: 'Try adjusting your search or filter criteria.',
    Icon: Search,
  },
  empty: {
    title: 'Nothing here yet',
    description: 'Start by adding some content.',
    Icon: Package,
  },
  error: {
    title: 'Something went wrong',
    description: 'We encountered an error loading the content.',
    Icon: FileX,
  },
};

export const EmptyState = ({
  type = 'no-data',
  title,
  description,
  icon,
  action,
  size = 'md',
  className,
}: EmptyStateProps) => {
  const content = defaultContent[type];
  const IconComponent = content.Icon;
  
  const sizeClasses = {
    sm: 'py-6 px-3',
    md: 'py-12 px-4',
    lg: 'py-16 px-6',
  };
  
  const iconSizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex flex-col items-center justify-center text-center',
        sizeClasses[size],
        className
      )}
    >
      <div className="rounded-full bg-muted p-4 mb-4">
        {icon || <IconComponent className={cn(iconSizeClasses[size], 'text-muted-foreground')} />}
      </div>
      <h3 className={cn('font-semibold mb-2', size === 'sm' ? 'text-base' : 'text-lg')}>
        {title || content.title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-4">
        {description || content.description}
      </p>
      {action && (
        <Button onClick={action.onClick} variant="outline">
          {action.label}
        </Button>
      )}
    </motion.div>
  );
};
