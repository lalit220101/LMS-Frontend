import { motion } from 'motion/react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Briefcase, MapPin, ExternalLink, ArrowLeft,
  Building, Calendar, DollarSign, Tag, CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common';
import { jobsService } from '@/api';
import { ROUTES } from '@/routes';

const JobDetailPage = () => {
  const { jobId } = useParams<{ jobId: string }>();

  // Debug: Log jobId from URL params
  console.log('JobDetailPage - jobId from params:', jobId);

  const { data: job, isLoading } = useQuery({
    queryKey: ['job-details', jobId],
    queryFn: async () => {
      console.log('JobDetailPage - Fetching job details for jobId:', jobId);
      const response = await jobsService.getJobDetails(jobId!);
      console.log('JobDetailPage - Fetched job data:', response);
      return response;
    },
    enabled: !!jobId,
  });

  // Debug: Log loading state and job data
  console.log('JobDetailPage - isLoading:', isLoading);
  console.log('JobDetailPage - job data:', job);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!job) {
    return (
      <EmptyState
        type="error"
        title="Job not found"
        description="The job you're looking for doesn't exist or has been removed"
        action={{ label: 'Go back to jobs', onClick: () => history.back() }}
      />
    );
  }

  // Debug: Log final job object before rendering
  console.log('JobDetailPage - Rendering with job:', job);

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" asChild>
        <Link to={ROUTES.CUSTOMER.JOBS}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Jobs
        </Link>
      </Button>

      {/* Job Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{job.title}</h1>
              <Badge variant="secondary" className="text-sm">
                {job.type}
              </Badge>
              {job.isEasyApply && (
                <Badge variant="outline" className="text-green-700 border-green-200 bg-green-50">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Easy Apply
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2 text-lg text-muted-foreground mb-4">
              {job.companyLogo && (
                <img
                  src={job.companyLogo}
                  alt={`${job.company} logo`}
                  className="w-8 h-8 rounded-lg object-contain bg-white border"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
              <Building className="h-5 w-5" />
              {job.company}
              {job.companyUrl && (
                <a
                  href={job.companyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4 ml-1" />
                </a>
              )}
            </div>
          </div>

          {job.applyUrl && (
            <Button size="lg" asChild>
              <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
                Apply Now
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          )}
        </div>

        {/* Job Meta Information */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium">{job.location}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Experience</p>
                <p className="font-medium">{job.experience || 'Not specified'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Posted</p>
                <p className="font-medium">
                  {new Date(job.postedAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          {job.category && (
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Tag className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Category</p>
                  <p className="font-medium">{job.category}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Job Description */}
        <Card>
          <CardHeader>
            <CardTitle>Job Description</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                {job.description}
              </pre>
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        {(job.requirements?.length || job.skills?.length) && (
          <div className="grid gap-6 md:grid-cols-2">
            {job.requirements && job.requirements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {job.requirements.map((req, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                        {req}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {job.skills && job.skills.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill, index) => (
                      <Badge key={index} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Salary Information */}
        {job.salary && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Salary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-medium">{job.salary}</p>
            </CardContent>
          </Card>
        )}

        {/* Apply Button (Bottom) */}
        {job.applyUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex justify-center"
          >
            <Button size="lg" className="px-8" asChild>
              <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">
                Apply for this position
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default JobDetailPage;