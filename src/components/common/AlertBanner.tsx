import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type AlertType = 'info' | 'success' | 'warning' | 'error';

interface AlertBannerProps {
  type?: AlertType;
  title?: string;
  message: string;
  onDismiss?: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const alertConfig: Record<AlertType, { Icon: React.ElementType; bgClass: string; iconClass: string }> = {
  info: {
    Icon: Info,
    bgClass: 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-900',
    iconClass: 'text-blue-600 dark:text-blue-400',
  },
  success: {
    Icon: CheckCircle,
    bgClass: 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-900',
    iconClass: 'text-green-600 dark:text-green-400',
  },
  warning: {
    Icon: AlertTriangle,
    bgClass: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-900',
    iconClass: 'text-yellow-600 dark:text-yellow-400',
  },
  error: {
    Icon: AlertCircle,
    bgClass: 'bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-900',
    iconClass: 'text-red-600 dark:text-red-400',
  },
};

export const AlertBanner = ({
  type = 'info',
  title,
  message,
  onDismiss,
  action,
  className,
}: AlertBannerProps) => {
  const config = alertConfig[type];
  const Icon = config.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        'rounded-lg border p-4',
        config.bgClass,
        className
      )}
    >
      <div className="flex gap-3">
        <Icon className={cn('h-5 w-5 shrink-0 mt-0.5', config.iconClass)} />
        <div className="flex-1 min-w-0">
          {title && <p className="font-medium mb-1">{title}</p>}
          <p className="text-sm text-muted-foreground">{message}</p>
          {action && (
            <Button
              variant="link"
              className="h-auto p-0 mt-2"
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}
        </div>
        {onDismiss && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={onDismiss}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
};
