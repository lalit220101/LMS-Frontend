// Route path constants
export const ROUTES = {
  // Public routes
  HOME: '/',
  
  // Auth routes
  AUTH: {
    LOGIN: '/login',
    SIGNUP: '/signup',
    FORGOT_PASSWORD: '/forgot-password',
    RESET_PASSWORD: '/reset-password',
    VERIFY_EMAIL: '/verify-email',
    OTP: '/otp',
  },
  
  // Customer routes
  CUSTOMER: {
    DASHBOARD: '/dashboard',
    
    // Classes
    CLASSES: '/classes',
    CLASS_DETAIL: '/classes/:classId',
    CLASS_VIDEO: '/classes/:classId/video',
    
    // Assignments
    ASSIGNMENTS: '/assignments',
    ASSIGNMENT_DETAIL: '/assignments/:assignmentId',
    ASSIGNMENT_SUBMIT: '/assignments/:assignmentId/submit',
    
    // Doubts
    DOUBTS: '/doubts',
    DOUBT_DETAIL: '/doubts/:doubtId',
    NEW_DOUBT: '/doubts/new',
    
    // Certificates
    CERTIFICATES: '/certificates',
    CERTIFICATE_VIEW: '/certificates/:certificateId',
    
    // Resources
    RESOURCES: '/resources',
    RESOURCE_DETAIL: '/resources/:resourceId',
    RESOURCE_LECTURE: '/resources/lecture',
    
    // Jobs
    JOBS: '/jobs',
    JOB_DETAIL: '/jobs/:jobId',
    
    // Interview Prep
    INTERVIEW_PREP: '/interview-prep',
    INTERVIEW_PREP_TOPIC: '/interview-prep/:topicId',
    
    // Portfolio
    PORTFOLIO: '/portfolio',
    PORTFOLIO_BUILDER: '/portfolio/builder',
    
    // Community
    COMMUNITY: '/community',
    COMMUNITY_POST: '/community/:postId',
    
    // Acce-Bud AI
    ACCE_BUD: '/acce-bud',
    
    // Profile
    PROFILE: '/profile',
    SETTINGS: '/settings',
    
    // Notifications
    NOTIFICATIONS: '/notifications',
    
    // Cart & Payment
    CART: '/cart',
    CHECKOUT: '/checkout',
    PAYMENT_SUCCESS: '/payment/success',
    PAYMENT_FAILED: '/payment/failed',
    
    // Wallet
    WALLET: '/wallet',
    
    // Explore
    EXPLORE: '/explore',
    COURSE_DETAIL: '/courses/:courseId',
    WORKSHOP_DETAIL: '/workshops/:workshopId',
  },
  
  // Mentor routes
  MENTOR: {
    DASHBOARD: '/mentor/dashboard',
    CLASSES: '/mentor/classes',
    CLASS_DETAIL: '/mentor/classes/:classId',
    STUDENTS: '/mentor/students',
    STUDENT_DETAIL: '/mentor/students/:studentId',
    DOUBTS: '/mentor/doubts',
    DOUBT_DETAIL: '/mentor/doubts/:doubtId',
    ASSIGNMENTS: '/mentor/assignments',
    ASSIGNMENT_DETAIL: '/mentor/assignments/:assignmentId',
    PROFILE: '/mentor/profile',
    SETTINGS: '/mentor/settings',
  },
  
  // Admin routes
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    COURSES: '/admin/courses',
    BATCHES: '/admin/batches',
    ANALYTICS: '/admin/analytics',
    SETTINGS: '/admin/settings',
  },
  
  // Error routes
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/unauthorized',
  SERVER_ERROR: '/500',
} as const;

// Helper function to generate route with params
export const generateRoute = (
  route: string,
  params: Record<string, string | number>
): string => {
  let path = route;
  Object.entries(params).forEach(([key, value]) => {
    path = path.replace(`:${key}`, String(value));
  });
  return path;
};
