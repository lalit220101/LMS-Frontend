import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, ArrowRight, GraduationCap, SquareArrowOutUpRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/cards';
import { PageHeader, EmptyState, ProgressBar } from '@/components/common';
import { useAuthStore, useBatchStore } from '@/store';
import { customerService, classesService } from '@/api';
import CustomerCalendar from '@/components/customer/CustomerCalendar';
import type { Class } from '@/types';
import { ROUTES } from '@/routes';

const DashboardPage = () => {
  const { customer, user } = useAuthStore();
  const navigate = useNavigate();
  const { setBatches, selectedBatchId } = useBatchStore();

  // Fetch university enrollments
  const { data: universityEnrollments } = useQuery({
    queryKey: ['university-enrollments'],
    queryFn: async () => {
      return await customerService.getUniversityEnrollments();
    },
    enabled: !!user,
  });

  console.log("universityEnrollments ", universityEnrollments);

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

  // Fetch one LIVE (JOIN) class and up to two UPCOMING classes for the selected batch.
  // If a JOIN class exists, show JOIN + first UPCOMING. If no JOIN, show first two UPCOMING.
  type ApiListResp = { data: Class[]; total: number };

  const { data: liveResp } = useQuery<ApiListResp>({
    queryKey: ['classes', 'live', selectedBatchId],
    queryFn: async () => {
      if (!selectedBatchId) return { data: [], total: 0 };
      return await classesService.getClassesPaginated(1, 1, { Status: 'JOIN', batchId: selectedBatchId });
    },
    enabled: !!selectedBatchId,
  });

  const { data: upcomingResp } = useQuery<ApiListResp>({
    queryKey: ['classes', 'upcoming-dashboard', selectedBatchId],
    queryFn: async () => {
      if (!selectedBatchId) return { data: [], total: 0 };
      return await classesService.getClassesPaginated(1, 3, { Status: 'UPCOMING', batchId: selectedBatchId });
    },
    enabled: !!selectedBatchId,
  });

  const liveItems = liveResp?.data || [];
  const upcomingItems = upcomingResp?.data || [];

  const getStatusStyles = (raw?: unknown) => {
    const s = String(raw ?? '').toUpperCase() || 'UPCOMING'
    const map: Record<string, { icon: string; pill: string }> = {
      // Only JOIN should be highlighted (green). Others use neutral/card shade to match ClassesPage cards.
      JOIN: { icon: 'bg-emerald-600 text-white', pill: 'bg-emerald-100 text-emerald-800' },
      UPCOMING: { icon: 'bg-primary/10 text-primary', pill: 'bg-primary/10 text-primary' },
      COMPLETED: { icon: 'bg-primary/10 text-primary', pill: 'bg-primary/10 text-primary' },
      CANCELLED: { icon: 'bg-primary/10 text-primary', pill: 'bg-primary/10 text-primary' },
    }
    return map[s] ?? { icon: 'bg-primary/10 text-primary', pill: 'bg-primary/10 text-primary' }
  }



  // Fetch batch-level progress (total / completed / upcoming) and compute course progress
  const { data: batchProgress } = useQuery({
    queryKey: ['batch', 'progress', selectedBatchId],
    queryFn: async () => {
      if (!selectedBatchId) return { totalClasses: 0, completedClasses: 0, upcomingClasses: 0 };
      return await classesService.getBatchProgress(selectedBatchId);
    },
    enabled: !!selectedBatchId,
  });

  // Calculate progress percentages from batch progress (fallback to statsData if not available)
  const courseProgress = batchProgress
    ? Math.round((batchProgress.completedClasses / Math.max(batchProgress.totalClasses, 1)) * 100)
    : statsData
      ? Math.round((statsData.classesAttended / Math.max(statsData.totalClasses, 1)) * 100)
      : 0;

  // Carousel state for university affiliations
  const [currentUniversityIndex, setCurrentUniversityIndex] = useState(0);

  // Auto-rotate carousel every 5 seconds
  useEffect(() => {
    if (!universityEnrollments || universityEnrollments.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentUniversityIndex((prev) =>
        (prev + 1) % universityEnrollments.length
      );
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, [universityEnrollments]);

  return (
    <div className="space-y-8 mt-20">
      <PageHeader
        title={`Welcome back, ${customer?.name || 'Student'}!`}
        description="Here's what's happening with your learning journey"
      />

      {/* University Information Banner - Only shown for university authenticated users */}
      {user?.authSource === 'UNIVERSITY' && user?.universityContext && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-primary/20 bg-linear-to-r from-primary/5 via-primary/10 to-primary/5">
            <CardContent className="px-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-semibold">{user.universityContext.universityName}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                      {user.universityContext.universityCode}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                    {user.universityContext.enrollmentNumber && (
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium">Enrollment:</span>
                        <span>{user.universityContext.enrollmentNumber}</span>
                      </div>
                    )}
                    {user.universityContext.department && (
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium">Department:</span>
                        <span>{user.universityContext.department}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    You're accessing content exclusive to {user.universityContext.universityName} students
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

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
                title="Class Attendance"
                value={`${batchProgress?.completedClasses ?? statsData?.classesAttended ?? 0} / ${batchProgress?.totalClasses ?? statsData?.totalClasses ?? 0}`}
                icon={Calendar}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <StatCard
                title="Upcoming Classes"
                value={batchProgress?.upcomingClasses ?? 0}
                icon={Clock}
              />
            </motion.div>
            {/* <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <StatCard
                title="Assignments Submitted"
                value={`${statsData?.submittedAssignments || 0} / ${statsData?.totalAssignments || 0}`}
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
            </motion.div> */}

            {/* University Affiliations Carousel */}
            {universityEnrollments && universityEnrollments.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="col-span-1 md:col-span-2 relative"
              >
                <Card className='bg-transparent border-none p-0'>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 ">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-primary" />
                      University Exclusive
                    </CardTitle>
                    {universityEnrollments.length > 1 && (
                      <div className="flex gap-2">
                        {universityEnrollments.map((_: any, index: number) => (
                          <button
                            key={index}
                            onClick={() => setCurrentUniversityIndex(index)}
                            className={`h-2 rounded-full transition-all ${index === currentUniversityIndex
                              ? 'w-8 bg-primary'
                              : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                              }`}
                            aria-label={`Go to university ${index + 1}`}
                          />
                        ))}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className='p-0'>
                    <div className="relative overflow-hidden">
                      <motion.div
                        key={currentUniversityIndex}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.5 }}
                      >
                        {(() => {
                          const university = universityEnrollments[currentUniversityIndex];
                          return (
                            <div
                              className="cursor-pointer rounded-lg border-2 border-transparent hover:border-primary transition-all p-4 bg-muted/30"
                              onClick={async () => {
                                // Logout user and redirect to university login page
                                try {
                                  // Logout the current user
                                  const { logout } = useAuthStore.getState();
                                  await logout();

                                  // Redirect to university login page with university code
                                  navigate(`${ROUTES.AUTH.UNIVERSITY_LOGIN}?code=${university.universityCode}`);
                                } catch (error) {
                                  console.error("Failed to logout and redirect to university login", error);
                                }
                              }}
                            >
                              <div className="flex flex-col items-start gap-4">
                                <div className='flex gap-4'>
                                  {university.logo ? (
                                    <img
                                      src={university.logo}
                                      alt={university.universityName}
                                      className="h-16 w-16 object-contain rounded bg-white p-2"
                                    />
                                  ) : (
                                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                      <GraduationCap className="h-8 w-8" />
                                    </div>
                                  )}
                                  <div>
                                    <h3 className="text-xl font-semibold">{university.universityName}</h3>
                                    <p className="text-sm text-muted-foreground">{university.universityCode}</p>
                                  </div>
                                </div>

                                <div className="flex-1 space-y-3 w-full">
                                  <Button className='absolute top-2 right-2' variant={"outline"} size={"icon"}> < SquareArrowOutUpRight className="h-4 w-4" /></Button>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </motion.div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </>
        )}
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Learning Progress */}
        <div className='flex flex-col gap-4'>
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
                </div>
              </CardContent>
            </Card>
          </motion.div>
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
                ) : (
                  <div className="space-y-4">
                    {/* If there's a live (JOIN) class, show it prominently with a Join button */}
                    {liveItems && liveItems.length > 0 ? (
                      (() => {
                        const live = liveItems[0] as Class;
                        const r = live as unknown as Record<string, unknown>;
                        const liveId = String(r['id'] ?? '');
                        const liveTopic = String(r['title'] ?? r['topic'] ?? r['name'] ?? 'Live Class');
                        const liveStart = (r['scheduledAt'] ?? r['startDateTime'] ?? r['startDate'] ?? r['date'] ?? null) as string | null;
                        const joinUrl = `${ROUTES.CUSTOMER.CLASSES}/${liveId}`;

                        return (
                          <div key={liveId} className="flex items-center gap-4 p-3 rounded-lg border-2 border-primary/20 bg-primary/5">
                            <div className="flex h-12 w-12 items-center justify-center rounded bg-primary text-white">
                              <Calendar className="h-6 w-6" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{liveTopic}</p>
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {liveStart ? (
                                  <>{new Date(liveStart).toLocaleDateString()} at {new Date(liveStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>
                                ) : (
                                  <>Ongoing</>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground">Live now</p>
                            </div>

                            <div className="ml-2">
                              <Link
                                to={joinUrl}
                                className="inline-flex items-center px-3 py-1.5 rounded bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
                                aria-label={`Join class ${liveTopic}`}
                              >
                                Join
                              </Link>
                            </div>
                          </div>
                        );
                      })()
                    ) : null}

                    {/* Render upcoming (non-live) classes - show up to 2 */}
                    {upcomingItems && upcomingItems.length > 0 ? (
                      <div className="space-y-4">
                        {(liveItems && liveItems.length > 0 ? upcomingItems.slice(0, 2) : upcomingItems.slice(0, 3)).map((item) => {
                          const r = item as unknown as Record<string, unknown>;
                          const id = String(r['id'] ?? '');
                          const topic = String(r['title'] ?? r['topic'] ?? r['name'] ?? '');
                          const start = (r['scheduledAt'] ?? r['startDateTime'] ?? r['startDate'] ?? r['date'] ?? null) as string | null;
                          const batch = String(r['batchName'] ?? selectedBatch?.batchName ?? '');
                          const statusRaw = r['status'] ?? r['Status'] ?? 'UPCOMING';
                          const status = String(statusRaw).toUpperCase();
                          const styles = getStatusStyles(statusRaw);

                          return (
                            <Link
                              key={id}
                              to={`${ROUTES.CUSTOMER.CLASSES}/${id}`}
                              className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted transition-colors"
                            >
                              <div className={`flex h-12 w-12 items-center justify-center rounded ${styles.icon}`}>
                                <Calendar className="h-6 w-6" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="font-medium truncate">{topic}</p>
                                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${styles.pill}`}>{status}</span>
                                </div>
                                <p className="text-sm text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {start ? (
                                    <>{new Date(start).toLocaleDateString()} at {new Date(start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>
                                  ) : (
                                    <>TBD</>
                                  )}
                                </p>
                                <p className="text-xs text-muted-foreground">{batch}</p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      (!liveItems || liveItems.length === 0) ? (
                        <EmptyState
                          icon={<Calendar className="h-6 w-6" />}
                          title="No upcoming classes"
                          description="You don't have any upcoming classes scheduled"
                          size="sm"
                        />
                      ) : null
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

        </div>


        {/* Calendar (replaces Pending Assignments) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className=''>
            <div className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">This Month — Classes</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to={ROUTES.CUSTOMER.CLASSES}>
                  View all <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            {/* Use the shared CustomerCalendar component */}
            <div>
              <CustomerCalendar />
            </div>
          </div>
        </motion.div>
      </div>


    </div>
  );
};

export default DashboardPage;
