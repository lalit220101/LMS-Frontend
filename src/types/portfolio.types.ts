// Portfolio Types
export interface Portfolio {
  id: number;
  customerId: number;
  headline: string;
  summary: string;
  profilePicture?: string;
  resumeUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  skills: PortfolioSkill[];
  projects: PortfolioProject[];
  experiences: PortfolioExperience[];
  education: PortfolioEducation[];
  isPublic: boolean;
  publicUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioSkill {
  id: number;
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  endorsements?: number;
}

export interface PortfolioProject {
  id: number;
  title: string;
  description: string;
  imageUrl?: string;
  projectUrl?: string;
  githubUrl?: string;
  technologies: string[];
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
}

export interface PortfolioExperience {
  id: number;
  title: string;
  company: string;
  companyLogo?: string;
  location?: string;
  description?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
}

export interface PortfolioEducation {
  id: number;
  institution: string;
  degree: string;
  field: string;
  grade?: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
}
