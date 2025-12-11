// Organisation Types (Admin)
export interface Course {
  id: number;
  name: string;
  description: string;
  thumbnailUrl?: string;
  price: number;
  discountedPrice?: number;
  duration: string;
  totalClasses: number;
  isActive: boolean;
  isTrending: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Batch {
  id: number;
  courseId: number;
  courseName: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  totalStudents: number;
  maxStudents: number;
  mentorIds: number[];
  mentors: { id: number; name: string }[];
  status: 'upcoming' | 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface OrganisationMentor {
  id: number;
  name: string;
  email: string;
  phone: string;
  profilePicture?: string;
  specialization: string;
  experience: number;
  bio?: string;
  rating: number;
  totalClasses: number;
  isActive: boolean;
  assignedBatches: { id: number; name: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface InterviewPreparation {
  id: number;
  category: string;
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
