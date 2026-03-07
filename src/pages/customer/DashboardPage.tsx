import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, ArrowRight, GraduationCap, SquareArrowOutUpRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { FeaturedClassCard } from '@/components/cards';
import { PageHeader, EmptyState, ProgressBar } from '@/components/common';
import { useAuthStore, useBatchStore } from '@/store';
import { customerService, classesService } from '@/api';
import { useAttendance } from '@/hooks/useAttendance';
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


  // Fetch batch-level progress (total / completed / upcoming) and compute course progress
  const { data: batchProgress } = useQuery({
    queryKey: ['batch', 'progress', selectedBatchId],
    queryFn: async () => {
      if (!selectedBatchId) return { totalClasses: 0, completedClasses: 0, upcomingClasses: 0 };
      return await classesService.getBatchProgress(selectedBatchId);
    },
    enabled: !!selectedBatchId,
  });

  // Fetch detailed attendance stats
  const { data: attendanceData } = useAttendance(selectedBatchId);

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
    <div className="space-y-6 sm:space-y-8 mt-20">

      <div className="flex flex-col lg:flex-row gap-6 justify-between items-start">
        <PageHeader
          title={`Welcome back, ${customer?.name || 'Student'}!`}
          description="Here's what's happening with your learning journey"
          className="flex-1"
        />

        {/* University Affiliations Carousel - Compact Header Version */}
        {universityEnrollments && universityEnrollments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="w-full lg:w-auto"
          >
            <Card className='bg-primary/5 border-none shadow-xs min-h-[50px] w-full lg:min-w-[400px] lg:max-w-md overflow-hidden'>
              <CardContent className='p-3'>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground/80">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    <span>University Exclusive</span>
                  </div>

                  {universityEnrollments.length > 1 && (
                    <div className="flex gap-1.5">
                      {universityEnrollments.map((_: any, index: number) => (
                        <button
                          key={index}
                          onClick={() => setCurrentUniversityIndex(index)}
                          className={`h-1.5 rounded-full transition-all ${index === currentUniversityIndex
                            ? 'w-6 bg-primary'
                            : 'w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                            }`}
                          aria-label={`Go to university ${index + 1}`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative overflow-hidden">
                  <AnimatePresence mode="popLayout">
                    <motion.div
                      key={currentUniversityIndex}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -50 }}
                      transition={{ duration: 0.3 }}
                    >
                      {(() => {
                        const university = universityEnrollments[currentUniversityIndex];
                        return (
                          <div
                            className="cursor-pointer group"
                            onClick={async () => {
                              try {
                                const { logout } = useAuthStore.getState();
                                await logout();
                                navigate(`${ROUTES.AUTH.UNIVERSITY_LOGIN}?code=${university.universityCode}`);
                              } catch (error) {
                                console.error("Failed to logout and redirect", error);
                              }
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <div className="shrink-0">
                                {university.logo ? (
                                  <div className="h-10 w-10 rounded-lg bg-card p-1 shadow-xs border flex items-center justify-center">
                                    <img
                                      src={university.logo}
                                      alt={university.universityName}
                                      className="max-w-full max-h-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-card border shadow-xs text-primary">
                                    <GraduationCap className="h-5 w-5" />
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                                  {university.universityName}
                                </h3>
                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                                  {university.universityCode}
                                </p>
                              </div>

                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors"
                              >
                                <SquareArrowOutUpRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })()}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>

      {/* University Information Banner - Only shown for university authenticated users */}
      {user?.authSource === 'UNIVERSITY' && user?.universityContext && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-primary/20 bg-linear-to-r from-primary/5 via-primary/10 to-primary/5">
            <CardContent className="px-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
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
        className="grid gap-4 grid-cols-2 lg:grid-cols-4"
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
              className="col-span-full lg:col-span-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0 }}
            >
              <Card className="overflow-hidden border-none bg-linear-to-br from-card to-card/50 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    {/* Left: Circular Progress */}
                    <div className="relative flex flex-col items-center justify-center">
                      <div className="relative h-32 w-32">
                        <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                          <circle
                            className="text-muted/20"
                            strokeWidth="8"
                            stroke="currentColor"
                            fill="transparent"
                            r="42"
                            cx="50"
                            cy="50"
                          />
                          <motion.circle
                            className={cn(
                              (attendanceData?.attendancePercentage ?? 0) < 75 ? "text-red-500" :
                                (attendanceData?.attendancePercentage ?? 0) < 85 ? "text-orange-500" : "text-emerald-500"
                            )}
                            strokeWidth="8"
                            strokeDasharray={264}
                            initial={{ strokeDashoffset: 264 }}
                            animate={{ strokeDashoffset: 264 - (264 * (attendanceData?.attendancePercentage ?? 0)) / 100 }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="transparent"
                            r="42"
                            cx="50"
                            cy="50"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className={cn(
                            "text-2xl font-bold tracking-tight",
                            (attendanceData?.attendancePercentage ?? 0) < 75 ? "text-red-500" :
                              (attendanceData?.attendancePercentage ?? 0) < 85 ? "text-orange-500" : "text-emerald-500"
                          )}>
                            {attendanceData?.attendancePercentage ?? 0}%
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                            Attendance
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Stats Grid */}
                    <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-6 w-full">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Present
                        </p>
                        <p className="text-2xl font-bold">{attendanceData?.present ?? 0}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Classes attended</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                          Absent
                        </p>
                        <p className="text-2xl font-bold">{attendanceData?.absent ?? 0}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Classes missed</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          Completed
                        </p>
                        <p className="text-2xl font-bold">{attendanceData?.totalClasses ?? 0}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Classes finished</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 uppercase tracking-wider">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                          Upcoming
                        </p>
                        <p className="text-2xl font-bold text-orange-500">{batchProgress?.upcomingClasses ?? 0}</p>
                        <p className="text-[10px] text-muted-foreground uppercase">Scheduled classes</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            {/* Learning Progress */}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className='col-span-1 md:col-span-2'
            >
              <Card className='py-6'>
                <CardHeader>
                  <CardTitle className="text-lg">Learning Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Classes Completed / Total</span>
                        <span className="text-muted-foreground">
                          {batchProgress?.completedClasses ?? 0} / {batchProgress?.totalClasses ?? 0} ({courseProgress}%)
                        </span>
                      </div>
                      <ProgressBar value={courseProgress} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>



          </>
        )}
      </motion.div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">

        {/* Upcoming Classes */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className='h-full'
        >
          <Card className='py-6 border-none shadow-none bg-none h-full'>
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

                  {/* Render upcoming (non-live) class using FeaturedClassCard - show max 1 */}
                  {upcomingItems && upcomingItems.length > 0 ? (
                    <div className="h-full">
                      {/* Only show upcoming if no LIVE class, consistent with previous logic */}
                      {(liveItems && liveItems.length > 0 ? [] : upcomingItems.slice(0, 1)).map((item) => (
                        <div key={item.id} className="-mx-4 -mb-4 mt-2 h-full">
                          <FeaturedClassCard
                            classData={item}
                            className="mb-0 shadow-none border-0"
                          />
                        </div>
                      ))}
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
        {/* calender section */}
        {/* <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className=''>
            <CustomerCalendar />
          </div>
        </motion.div> */}
      </div>


    </div>
  );
};

export default DashboardPage;
