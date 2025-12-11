import { useEffect } from 'react';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, BookOpen, Award, Clock, ArrowRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/cards';
import { PageHeader, EmptyState, ProgressBar } from '@/components/common';
import { useAuthStore, useBatchStore } from '@/store';
import { customerService } from '@/api';
import { ROUTES } from '@/routes';

const DashboardPage = () => {
  const { customer } = useAuthStore();
  const { setBatches, selectedBatchId } = useBatchStore();

  // Fetch dashboard stats
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await customerService.getDashboardStats();
      // The API returns data as an array, take the first element
      return response[0];
    },
  });

  // Update batch store when stats data is loaded
  useEffect(() => {
    if (statsData?.batches) {
      setBatches(statsData.batches);
    }
  }, [statsData?.batches, setBatches]);

  // Get the selected batch or all batches for upcoming classes
  const selectedBatch = statsData?.batches?.find(b => b.batchId === selectedBatchId);
  
  // Extract upcoming classes from selected batch or all batches
  const upcomingClasses = selectedBatch
    ? selectedBatch.upcomingClasses.map(classItem => ({
        ...classItem,
        batchName: selectedBatch.batchName,
        course: selectedBatch.course
      })).slice(0, 3)
    : statsData?.batches?.flatMap(batch => 
        batch.upcomingClasses.map(classItem => ({
          ...classItem,
          batchName: batch.batchName,
          course: batch.course
        }))
      ).sort((a, b) => new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime())
       .slice(0, 3) || [];

  // Calculate progress percentages from stats
  const courseProgress = statsData 
    ? Math.round((statsData.classesAttended / Math.max(statsData.totalClasses, 1)) * 100)
    : 0;
  const assignmentProgress = statsData 
    ? Math.round((statsData.approvedAssignments / Math.max(statsData.totalAssignments, 1)) * 100)
    : 0;

  return (
    <div className="space-y-8 mt-20">
      <PageHeader 
        title={`Welcome back, ${customer?.name || 'Student'}!`}
        description="Here's what's happening with your learning journey"
      />

      {/* Stats Grid */}
      <motion.div 
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0 }}
            >
              <StatCard 
                title="Total Classes"
                value={statsData?.totalClasses || 0}
                icon={Calendar}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <StatCard 
                title="Classes Attended"
                value={statsData?.classesAttended || 0}
                icon={BookOpen}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <StatCard 
                title="Submitted Assignments"
                value={statsData?.submittedAssignments || 0}
                icon={FileText}
              /> 
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <StatCard 
                title="Approved Assignments"
                value={statsData?.approvedAssignments || 0}
                icon={Award}
              />
            </motion.div>
          </>
        )}
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Classes */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Upcoming Classes</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to={ROUTES.CUSTOMER.CLASSES}>
                  View all <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded" />
                      <div className="flex-1">
                        <Skeleton className="h-4 w-3/4 mb-2" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : upcomingClasses && upcomingClasses.length > 0 ? (
                <div className="space-y-4">
                  {upcomingClasses.map((classItem) => (
                    <Link
                      key={classItem.id}
                      to={`${ROUTES.CUSTOMER.CLASSES}/${classItem.id}`}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded bg-primary/10 text-primary">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{classItem.topic}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(classItem.startDateTime).toLocaleDateString()} at {new Date(classItem.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-xs text-muted-foreground">{classItem.batchName}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Calendar className="h-6 w-6" />}
                  title="No upcoming classes"
                  description="You don't have any upcoming classes scheduled"
                  size="sm"
                />
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Pending Assignments */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Pending Assignments</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to={ROUTES.CUSTOMER.ASSIGNMENTS}>
                  View all <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={<FileText className="h-6 w-6" />}
                title="No pending assignments"
                description="You're all caught up!"
                size="sm"
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Learning Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Learning Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Course Completion</span>
                  <span className="text-muted-foreground">
                    {courseProgress}%
                  </span>
                </div>
                <ProgressBar value={courseProgress} />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Assignment Approval</span>
                  <span className="text-muted-foreground">
                    {assignmentProgress}%
                  </span>
                </div>
                <ProgressBar value={assignmentProgress} />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
