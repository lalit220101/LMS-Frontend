// Notification Types
export type NotificationType = 
  | 'class_reminder'
  | 'assignment_due'
  | 'doubt_response'
  | 'grade_published'
  | 'certificate_issued'
  | 'payment_success'
  | 'general';

export interface Notification {
  Id: string;
  Title: string;
  Message: string;
  Type: NotificationType;
  Data: {
    type: string;
    topic: string;
    batchId: string;
    classId: string;
    startTime: string;
  };
  Read: boolean;
  Delivered: boolean;
  CreatedAt: string;
}

export interface NotificationPreferences {
  pushEnabled: boolean;
  emailEnabled: boolean;
  classReminders: boolean;
  assignmentReminders: boolean;
  marketingEmails: boolean;
}
