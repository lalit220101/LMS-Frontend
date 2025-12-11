// Certificate Types
export interface Certificate {
  id: number;
  customerId: number;
  courseId: number;
  courseName: string;
  batchId: number;
  batchName: string;
  certificateNumber: string;
  issuedAt: string;
  expiresAt?: string;
  downloadUrl: string;
  previewUrl: string;
  type: 'completion' | 'achievement' | 'participation';
}
