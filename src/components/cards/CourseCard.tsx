import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Calendar, IndianRupee } from 'lucide-react';
import type { Course } from '@/types/course.types';
import { format } from 'date-fns';

interface CourseCardProps {
    course: Course;
    isEnrolled?: boolean;
    onEnroll?: (courseId: string) => void;
    onViewDetails?: (courseId: string) => void;
}

export function CourseCard({ course, isEnrolled = false, onEnroll, onViewDetails }: CourseCardProps) {
    return (
        <Card className="overflow-hidden hover:shadow-lg pb-6 transition-shadow duration-300">
            {/* Course Image */}
            <div className="relative bg-linear-to-br from-primary/10 to-primary/5 overflow-hidden">
                {course.Image ? (
                    <img
                        src={course.Image}
                        alt={course.Title}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-16 h-16 text-primary/30" />
                    </div>
                )}

                {/* Free Badge */}
                {course.isFree && (
                    <Badge className="absolute top-3 right-3 bg-green-500 hover:bg-green-600">
                        Free
                    </Badge>
                )}

                {/* Enrolled Badge */}
                {isEnrolled && (
                    <Badge className="absolute top-3 left-3 bg-blue-500 hover:bg-blue-600">
                        Enrolled
                    </Badge>
                )}
            </div>

            <CardHeader className="pb-3">
                <h3 className="font-semibold text-lg line-clamp-2">{course.Title}</h3>
                {course.Brief && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {course.Brief}
                    </p>
                )}
            </CardHeader>

            <CardContent className="pb-3">
                {/* Enrollment Date (for enrolled courses) */}
                {isEnrolled && course.enrollmentDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Calendar className="w-4 h-4" />
                        <span>Enrolled on {format(new Date(course.enrollmentDate), 'MMM dd, yyyy')}</span>
                    </div>
                )}

                {/* Batch Info (for enrolled courses) */}
                {isEnrolled && course.batchTitle && (
                    <div className="text-sm text-muted-foreground mb-2">
                        <span className="font-medium">Batch:</span> {course.batchTitle}
                    </div>
                )}

                {/* Eligibility */}
                {course.Eligibility && (
                    <div className="text-sm mb-2">
                        <span className="font-medium text-muted-foreground">Eligibility:</span>
                        <p className="text-foreground line-clamp-2">{course.Eligibility}</p>
                    </div>
                )}

                {/* Who Can Do This */}
                {/* {course.WhoCanDoThis && (
                    <div className="text-sm">
                        <span className="font-medium text-muted-foreground">Who can do this:</span>
                        <p className="text-foreground line-clamp-2">{course.WhoCanDoThis}</p>
                    </div>
                )} */}
            </CardContent>

            <CardFooter className="flex items-center justify-between pt-3 border-t">
                {/* Price */}
                <div className="flex items-center gap-1">
                    {course.isFree ? (
                        <span className="text-lg font-bold text-green-600">Free</span>
                    ) : (
                        <>
                            <IndianRupee className="w-4 h-4" />
                            <span className="text-lg font-bold">{course.finalPrice.toLocaleString('en-IN')}</span>
                        </>
                    )}
                </div>

                {/* CTA Button */}
                {isEnrolled ? (
                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => onViewDetails ? onViewDetails(course.Id) : window.open('https://acceleratorx.org/', '_blank')}
                    >
                        View Details
                    </Button>
                ) : (
                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => onEnroll ? onEnroll(course.Id) : window.open('https://acceleratorx.org/', '_blank')}
                    >
                        Enroll Now
                    </Button>
                )}            </CardFooter>
        </Card>
    );
}
