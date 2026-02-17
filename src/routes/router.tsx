import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute, GuestRoute } from './guards';
import { ROUTES } from './paths';

// Loading component for suspense
// eslint-disable-next-line react-refresh/only-export-components
const PageLoader = () => (
  <div className="flex h-screen w-full items-center justify-center">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

// Lazy load layouts
const DashboardLayout = lazy(() => import('@/components/layout/DashboardLayout'));
const AuthLayout = lazy(() => import('@/components/layout/AuthLayout'));
const MentorLayout = lazy(() => import('@/components/layout/MentorLayout'));

// Lazy load auth pages
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const SignupPage = lazy(() => import('@/pages/auth/SignupPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const OtpPage = lazy(() => import('@/pages/auth/OtpPage'));
const UniversityLoginPage = lazy(() => import('@/pages/auth/UniversityLoginPage'));

// Lazy load customer pages
const DashboardPage = lazy(() => import('@/pages/customer/DashboardPage'));
const ClassesPage = lazy(() => import('@/pages/customer/ClassesPage'));
const ClassDetailPage = lazy(() => import('@/pages/customer/ClassDetailPage'));
const ClassVideoPage = lazy(() => import('@/pages/customer/ClassVideoPage'));
const AssignmentsPage = lazy(() => import('@/pages/customer/AssignmentsPage'));
const AssignmentDetailPage = lazy(() => import('@/pages/customer/AssignmentDetailPage'));
const DoubtsPage = lazy(() => import('@/pages/customer/DoubtsPage'));
const DoubtDetailPage = lazy(() => import('@/pages/customer/DoubtDetailPage'));
const CertificatesPage = lazy(() => import('@/pages/customer/CertificatesPage'));
const NotificationsPage = lazy(() => import('@/pages/customer/NotificationsPage'));
const ProfilePage = lazy(() => import('@/pages/customer/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/customer/SettingsPage'));
const CartPage = lazy(() => import('@/pages/customer/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/customer/CheckoutPage'));
const WalletPage = lazy(() => import('@/pages/customer/WalletPage'));
const JobsPage = lazy(() => import('@/pages/customer/JobsPage'));
const JobDetailPage = lazy(() => import('@/pages/customer/JobDetailPage'));
const PortfolioPage = lazy(() => import('@/pages/customer/PortfolioPage'));
const ResourcesPage = lazy(() => import('@/pages/customer/ResourcesPage'));
const ResourceDetailPage = lazy(() => import('@/pages/customer/ResourceDetailPage'));
const ResourceLecturePage = lazy(() => import('@/pages/customer/ResourceLecturePage'));
const ExplorePage = lazy(() => import('@/pages/customer/ExplorePage'));
const BuildrxPage = lazy(() => import('@/pages/customer/BuildrxPage'));
const CoursesPage = lazy(() => import('@/pages/customer').then(m => ({ default: m.CoursesPage })));
const CommunityPage = lazy(() => import('@/pages/customer/CommunityPage'));
const LeaderboardPage = lazy(() => import('@/pages/customer/LeaderboardPage'));
const SchedulePage = lazy(() => import('@/pages/customer/SchedulePage'));
const EventsPage = lazy(() => import('@/pages/customer/EventsPage'));
const ReferralsPage = lazy(() => import('@/pages/customer/ReferralsPage'));

// Lazy load mentor pages
const MentorDashboardPage = lazy(() => import('@/pages/mentor/DashboardPage'));
const MentorClassesPage = lazy(() => import('@/pages/mentor/ClassesPage'));
const MentorStudentsPage = lazy(() => import('@/pages/mentor/StudentsPage'));
const MentorDoubtsPage = lazy(() => import('@/pages/mentor/DoubtsPage'));

// Lazy load error pages
const NotFoundPage = lazy(() => import('@/pages/error/NotFoundPage'));
const UnauthorizedPage = lazy(() => import('@/pages/error/UnauthorizedPage'));

// Wrapper for suspense
// eslint-disable-next-line react-refresh/only-export-components
const SuspenseWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

export const router = createBrowserRouter([
  // Auth routes (guest only)
  {
    element: (
      <GuestRoute>
        <SuspenseWrapper>
          <AuthLayout />
        </SuspenseWrapper>
      </GuestRoute>
    ),
    children: [
      {
        path: ROUTES.AUTH.LOGIN,
        element: <SuspenseWrapper><LoginPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.AUTH.SIGNUP,
        element: <SuspenseWrapper><SignupPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.AUTH.FORGOT_PASSWORD,
        element: <SuspenseWrapper><ForgotPasswordPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.AUTH.OTP,
        element: <SuspenseWrapper><OtpPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.AUTH.UNIVERSITY_LOGIN,
        element: <SuspenseWrapper><UniversityLoginPage /></SuspenseWrapper>,
      },
    ],
  },

  // Customer routes (protected)
  {
    element: (
      <ProtectedRoute>
        <SuspenseWrapper>
          <DashboardLayout />
        </SuspenseWrapper>
      </ProtectedRoute>
    ),
    children: [
      {
        path: ROUTES.CUSTOMER.DASHBOARD,
        element: <SuspenseWrapper><DashboardPage /></SuspenseWrapper>,
      },
      // Classes
      {
        path: ROUTES.CUSTOMER.CLASSES,
        element: <SuspenseWrapper><ClassesPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.CUSTOMER.CLASS_DETAIL,
        element: <SuspenseWrapper><ClassDetailPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.CUSTOMER.CLASS_VIDEO,
        element: <SuspenseWrapper><ClassVideoPage /></SuspenseWrapper>,
      },
      // Assignments
      {
        path: ROUTES.CUSTOMER.ASSIGNMENTS,
        element: <SuspenseWrapper><AssignmentsPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.CUSTOMER.ASSIGNMENT_DETAIL,
        element: <SuspenseWrapper><AssignmentDetailPage /></SuspenseWrapper>,
      },
      // Doubts
      {
        path: ROUTES.CUSTOMER.DOUBTS,
        element: <SuspenseWrapper><DoubtsPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.CUSTOMER.DOUBT_DETAIL,
        element: <SuspenseWrapper><DoubtDetailPage /></SuspenseWrapper>,
      },
      // Certificates
      {
        path: ROUTES.CUSTOMER.CERTIFICATES,
        element: <SuspenseWrapper><CertificatesPage /></SuspenseWrapper>,
      },
      // Notifications
      {
        path: ROUTES.CUSTOMER.NOTIFICATIONS,
        element: <SuspenseWrapper><NotificationsPage /></SuspenseWrapper>,
      },
      // Profile & Settings
      {
        path: ROUTES.CUSTOMER.PROFILE,
        element: <SuspenseWrapper><ProfilePage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.CUSTOMER.SETTINGS,
        element: <SuspenseWrapper><SettingsPage /></SuspenseWrapper>,
      },
      // Cart & Checkout
      {
        path: ROUTES.CUSTOMER.CART,
        element: <SuspenseWrapper><CartPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.CUSTOMER.CHECKOUT,
        element: <SuspenseWrapper><CheckoutPage /></SuspenseWrapper>,
      },
      // Wallet
      {
        path: ROUTES.CUSTOMER.WALLET,
        element: <SuspenseWrapper><WalletPage /></SuspenseWrapper>,
      },
      // Jobs
      {
        path: ROUTES.CUSTOMER.JOBS,
        element: <SuspenseWrapper><JobsPage /></SuspenseWrapper>,
      },
      // Job Detail
      {
        path: ROUTES.CUSTOMER.JOB_DETAIL,
        element: <SuspenseWrapper><JobDetailPage /></SuspenseWrapper>,
      },
      // Portfolio
      {
        path: ROUTES.CUSTOMER.PORTFOLIO,
        element: <SuspenseWrapper><PortfolioPage /></SuspenseWrapper>,
      },
      // Resources
      {
        path: ROUTES.CUSTOMER.RESOURCES,
        element: <SuspenseWrapper><ResourcesPage /></SuspenseWrapper>,
      },
      // Resource Detail
      {
        path: ROUTES.CUSTOMER.RESOURCE_DETAIL,
        element: <SuspenseWrapper><ResourceDetailPage /></SuspenseWrapper>,
      },
      // Resource Lecture
      {
        path: ROUTES.CUSTOMER.RESOURCE_LECTURE,
        element: <SuspenseWrapper><ResourceLecturePage /></SuspenseWrapper>,
      },
      // Explore
      {
        path: ROUTES.CUSTOMER.EXPLORE,
        element: <SuspenseWrapper><ExplorePage /></SuspenseWrapper>,
      },
      // Buildrx
      {
        path: ROUTES.CUSTOMER.BUILDRX,
        element: <SuspenseWrapper><BuildrxPage /></SuspenseWrapper>,
      },
      // Courses
      {
        path: ROUTES.CUSTOMER.COURSES,
        element: <SuspenseWrapper><CoursesPage /></SuspenseWrapper>,
      },
      // Community
      {
        path: ROUTES.CUSTOMER.COMMUNITY,
        element: <SuspenseWrapper><CommunityPage /></SuspenseWrapper>,
      },
      // Leaderboard
      {
        path: ROUTES.CUSTOMER.LEADERBOARD,
        element: <SuspenseWrapper><LeaderboardPage /></SuspenseWrapper>,
      },
      // Schedule
      {
        path: ROUTES.CUSTOMER.SCHEDULE,
        element: <SuspenseWrapper><SchedulePage /></SuspenseWrapper>,
      },
      // Events
      {
        path: ROUTES.CUSTOMER.EVENTS,
        element: <SuspenseWrapper><EventsPage /></SuspenseWrapper>,
      },
      // Referrals
      {
        path: ROUTES.CUSTOMER.REFERRALS,
        element: <SuspenseWrapper><ReferralsPage /></SuspenseWrapper>,
      },
    ],
  },

  // Mentor routes (protected with role)
  {
    element: (
      <ProtectedRoute allowedRoles={['mentor', 'admin']}>
        <SuspenseWrapper>
          <MentorLayout />
        </SuspenseWrapper>
      </ProtectedRoute>
    ),
    children: [
      {
        path: ROUTES.MENTOR.DASHBOARD,
        element: <SuspenseWrapper><MentorDashboardPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.MENTOR.CLASSES,
        element: <SuspenseWrapper><MentorClassesPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.MENTOR.STUDENTS,
        element: <SuspenseWrapper><MentorStudentsPage /></SuspenseWrapper>,
      },
      {
        path: ROUTES.MENTOR.DOUBTS,
        element: <SuspenseWrapper><MentorDoubtsPage /></SuspenseWrapper>,
      },
    ],
  },

  // Public/Error routes
  {
    path: ROUTES.HOME,
    element: <SuspenseWrapper><ExplorePage /></SuspenseWrapper>,
  },
  {
    path: ROUTES.UNAUTHORIZED,
    element: <SuspenseWrapper><UnauthorizedPage /></SuspenseWrapper>,
  },
  {
    path: '*',
    element: <SuspenseWrapper><NotFoundPage /></SuspenseWrapper>,
  },
]);
