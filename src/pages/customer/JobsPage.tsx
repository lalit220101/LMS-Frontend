import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, MapPin, Clock, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader, EmptyState } from '@/components/common';
import { jobsService } from '@/api';
import { useNavigate } from 'react-router-dom';
import { ROUTES, generateRoute } from '@/routes';
import type { Job } from '@/types';

const JobsPage = () => {
  const navigate = useNavigate();
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs', 1, 20], // page 1, pageSize 20
    queryFn: async () => {
      const response = await jobsService.getJobs({ page: 1, pageSize: 20 });
      return response || [];
    },
  });

  console.log('Jobs Data:', jobs);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-10">
      <PageHeader 
        title="Job Opportunities"
        description="Explore career opportunities"
      />

      {jobs && jobs.length > 0 ? (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {jobs.map((job: Job, index: number) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full" onClick={() => navigate(generateRoute(ROUTES.CUSTOMER.JOB_DETAIL, { jobId: job.id }))}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    {job.companyLogo && (
                      <img
                        src={job.companyLogo}
                        alt={`${job.company} logo`}
                        className="w-12 h-12 rounded-lg object-contain bg-white border"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg truncate">{job.title}</h3>
                        <Badge variant="secondary">{job.type}</Badge>
                      </div>
                      <p className="text-muted-foreground mb-3 truncate">{job.company}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Briefcase className="h-4 w-4" />
                      <span>{job.experience}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Posted {new Date(job.postedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (job.applyUrl) {
                          window.open(job.applyUrl, '_blank');
                        }
                      }}
                    >
                      Apply
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <EmptyState
          icon={<Briefcase className="h-8 w-8" />}
          title="No job openings"
          description="Check back later for new opportunities"
        />
      )}
    </div>
  );
};

export default JobsPage;
