// User and Authentication Types
export type UserRole = 'Customer' | 'Mentor' | 'Admin';
export type AuthSource = 'NORMAL' | 'UNIVERSITY' | 'SSO';

export interface UniversityContext {
  universityId: string;
  universityName: string;
  universityCode: string;
  enrollmentNumber?: string;
  department?: string;
}

export interface User {
  id: number;
  custId: number;
  name: string;
  email: string;
  phone: string;
  profilePicture?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  authSource?: AuthSource;
  universityContext?: UniversityContext;
}

export interface AuthInfo {
  id: number;
  name: string;
  email: string;
  phone: string;
  profilePicture?: string;
  role: UserRole;
}

export interface LoginCredentials {
  phone: string;
  otp?: string;
}

export interface AuthSession {
  token: string;
  user: User;
  custId: number;
  expiresAt: string;
}

export interface MentorInfo extends User {
  specialization?: string;
  experience?: number;
  rating?: number;
  totalClasses?: number;
  batchIds?: number[];
}
