// API Endpoint Constants
// Organized by module

export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    // Customer auth - POST to login, PATCH to logout
    CUSTOMER_LOGIN: '/auth/customer/',
    // University auth - POST to login with university context
    UNIVERSITY_LOGIN: '/auth/university/',
    // Session validation
    VALIDATE: '/session/validate/',
    // Mentor auth
    MENTOR_LOGIN: '/auth/mentor/',
    MENTOR_CURRENT: '/Session/currentMentor',
    // Get list of universities for login dropdown
    UNIVERSITIES: '/Organisation/Universities/',
    // Email authentication endpoints
    EMAIL_SEND_OTP: '/auth/email/send-otp',
    EMAIL_VERIFY_OTP: '/auth/email/verify-otp',
    EMAIL_LOGIN: '/auth/email/login',
  },

  // Customer (v2 endpoints prioritized)
  CUSTOMER: {
    // GET /Customer/Details/:CustId - Get customer details
    // PATCH /Customer/Details/:CustId - Update customer details
    DETAILS: (custId: string | number) => `/Customer/Details/${custId}`,
    // GET /Customer/DashboardDetails/:CustId - Get dashboard stats
    DASHBOARD: (custId: string | number) => `/Customer/DashboardDetails/${custId}`,
    // POST/GET /Customer/ProfilePicture/:CustId
    PROFILE_PICTURE: (custId: string | number) => `/Customer/ProfilePicture/${custId}`,
    // GET /Customer/Universities/:CustId
    UNIVERSITIES: (custId: string | number) => `/Customer/Universities/${custId}`,
    // GET /Customer/Attendance/:CustId
    ATTENDANCE: (custId: string | number) => `/Customer/Attendance/${custId}`,
  },

  // Classes (v2 endpoints)
  CLASSES: {
    // GET /Customer/Classes/v2/:CustId?Status=COMPLETED
    LIST: (custId: string | number) => `/Customer/Classes/v2/${custId}`,
    DETAILS: (id: string | number) => `/Customer/Classes/v2/${id}`,
    // GET /Organisation/ClassRecordings?BatchId=...
    RECORDINGS: '/Organisation/ClassRecordings',
    // GET /Organisation/ClassNotes?BatchId=...
    NOTES: '/Organisation/ClassNotes',
    CASE_STUDY: '/Organisation/ClassCaseStudy',
    INTERACTIVE: '/Organisation/InteractiveClasses',
    // Calendar view for a month (StartDate & EndDate as ISO query params)
    CALENDAR: (custId: string | number) => `/Customer/Classes/Calendar/v2/${custId}`,
    // Batch progress endpoint: returns counts for a specific batch
    PROGRESS: (custId: string | number) => `/Customer/Classes/Progress/v1/${custId}`,
  },

  // Assignments
  ASSIGNMENTS: {
    // GET /Customer/SearchAssignments/:CustId?page=1&pageSize=10&BatchId=...
    LIST: (custId: string | number) => `/Customer/SearchAssignments/${custId}`,
    DETAILS: (custId: string | number, id: string | number) => `/Customer/Assignments/${custId}/${id}`,
    // POST /Customer/Assignments/:CustId
    SUBMIT: (custId: string | number) => `/Customer/Assignments/${custId}`,
  },

  // Doubts
  DOUBTS: {
    // GET /Customer/Doubts/:CustId
    LIST: (custId: string | number) => `/Customer/Doubts/${custId}`,
    CREATE: (custId: string | number) => `/Customer/Doubts/${custId}`,
    DETAILS: (custId: string | number, id: string | number) => `/Customer/Doubts/${custId}/${id}`,
    MENTOR: '/Organisation/MentorDoubts',
  },

  // Feedbacks
  FEEDBACKS: {
    // GET /Customer/Feedbacks - List feedbacks
    LIST: '/Customer/Feedbacks',
    // GET /Customer/Feedbacks/:Id - Get feedback with replies
    DETAILS: (id: string) => `/Customer/Feedbacks/${id}`,
    // POST /Customer/Feedbacks - Create feedback
    CREATE: '/Customer/Feedbacks',
    // POST /Customer/Feedbacks/:FeedbackId/Replies - Add reply
    REPLIES: (feedbackId: string) => `/Customer/Feedbacks/${feedbackId}/Replies`,
    // PATCH /Customer/Feedbacks/:Id/Status - Update status
    STATUS: (id: string) => `/Customer/Feedbacks/${id}/Status`,
  },

  // Certificates
  CERTIFICATES: {
    // GET /Customer/Certificates/:CustId
    LIST: (custId: string | number) => `/Customer/Certificates/${custId}`,
    DETAILS: (custId: string | number, id: string | number) => `/Customer/Certificates/${custId}/${id}`,
  },

  // Cart (v2 endpoints)
  CART: {
    // GET /v2/Customer/Carts/:CustId
    LIST: (custId: string | number) => `/v2/Customer/Carts/${custId}`,
    // POST /v2/Customer/Cart/Items/:CustId
    ADD_ITEM: (custId: string | number) => `/v2/Customer/Cart/Items/${custId}`,
    // DELETE /v2/Customer/Cart/Items/:CustId/:ItemId
    REMOVE_ITEM: (custId: string | number, itemId: string) => `/v2/Customer/Cart/Items/${custId}/${itemId}`,
    // POST /v2/Customer/Checkout/:CustId
    CHECKOUT: (custId: string | number) => `/v2/Customer/Checkout/${custId}`,
    // PATCH /Customer/Carts/:CustId - Apply coins
    APPLY_COINS: (custId: string | number) => `/Customer/Carts/${custId}`,
  },

  // Wallet
  WALLET: {
    // GET /Customer/Wallets/:CustId
    BALANCE: (custId: string | number) => `/Customer/Wallets/${custId}`,
    // GET /Customer/WalletTransactions/:CustId?limit=10
    TRANSACTIONS: (custId: string | number) => `/Customer/WalletTransactions/${custId}`,
    // GET/PATCH /Customer/Referrals/:CustId
    REFERRALS: (custId: string | number) => `/Customer/Referrals/${custId}`,
    // GET /Customer/Referrals/:CustId/Referred
    REFERRED_LIST: (custId: string | number) => `/Customer/Referrals/${custId}/Referred`,
  },

  // Payments
  PAYMENTS: {
    LIST: '/CustomerPayments',
    VERIFY: '/CustomerPaymentVerify',
    HISTORY: '/CustomerPurchaseHistory',
    EMI_CALCULATOR: '/CustomerEMICalculator',
    COUPON: '/CustomerCouponCodes',
  },

  // Jobs
  JOBS: {
    // GET /Organisation/Jobs/ - All jobs
    LIST: '/Organisation/Jobs/',
    DETAILS: (id: string | number) => `/Organisation/Jobs/${id}`,
    FILTERS: '/Organisation/Jobs/Filters',
    FILTER_TYPES: '/Organisation/Jobs/Filters/Types',
    FILTER_LOCATIONS: '/Organisation/Jobs/Filters/Locations',
    FILTER_CATEGORIES: '/Organisation/Jobs/Filters/Categories',
    // GET /Customer/Jobs/AppliedJobs/:CustId?page=1&pageSize=10
    APPLIED: (custId: string | number) => `/Customer/Jobs/AppliedJobs/${custId}`,
    // POST /Customer/Jobs/AppliedJobs/
    APPLY: '/Customer/Jobs/AppliedJobs/',
  },

  // Interview Preparation
  INTERVIEW_PREP: {
    LIST: '/Organisation/InterviewPreparations',
    DETAILS: (id: string | number) => `/Organisation/InterviewPreparations/${id}`,
  },

  // Portfolio
  PORTFOLIO: {
    GET: '/CustomerPortfolio',
    UPDATE: '/CustomerPortfolio',
  },

  // Notifications
  NOTIFICATIONS: {
    // GET /Customer/Notifications?CustId=...
    LIST: '/Customer/Notifications',
    // GET /Customer/Notifications/UnreadCount?CustId=...
    UNREAD_COUNT: '/Customer/Notifications/UnreadCount',
    // POST /Customer/Notifications/MarkRead
    MARK_READ: '/Customer/Notifications/MarkRead',
    // POST /Customer/Notifications/MarkAllRead
    MARK_ALL_READ: '/Customer/Notifications/MarkAllRead',
    DEVICE_TOKEN: '/Customer/DeviceTokenRefresh',
    REGISTER_DEVICE: '/Customer/RegisterDevice',
    TOGGLE_PUSH: '/Customer/TogglePushPermission',
  },

  // Enrollments
  ENROLLMENTS: {
    LIST: '/CustomerEnrollments',
    // POST /Customer/FreeEnrollment/
    FREE: '/Customer/FreeEnrollment/',
    WEBSITE: '/Enrollments',
  },

  // Promotions
  PROMOTIONS: {
    // GET /Customer/Promotions/?Type=course&Active=false
    LIST: '/Customer/Promotions/',
  },

  // Organisation (Admin)
  ORGANISATION: {
    COURSES: '/Organisation/Courses',
    BATCHES: '/Organisation/Batches',
    CLASSES: '/Organisation/Classes.v2',
    ASSIGNMENTS: '/Organisation/Assignments',
    MENTORS: '/Organisation/Mentors',
    MENTORS_ALL: '/Organisation/MentorsAll',
    DISCOUNTS: '/Organisation/Discounts',
    TAXES: '/Organisation/Taxes',
    // Resources
    RECORDINGS: '/Organisation/ClassRecordings',
    NOTES: '/Organisation/ClassNotes',
  },

  // Workshops
  WORKSHOP: {
    LIST: '/Workshop',
    DETAILS: '/WorkshopDetails',
    UPCOMING: '/Workshop/Upcoming',
    REGISTER: '/WorkshopRegistration',
    BY_MENTOR: '/WorkshopMentor',
    BY_STATUS: '/Workshop/Status',
    TESTIMONIALS: '/WorkshopTestimonials',
    TOOLS: '/WorkshopTools',
  },

  // Talk Sessions
  TALK_SESSIONS: {
    LIST: '/CustomerTalkSessions',
    PLANS: '/OrganisationTalkSessionPlans',
  },

  // Website
  WEBSITE: {
    BOOKINGS: '/Bookings',
    ENQUIRIES: '/Enquiries',
    MENTORS: '/Mentors',
  },
} as const;
