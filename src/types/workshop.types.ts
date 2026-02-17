// Workshop Types
export type WorkshopStatus = 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface Workshop {
  Id: string;
  topic: string; // Backend: topic
  desc: string; // Backend: desc
  imageUrl?: string; // Backend: imageUrl
  MentorId?: string; // Backend: MentorId
  Mentor?: { // Joined from OrganisationMentor
    Name: string;
    ProfilePicture?: string;
  };
  amount: number; // Backend: type is BIGINT, map to number
  status: WorkshopStatus;
  liveDate: string; // Backend: TIMESTAMP
  Time: string; // Backend: Time
  duration?: string; // Derived or extra
  platform: string;
  type: string;
  course: string;
  zoomLink?: string;
  zoomCode?: string;
  vimeoLink?: string;
  workshop_type?: string;
  createdAt: string;
  updatedDate?: string;
}

export interface WorkshopResponse {
  workshops: Workshop[];
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
