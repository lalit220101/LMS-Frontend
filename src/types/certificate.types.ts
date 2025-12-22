// Certificate Types
export interface ApiCertificate {
  Id: string;
  CustId: number;
  BatchId: string;
  Description: string;
  Specialization: string;
  Program: string;
  CertificateURL: string;
  Deleted: boolean;
  CertificateType: string;
  Status: string;
  IssueDate: string;
}

export interface Certificate {
  id: string;
  customerId: number;
  courseName: string;
  batchId: string;
  issuedAt: string;
  downloadUrl: string;
  previewUrl: string;
  type: 'completion' | 'achievement' | 'participation';
}
