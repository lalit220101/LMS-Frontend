import { Card } from '@/components/ui/card';

import type { EnrichedEnrollment } from '@/types/course.types';

const DEFAULT_THUMBNAIL = "https://firebasestorage.googleapis.com/v0/b/acceleratorx-lms.firebasestorage.app/o/class-recordings%2F1768452805123_thumbnail_AcceleratorX_Thumbnail.jpeg?alt=media&token=03672b60-0d01-434d-af1a-e00781fc4fcb";


interface BatchCardProps {
    enrollment: EnrichedEnrollment;
}

export function BatchCard({ enrollment }: BatchCardProps) {
    const { batch } = enrollment;

    console.log(`🎨 [Frontend] Rendering BatchCard for enrollment:`, enrollment.Id);

    // Fallback values if batch is null
    const batchName = batch?.Batch || 'Unknown Batch';

    return (
        <Card className="relative overflow-hidden hover:shadow-lg pb-6 transition-shadow duration-300">
            {/* Batch Image Header */}
            <div className="relative overflow-hidden min-h-48">

                <img
                    src={batch?.Image || DEFAULT_THUMBNAIL}
                    alt={batchName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        // Fallback to default thumbnail if batch image fails to load
                        e.currentTarget.src = DEFAULT_THUMBNAIL;
                    }}
                />

            </div>

            {/* Batch Name Section */}
            <div className="px-4">
                <h3 className="font-bold text-lg">{batchName}</h3>
            </div>

            {/* Status Badges */}
            {/* <div className="absolute top-2 right-2 flex flex-wrap gap-2">
                {enrollment.PaymentStatus && getPaymentStatusBadge(enrollment.PaymentStatus)}
                {enrollment.CompletionStatus && getCompletionStatusBadge(enrollment.CompletionStatus)}
            </div> */}

            {/* <CardContent className="space-y-2">

                {startDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>Starts: {format(startDate, 'MMM dd, yyyy')}</span>
                    </div>
                )}


                {endDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>Ends: {format(endDate, 'MMM dd, yyyy')}</span>
                    </div>
                )}


                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Enrolled: {format(enrollmentDate, 'MMM dd, yyyy')}</span>
                </div>


            </CardContent> */}

            {/* <CardFooter className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-1">
                    {batch?.IsFree ? (
                        <span className="text-lg font-bold text-green-600">Free</span>
                    ) : (
                        <>
                            <IndianRupee className="w-4 h-4" />
                            <span className="text-lg font-bold">{totalAmount.toLocaleString('en-IN')}</span>
                        </>
                    )}
                </div>


                <Button
                    variant="default"
                    size="sm"
                    onClick={() => window.open('https://acceleratorx.org/', '_blank')}
                >
                    View Details
                </Button>
            </CardFooter> */}
        </Card>
    );
}
