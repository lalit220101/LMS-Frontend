import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Award, Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader, EmptyState } from '@/components/common';
import { certificatesService } from '@/api';
import type { Certificate } from '@/types';

const CertificatesPage = () => {
  const { data: certificates, isLoading, error } = useQuery({
    queryKey: ['certificates'],
    queryFn: async () => {
      const response = await certificatesService.getCertificates();

      // The API returns a raw array or a payload property depending on the client implementation
      // Based on the user's console log, it's a raw array
      const data = (response as any).payload || response;

      if (!Array.isArray(data)) return [];

      return data.map((cert: any) => ({
        id: cert.Id,
        customerId: cert.CustId,
        courseName: cert.Program || cert.Description,
        batchId: cert.BatchId,
        issuedAt: cert.IssueDate,
        downloadUrl: cert.CertificateURL,
        previewUrl: cert.CertificateURL,
        type: cert.CertificateType?.toLowerCase() === 'completion' ? 'completion' :
          cert.CertificateType?.toLowerCase() === 'achievement' ? 'achievement' : 'participation'
      })) as Certificate[];
    },
  });

  // Debug: Show error if any
  if (error) {
    console.error('Certificates query error:', error);
  }

  return (
    <div className="space-y-6 mt-20">
      <PageHeader
        title="Certificates"
        description="View and download your earned certificates"
      />

      {/* Debug: Show error in UI if any */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <div className="shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error Loading Certificates</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error.message || 'An unknown error occurred'}</p>
                <p className="mt-1">Check console for more details</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : certificates && certificates.length > 0 ? (
        <motion.div
          className="flex flex-wrap gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {certificates.map((certificate: Certificate, index: number) => (
            <motion.div
              key={certificate.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-lg transition-all group max-w-[300px]">
                <div className=" relative overflow-hidden bg-slate-100 flex items-center justify-center border-b">
                  <img
                    src={certificate.previewUrl}
                    alt={certificate.courseName}
                    className="object-contain transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      // Find the next sibling that is the placeholder div
                      const placeholder = (e.target as HTMLImageElement).parentElement?.querySelector('.placeholder-icon');
                      if (placeholder) {
                        placeholder.classList.remove('hidden');
                        placeholder.classList.add('flex');
                      }
                    }}
                  />
                  <div className="placeholder-icon hidden absolute inset-0 items-center justify-center bg-linear-to-br from-primary/20 to-primary/5">
                    <Award className="h-12 w-12 text-primary/40" />
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold truncate group-hover:text-primary transition-colors">{certificate.courseName}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {certificate.type === 'completion' ? 'Course Completion' :
                      certificate.type === 'achievement' ? 'Achievement' : 'Participation'}
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Issued on {new Date(certificate.issuedAt).toLocaleDateString()}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <a href={certificate.previewUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        View
                      </a>
                    </Button>
                    <Button variant="default" size="sm" className="flex-1" asChild>
                      <a href={certificate.downloadUrl} download>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <EmptyState
          icon={<Award className="h-8 w-8" />}
          title="No certificates yet"
          description="Complete courses to earn certificates"
        />
      )}
    </div>
  );
};

export default CertificatesPage;
