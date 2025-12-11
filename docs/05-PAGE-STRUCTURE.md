# Page Structure & Routes

## 🗺️ Application Routes

### Route Organization

```
/                           → Redirect to /login or /dashboard
├── /login                  → Customer Login
├── /mentor-login           → Mentor Login  
├── /verify-user            → OTP Verification
├── /verify-mentor          → Mentor OTP Verification
│
├── /dashboard              → Customer Dashboard (Protected)
├── /my-class               → Classes List
├── /my-class/:id           → Class Details/Player
├── /assignments            → Assignments List
├── /assignments/:id        → Assignment Details
├── /doubts                 → Doubts List
├── /doubts/:id             → Doubt Details/Chat
├── /resources              → Resources List
├── /resources/lecture/:id  → Lecture View
├── /certificates           → Certificates List
├── /certificates/:id       → Certificate Preview
├── /community              → Community Feed
├── /jobs                   → Jobs List
├── /jobs/:id               → Job Details
├── /interview-preparation  → Interview Prep
├── /my-portfolio           → Portfolio
├── /my-profile             → Profile View/Edit
├── /settings               → User Settings
├── /wallet                 → Wallet & Transactions
├── /cart                   → Shopping Cart
├── /checkout               → Checkout Flow
├── /acce-bud               → AI Chatbot
│
├── /mentor                 → Mentor Portal (Protected - Mentor Role)
│   ├── /mentor/dashboard   → Mentor Dashboard
│   ├── /mentor/classes     → Mentor Classes
│   ├── /mentor/doubts      → Solve Doubts
│   └── /mentor/attendance  → Attendance
│
└── /admin                  → Admin Portal (Protected - Admin Role)
    ├── /admin/dashboard    → Admin Dashboard
    ├── /admin/users        → User Management
    ├── /admin/mentors      → Mentor Management
    ├── /admin/batches      → Batch Management
    ├── /admin/classes      → Class Management
    ├── /admin/assignments  → Assignment Management
    ├── /admin/doubts       → Doubt Management
    ├── /admin/jobs         → Job Management
    ├── /admin/resources    → Resource Management
    └── /admin/interview-prep → Interview Prep Management
```

---

## 🧭 Router Configuration

### `/src/routes/index.tsx`
```tsx
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';

// Layouts
import { AuthLayout } from '@/components/layout/AuthLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MentorLayout } from '@/components/layout/MentorLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';

// Protected Route
import { ProtectedRoute } from './ProtectedRoute';

// Loading
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

// Lazy load pages
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const MentorLoginPage = lazy(() => import('@/pages/auth/MentorLoginPage'));
const VerifyUserPage = lazy(() => import('@/pages/auth/VerifyUserPage'));

const DashboardPage = lazy(() => import('@/pages/customer/DashboardPage'));
const MyClassPage = lazy(() => import('@/pages/customer/MyClassPage'));
const AssignmentsPage = lazy(() => import('@/pages/customer/AssignmentsPage'));
const DoubtsPage = lazy(() => import('@/pages/customer/DoubtsPage'));
const ResourcesPage = lazy(() => import('@/pages/customer/ResourcesPage'));
const CertificatesPage = lazy(() => import('@/pages/customer/CertificatesPage'));
const CommunityPage = lazy(() => import('@/pages/customer/CommunityPage'));
const JobsPage = lazy(() => import('@/pages/customer/JobsPage'));
const InterviewPrepPage = lazy(() => import('@/pages/customer/InterviewPrepPage'));
const PortfolioPage = lazy(() => import('@/pages/customer/PortfolioPage'));
const ProfilePage = lazy(() => import('@/pages/customer/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/customer/SettingsPage'));
const WalletPage = lazy(() => import('@/pages/customer/WalletPage'));
const CartPage = lazy(() => import('@/pages/customer/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/customer/CheckoutPage'));
const AcceBudPage = lazy(() => import('@/pages/customer/AcceBudPage'));

// Mentor pages
const MentorDashboardPage = lazy(() => import('@/pages/mentor/MentorDashboardPage'));
const MentorClassPage = lazy(() => import('@/pages/mentor/MentorClassPage'));
const SolveDoubtsPage = lazy(() => import('@/pages/mentor/SolveDoubtsPage'));

// Admin pages
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const UsersPage = lazy(() => import('@/pages/admin/UsersPage'));
const MentorsPage = lazy(() => import('@/pages/admin/MentorsPage'));
// ... more admin pages

const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));
const ErrorPage = lazy(() => import('@/pages/ErrorPage'));

// Suspense wrapper
const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<LoadingSpinner size="lg" text="Loading..." />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  // Redirect root to dashboard or login
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },

  // Auth Routes
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: withSuspense(LoginPage) },
      { path: '/mentor-login', element: withSuspense(MentorLoginPage) },
      { path: '/verify-user', element: withSuspense(VerifyUserPage) },
      { path: '/verify-mentor', element: withSuspense(VerifyUserPage) },
    ],
  },

  // Customer Routes (Protected)
  {
    element: <ProtectedRoute allowedRoles={['customer']} />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/dashboard', element: withSuspense(DashboardPage) },
          { path: '/my-class', element: withSuspense(MyClassPage) },
          { path: '/my-class/:id', element: withSuspense(MyClassPage) },
          { path: '/assignments', element: withSuspense(AssignmentsPage) },
          { path: '/assignments/:id', element: withSuspense(AssignmentsPage) },
          { path: '/doubts', element: withSuspense(DoubtsPage) },
          { path: '/doubts/:id', element: withSuspense(DoubtsPage) },
          { path: '/resources', element: withSuspense(ResourcesPage) },
          { path: '/resources/lecture/:id', element: withSuspense(ResourcesPage) },
          { path: '/certificates', element: withSuspense(CertificatesPage) },
          { path: '/certificates/:id', element: withSuspense(CertificatesPage) },
          { path: '/community', element: withSuspense(CommunityPage) },
          { path: '/jobs', element: withSuspense(JobsPage) },
          { path: '/jobs/:id', element: withSuspense(JobsPage) },
          { path: '/interview-preparation', element: withSuspense(InterviewPrepPage) },
          { path: '/my-portfolio', element: withSuspense(PortfolioPage) },
          { path: '/my-profile', element: withSuspense(ProfilePage) },
          { path: '/settings', element: withSuspense(SettingsPage) },
          { path: '/wallet', element: withSuspense(WalletPage) },
          { path: '/cart', element: withSuspense(CartPage) },
          { path: '/checkout', element: withSuspense(CheckoutPage) },
          { path: '/acce-bud', element: withSuspense(AcceBudPage) },
        ],
      },
    ],
  },

  // Mentor Routes (Protected)
  {
    element: <ProtectedRoute allowedRoles={['mentor']} />,
    children: [
      {
        element: <MentorLayout />,
        children: [
          { path: '/mentor/dashboard', element: withSuspense(MentorDashboardPage) },
          { path: '/mentor/classes', element: withSuspense(MentorClassPage) },
          { path: '/mentor/doubts', element: withSuspense(SolveDoubtsPage) },
        ],
      },
    ],
  },

  // Admin Routes (Protected)
  {
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: '/admin', element: <Navigate to="/admin/dashboard" replace /> },
          { path: '/admin/dashboard', element: withSuspense(AdminDashboardPage) },
          { path: '/admin/users', element: withSuspense(UsersPage) },
          { path: '/admin/mentors', element: withSuspense(MentorsPage) },
          // ... more admin routes
        ],
      },
    ],
  },

  // Error Routes
  { path: '/404', element: withSuspense(NotFoundPage) },
  { path: '/error', element: withSuspense(ErrorPage) },
  { path: '*', element: <Navigate to="/404" replace /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
```

---

## 🔒 Protected Route

### `/src/routes/ProtectedRoute.tsx`
```tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" text="Checking authentication..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // Redirect based on role
    const redirectPath = user.role === 'mentor' 
      ? '/mentor/dashboard' 
      : user.role === 'admin'
      ? '/admin/dashboard'
      : '/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
}
```

---

## 📄 Page Structure Examples

### Customer Dashboard Page
```tsx
// /src/pages/customer/DashboardPage.tsx
import { motion } from 'motion/react';
import { PageHeader } from '@/components/common/PageHeader';
import { WelcomeBanner } from '@/features/dashboard/components/WelcomeBanner';
import { StatsOverview } from '@/features/dashboard/components/StatsOverview';
import { UpcomingClasses } from '@/features/dashboard/components/UpcomingClasses';
import { RecentActivity } from '@/features/dashboard/components/RecentActivity';
import { QuickActions } from '@/features/dashboard/components/QuickActions';
import { useDashboard } from '@/features/dashboard/hooks/useDashboard';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function DashboardPage() {
  const { data, isLoading, error } = useDashboard();

  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading dashboard..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <PageHeader 
        title="Dashboard" 
        description="Welcome back! Here's your learning overview."
      />
      
      <WelcomeBanner />
      
      <StatsOverview stats={data?.stats} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UpcomingClasses classes={data?.upcomingClasses} />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
      
      <RecentActivity activities={data?.recentActivity} />
    </motion.div>
  );
}
```

### Classes Page
```tsx
// /src/pages/customer/MyClassPage.tsx
import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { PageHeader } from '@/components/common/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClassList } from '@/features/classes/components/ClassList';
import { ClassCalendar } from '@/features/classes/components/ClassCalendar';
import { ClassPlayer } from '@/features/classes/components/ClassPlayer';
import { useClasses } from '@/features/classes/hooks/useClasses';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Calendar, List } from 'lucide-react';

export default function MyClassPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const batchId = searchParams.get('batchId');
  const [view, setView] = useState<'list' | 'calendar'>('list');
  
  const { data: classes, isLoading } = useClasses({ batchId });

  // If class ID is provided, show class player
  if (id) {
    return <ClassPlayer classId={id} />;
  }

  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading classes..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <PageHeader 
        title="My Classes" 
        description="View and attend your scheduled classes"
        actions={
          <Tabs value={view} onValueChange={(v) => setView(v as 'list' | 'calendar')}>
            <TabsList>
              <TabsTrigger value="list">
                <List className="h-4 w-4 mr-2" />
                List
              </TabsTrigger>
              <TabsTrigger value="calendar">
                <Calendar className="h-4 w-4 mr-2" />
                Calendar
              </TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />
      
      {view === 'list' ? (
        <ClassList classes={classes} />
      ) : (
        <ClassCalendar classes={classes} />
      )}
    </motion.div>
  );
}
```

### Assignments Page
```tsx
// /src/pages/customer/AssignmentsPage.tsx
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { PageHeader } from '@/components/common/PageHeader';
import { AssignmentList } from '@/features/assignments/components/AssignmentList';
import { AssignmentDetails } from '@/features/assignments/components/AssignmentDetails';
import { AssignmentFilters } from '@/features/assignments/components/AssignmentFilters';
import { useAssignments } from '@/features/assignments/hooks/useAssignments';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function AssignmentsPage() {
  const { id } = useParams();
  const [filters, setFilters] = useState({});
  const { data: assignments, isLoading } = useAssignments(filters);

  // If assignment ID is provided, show details
  if (id) {
    return <AssignmentDetails assignmentId={id} />;
  }

  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading assignments..." />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <PageHeader 
        title="Assignments" 
        description="View and submit your assignments"
      />
      
      <AssignmentFilters onFilterChange={setFilters} />
      
      <AssignmentList assignments={assignments} />
    </motion.div>
  );
}
```

---

## 📱 Responsive Considerations

### Breakpoints (Tailwind CSS)
```
sm: 640px   → Mobile landscape
md: 768px   → Tablet
lg: 1024px  → Desktop
xl: 1280px  → Large desktop
2xl: 1536px → Extra large
```

### Layout Behavior
- **Mobile (< 1024px)**: Full-width content, bottom navigation or hamburger menu
- **Desktop (≥ 1024px)**: Sidebar visible, content in main area

### Key Responsive Patterns
1. **Cards**: Stack vertically on mobile, grid on desktop
2. **Tables**: Scroll horizontally or convert to cards on mobile
3. **Sidebar**: Hidden on mobile, shown on desktop
4. **Modals**: Full-screen on mobile, centered dialog on desktop
