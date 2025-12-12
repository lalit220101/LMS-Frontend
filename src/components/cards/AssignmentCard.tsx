import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common';
import { ROUTES, generateRoute } from '@/routes';
import type { Assignment } from '@/types';

interface AssignmentCardProps {
  assignment: Assignment;
  variant?: 'default' | 'compact';
  className?: string;
}

export const AssignmentCard = ({
  assignment,
  variant = 'default',
  className,
}: AssignmentCardProps) => {
  const assignmentUrl = generateRoute(ROUTES.CUSTOMER.ASSIGNMENT_DETAIL, {
    assignmentId: assignment.id,
  });

  console.log( " assignmentUrl in AssignmentCard: ", assignmentUrl );

  // Format deadline
  const formatDeadline = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) {
      return { text: 'Overdue', isUrgent: true };
    }
    if (days === 0) {
      return { text: 'Due today', isUrgent: true };
    }
    if (days === 1) {
      return { text: 'Due tomorrow', isUrgent: true };
    }
    if (days <= 7) {
      return { text: `Due in ${days} days`, isUrgent: false };
    }
    return {
      text: date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      }),
      isUrgent: false,
    };
  };

  const deadline = formatDeadline(assignment.dueDate);

  // Get status badge
  const getStatus = () => {
    if (assignment.status === 'graded') return 'graded';
    if (assignment.status === 'submitted') return 'submitted';
    if (new Date(assignment.dueDate) < new Date()) return 'overdue';
    return 'pending';
  };

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
      >
        <Link to={assignmentUrl}>
          <Card className={cn('hover:shadow-md transition-shadow', className)}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">{assignment.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {assignment.courseName}
                  </p>
                </div>
                <StatusBadge status={getStatus()} size="sm" />
              </div>
              <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span className={cn(deadline.isUrgent && 'text-destructive font-medium')}>
                  {deadline.text}
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={cn('hover:shadow-lg transition-all', className)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <StatusBadge status={getStatus()} />
          </div>

          <h3 className="font-semibold mt-4 line-clamp-2">{assignment.title}</h3>
          
          {assignment.description && (
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
              {assignment.description}
            </p>
          )}

          <div className="flex flex-wrap gap-3 mt-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              {assignment.courseName}
            </span>
            <span className={cn(
              'flex items-center gap-1',
              deadline.isUrgent && 'text-destructive font-medium'
            )}>
              <Calendar className="h-4 w-4" />
              {deadline.text}
            </span>
          </div>

          {assignment.maxMarks && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Marks</span>
                <span className="font-medium">{assignment.maxMarks}</span>
              </div>
              {assignment.obtainedMarks !== undefined && (
                <div className="flex justify-between text-sm mt-1">
                  <span className="text-muted-foreground">Your Score</span>
                  <span className="font-medium text-primary">
                    {assignment.obtainedMarks}/{assignment.maxMarks}
                  </span>
                </div>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="p-6 pt-0">
          <Button asChild className="w-full" variant={getStatus() === 'pending' ? 'default' : 'outline'}>
            <Link to={assignmentUrl}>
              {assignment.status === 'graded'
                ? 'View Feedback'
                : assignment.status === 'submitted'
                ? 'View Submission'
                : 'Start Assignment'}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};
