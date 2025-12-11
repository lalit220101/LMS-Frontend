import { motion } from 'motion/react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { 
  Calendar, Clock, ArrowLeft, Upload, CheckCircle,
  FileText, AlertCircle 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader, EmptyState, StatusBadge } from '@/components/common';
import { assignmentsService } from '@/api';
import { ROUTES } from '@/routes';
import { toast } from 'sonner';

const AssignmentDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  const { data: assignment, isLoading } = useQuery({
    queryKey: ['assignment', id],
    queryFn: async () => {
      const response = await assignmentsService.getAssignmentDetails(id!);
      return response;
    },
    enabled: !!id,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const response = await assignmentsService.submitAssignment(Number(id), { content, files });
      return response;
    },
    onSuccess: () => {
      toast.success('Assignment submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['assignment', id] });
      navigate(ROUTES.CUSTOMER.ASSIGNMENTS);
    },
    onError: () => {
      toast.error('Failed to submit assignment');
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = () => {
    if (!content.trim() && files.length === 0) {
      toast.error('Please add content or upload files');
      return;
    }
    submitMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <EmptyState
        type="error"
        title="Assignment not found"
        description="The assignment you're looking for doesn't exist"
        action={{ label: 'Go back', onClick: () => navigate(-1) }}
      />
    );
  }

  const isSubmitted = assignment.status === 'submitted' || assignment.status === 'graded';
  const isOverdue = new Date(assignment.dueDate) < new Date() && !isSubmitted;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" asChild>
        <Link to={ROUTES.CUSTOMER.ASSIGNMENTS}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Assignments
        </Link>
      </Button>

      {/* Header */}
      <PageHeader title={assignment.title}>
        <StatusBadge status={assignment.status} />
      </PageHeader>

      {/* Info Cards */}
      <motion.div 
        className="grid gap-4 md:grid-cols-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Due Date</p>
              <p className="font-medium">
                {new Date(assignment.dueDate).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Max Marks</p>
              <p className="font-medium">{assignment.maxMarks}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className={`p-2 rounded-lg ${isOverdue ? 'bg-red-100 dark:bg-red-900/20' : 'bg-green-100 dark:bg-green-900/20'}`}>
              {isOverdue ? (
                <AlertCircle className="h-5 w-5 text-red-600" />
              ) : (
                <Clock className="h-5 w-5 text-green-600" />
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p className={`font-medium ${isOverdue ? 'text-red-600' : ''}`}>
                {isOverdue ? 'Overdue' : isSubmitted ? 'Submitted' : 'Open'}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Description</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground whitespace-pre-wrap">
            {assignment.description || 'No description provided'}
          </p>
        </CardContent>
      </Card>

      {/* Submission Form */}
      {!isSubmitted && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Submission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Textarea
                  placeholder="Write your answer here..."
                  value={content}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setContent(e.target.value)}
                  rows={6}
                />
              </div>

              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <input
                  type="file"
                  id="file-upload"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload files or drag and drop
                  </p>
                </label>
                {files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {files.map((file, i) => (
                      <p key={i} className="text-sm">{file.name}</p>
                    ))}
                  </div>
                )}
              </div>

              <Button 
                onClick={handleSubmit} 
                disabled={submitMutation.isPending}
                className="w-full"
              >
                {submitMutation.isPending ? 'Submitting...' : 'Submit Assignment'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Submitted Info */}
      {isSubmitted && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-900/10">
          <CardContent className="flex items-center gap-4 p-6">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <div>
              <p className="font-medium text-green-600">Assignment Submitted</p>
              {assignment.status === 'graded' && (
                <p className="text-sm text-muted-foreground">
                  Marks: {assignment.obtainedMarks} / {assignment.maxMarks}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AssignmentDetailPage;
