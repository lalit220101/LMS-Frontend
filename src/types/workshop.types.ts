// Workshop Types
export type WorkshopStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface Workshop {
  id: number;
  title: string;
  description: string;
  thumbnailUrl?: string;
  mentorId: number;
  mentorName: string;
  price: number;
  isFree: boolean;
  scheduledAt: string;
  duration: string;
  maxParticipants: number;
  currentParticipants: number;
  status: WorkshopStatus;
  meetingUrl?: string;
  recordingUrl?: string;
  tools: WorkshopTool[];
  testimonials?: WorkshopTestimonial[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkshopTool {
  id: number;
  name: string;
  iconUrl?: string;
}

export interface WorkshopTestimonial {
  id: number;
  customerName: string;
  customerImage?: string;
  rating: number;
  review: string;
  createdAt: string;
}

export interface WorkshopRegistration {
  id: number;
  workshopId: number;
  customerId: number;
  status: 'registered' | 'attended' | 'cancelled';
  registeredAt: string;
  attendedAt?: string;
}
