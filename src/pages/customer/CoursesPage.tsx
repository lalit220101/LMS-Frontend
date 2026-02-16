import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, GraduationCap } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { CourseCard } from '@/components/cards/CourseCard';
import { BatchCard } from '@/components/cards/BatchCard';
import { coursesService } from '@/api';
import { useAuthStore } from '@/store';
import { useNavigate } from 'react-router-dom';
import type { Course, EnrichedEnrollment } from '@/types/course.types';


export function CoursesPage() {
    const navigate = useNavigate();
    const { customer } = useAuthStore();
    const [activeTab, setActiveTab] = useState<'all' | 'my-courses'>('all');

    // Fetch all courses
    const {
        data: allCoursesData,
        isLoading: isLoadingAll,
        error: allCoursesError,
    } = useQuery({
        queryKey: ['courses', 'all'],
        queryFn: () => coursesService.getAllCourses({ page: 1, limit: 50 }),
        enabled: activeTab === 'all',
    });

    // Fetch enrolled batches via enrollments endpoint
    const {
        data: myEnrollmentsData,
        isLoading: isLoadingMy,
        error: myEnrollmentsError,
    } = useQuery({
        queryKey: ['enrollments', 'my', customer?.id],
        queryFn: () => coursesService.getMyCourses(customer?.id || ''),
        enabled: activeTab === 'my-courses' && !!customer?.id,
    });

    const handleEnroll = (courseId: string) => {
        // Navigate to course detail or cart page
        navigate(`/ courses / ${courseId} `);
    };

    const handleViewDetails = (courseId: string) => {
        // Navigate to course detail page
        navigate(`/ courses / ${courseId} `);
    };

    const renderCourseGrid = (
        courses: Course[] | undefined,
        isEnrolled: boolean,
        isLoading: boolean,
        error: Error | null
    ) => {
        if (isLoading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="space-y-3">
                            <Skeleton className="h-48 w-full" />
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>
                    ))}
                </div>
            );
        }

        if (error) {
            return (
                <div className="p-4 bg-destructive/10 text-destructive rounded-md">
                    <p>
                        Failed to load courses. Please try again later.
                    </p>
                </div>
            );
        }

        if (!courses || courses.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                        {isEnrolled ? (
                            <GraduationCap className="w-8 h-8 text-muted-foreground" />
                        ) : (
                            <BookOpen className="w-8 h-8 text-muted-foreground" />
                        )}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">
                        {isEnrolled ? 'No Enrolled Courses' : 'No Courses Available'}
                    </h3>
                    <p className="text-muted-foreground max-w-md">
                        {isEnrolled
                            ? "You haven't enrolled in any courses yet. Explore available courses to get started!"
                            : 'There are no courses available at the moment. Please check back later.'}
                    </p>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                    <CourseCard
                        key={course.Id}
                        course={course}
                        isEnrolled={isEnrolled}
                        onEnroll={handleEnroll}
                        onViewDetails={handleViewDetails}
                    />
                ))}
            </div>
        );
    };

    const renderBatchGrid = (
        enrollments: EnrichedEnrollment[] | undefined,
        isLoading: boolean,
        error: Error | null
    ) => {
        console.log(`🖼️[Frontend] renderBatchGrid called with: `, {
            enrollmentsCount: enrollments?.length || 0,
            isLoading,
            hasError: !!error
        });

        if (isLoading) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="space-y-3">
                            <Skeleton className="h-48 w-full" />
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>
                    ))}
                </div>
            );
        }

        if (error) {
            console.error(`❌[Frontend] Error loading enrollments: `, error);
            return (
                <div className="p-4 bg-destructive/10 text-destructive rounded-md">
                    <p>
                        Failed to load enrolled batches. Please try again later.
                    </p>
                </div>
            );
        }

        if (!enrollments || enrollments.length === 0) {
            console.log(`ℹ️[Frontend] No enrollments to display`);
            return (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                        <GraduationCap className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">
                        No Enrolled Batches
                    </h3>
                    <p className="text-muted-foreground max-w-md">
                        You haven't enrolled in any batches yet. Explore available courses to get started!
                    </p>
                </div>
            );
        }

        console.log(`✅[Frontend] Rendering ${enrollments.length} BatchCard components`);
        // Display batch cards with enriched enrollment data
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrollments.map((enrollment) => (
                    <BatchCard
                        key={enrollment.Id}
                        enrollment={enrollment}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6 mt-20">
            <PageHeader
                title="Courses"
                description="Explore available courses and manage your enrollments"
            />

            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="all" className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        All Courses
                    </TabsTrigger>
                    <TabsTrigger value="my-courses" className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4" />
                        My Courses
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-6">
                    {renderCourseGrid(
                        allCoursesData?.courses,
                        false,
                        isLoadingAll,
                        allCoursesError as Error | null
                    )}
                </TabsContent>

                <TabsContent value="my-courses" className="mt-6">
                    {renderBatchGrid(
                        myEnrollmentsData,
                        isLoadingMy,
                        myEnrollmentsError as Error | null
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
