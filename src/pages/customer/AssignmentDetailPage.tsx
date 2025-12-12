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
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [submittedContent, setSubmittedContent] = useState<string>('');
  const [submittedFiles, setSubmittedFiles] = useState<File[]>([]);

  const { data: assignment, isLoading } = useQuery({
    queryKey: ['assignment', assignmentId],
    queryFn: async () => {
      const response = await assignmentsService.getAssignmentDetails(assignmentId!);
      return response;
    },
    enabled: !!assignmentId,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const response = await assignmentsService.submitAssignment(assignmentId!, { content, files });
      return response;
    },
    onSuccess: () => {
      toast.success('Assignment submitted successfully!');
      // Store the submitted content and files for display
      setSubmittedContent(content);
      setSubmittedFiles([...files]);
      // Clear the form
      setContent('');
      setFiles([]);
      // Refresh assignment data to get updated status
      queryClient.invalidateQueries({ queryKey: ['assignment', assignmentId] });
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

  const isSubmitted = assignment.status === 'submitted' || assignment.status === 'approved' || assignment.status === 'graded';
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
          {assignment.assignmentLink && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-sm font-medium mb-2">Assignment Materials:</p>
              <div className="border rounded-lg overflow-hidden">
                {assignment.assignmentLink.toLowerCase().includes('.pdf') ? (
                  <iframe
                    src={assignment.assignmentLink}
                    className="w-full h-[700px] border-0"
                    title="Assignment Document"
                  />
                ) : assignment.assignmentLink.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <img
                    src={assignment.assignmentLink}
                    alt="Assignment Material"
                    className="w-full h-auto max-h-96 object-contain"
                  />
                ) : (
                  <div className="p-4 bg-muted/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium">Assignment File</span>
                      </div>
                      <a
                        href={assignment.assignmentLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
                      >
                        Open in new tab
                      </a>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      This file type cannot be previewed inline. Click "Open in new tab" to view it.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className="border-green-200 bg-green-50 dark:bg-green-900/10">
            <CardContent className="flex items-center gap-4 p-6">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="font-medium text-green-600">Assignment Submitted</p>
                {assignment.submittedAt && (
                  <p className="text-sm text-muted-foreground">
                    Submitted on {new Date(assignment.submittedAt).toLocaleDateString()} at {new Date(assignment.submittedAt).toLocaleTimeString()}
                  </p>
                )}
                {assignment.status === 'graded' && (
                  <p className="text-sm text-muted-foreground">
                    Marks: {assignment.obtainedMarks} / {assignment.maxMarks}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Your Submission */}
          {((submittedContent || submittedFiles.length > 0) || assignment.assignmentLink) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Submission</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Local submission content (recently submitted in this session) */}
                {submittedContent && (
                  <div>
                    <h4 className="font-medium mb-2">Content:</h4>
                    <div className="bg-muted/50 rounded-lg p-4 whitespace-pre-wrap">
                      {submittedContent}
                    </div>
                  </div>
                )}

                {/* Local attached files (recently submitted in this session) */}
                {submittedFiles.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Attached Files:</h4>
                    <div className="space-y-2">
                      {submittedFiles.map((file, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* If backend has a persisted submitted file link, show it (useful when user reloads/returns later) */}
                {!submittedFiles.length && assignment.assignmentLink && (
                  <div>
                    <h4 className="font-medium mb-2">Submitted File:</h4>
                    <div className="border rounded-lg overflow-hidden">
                      {assignment.assignmentLink.toLowerCase().includes('.pdf') ? (
                        <iframe
                          src={assignment.assignmentLink}
                          className="w-full h-[500px] border-0"
                          title="Submitted Document"
                        />
                      ) : assignment.assignmentLink.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                        <img
                          src={assignment.assignmentLink}
                          alt="Submitted Material"
                          className="w-full h-auto max-h-96 object-contain"
                        />
                      ) : (
                        <div className="p-4 bg-muted/50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                              <span className="text-sm font-medium">Submitted File</span>
                            </div>
                            <a
                              href={assignment.assignmentLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-primary hover:underline text-sm"
                            >
                              Open in new tab
                            </a>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            This file type cannot be previewed inline. Click "Open in new tab" to view it.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* If nothing is available to show */}
                {!submittedContent && submittedFiles.length === 0 && !assignment.assignmentLink && (
                  <div className="text-center py-6">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Your submission details are not available for viewing.
                      <br />
                      Contact your instructor if you need to review your submission.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default AssignmentDetailPage;
