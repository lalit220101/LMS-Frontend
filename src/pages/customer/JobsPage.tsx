import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, MapPin, Clock, ExternalLink, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader, EmptyState } from '@/components/common';
import { jobsService } from '@/api';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES, generateRoute } from '@/routes';
import type { Job } from '@/types';

const JobsPage = () => {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);
  const [selectedLocation, setSelectedLocation] = useState<string | undefined>(undefined);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);

  // Fetch filter options from backend
  const { data: filterOptions } = useQuery({
    queryKey: ['jobs', 'filters'],
    queryFn: async () => {
      return await jobsService.getJobFilters();
    },
  });

  const jobsQueryKey = ['jobs', 1, 20, selectedType, selectedLocation, selectedCategory];

  const { data: jobs, isLoading } = useQuery({
    queryKey: jobsQueryKey,
    queryFn: async () => {
      const params: Record<string, unknown> = { page: 1, pageSize: 20 };
      if (selectedType) params.JobType = selectedType;
      if (selectedLocation) params.Location = selectedLocation;
      if (selectedCategory) params.Category = selectedCategory;
      const response = await jobsService.getJobs(params);
      return response || [];
    },
    enabled: true,
  });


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
    <div className="space-y-6 mt-20">
      <PageHeader
        title="Job Opportunities"
        description="Explore career opportunities"
      />

      {/* Filters bar: Job Type / Location / Category (uses dropdown-menu UI) */}
      <div className="flex flex-wrap items-center gap-4 mt-4 mb-6">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="h-9 px-3 text-sm"
                disabled={!filterOptions?.jobTypes || filterOptions.jobTypes.length === 0}
              >
                <Briefcase className="mr-2 h-4 w-4" />
                {selectedType ?? 'Job Type'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="start" className="min-w-48">
              <DropdownMenuLabel>Job Type</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSelectedType(undefined)}>All</DropdownMenuItem>
              {filterOptions?.jobTypes?.map((t: string) => (
                <DropdownMenuItem key={t} onClick={() => setSelectedType(t)}>{t}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="h-9 px-3 text-sm"
                disabled={!filterOptions?.locations || filterOptions.locations.length === 0}
              >
                <MapPin className="mr-2 h-4 w-4" />
                {selectedLocation ?? 'Location'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="start" className="min-w-48">
              <DropdownMenuLabel>Location</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSelectedLocation(undefined)}>All</DropdownMenuItem>
              {filterOptions?.locations?.map((l: string) => (
                <DropdownMenuItem key={l} onClick={() => setSelectedLocation(l)}>{l}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="h-9 px-3 text-sm"
                disabled={!filterOptions?.categories || filterOptions.categories.length === 0}
              >
                <Filter className="mr-2 h-4 w-4" />
                {selectedCategory ?? 'Category'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="start" className="min-w-48">
              <DropdownMenuLabel>Category</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSelectedCategory(undefined)}>All</DropdownMenuItem>
              {filterOptions?.categories?.map((c: string) => (
                <DropdownMenuItem key={c} onClick={() => setSelectedCategory(c)}>{c}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="ml-auto">
          <Button
            variant="ghost"
            onClick={() => {
              setSelectedType(undefined);
              setSelectedLocation(undefined);
              setSelectedCategory(undefined);
            }}
          >
            Clear
          </Button>
        </div>
      </div>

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
