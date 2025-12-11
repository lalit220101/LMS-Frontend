# Folder Structure Plan

## 📁 Complete Folder Structure

```
New_LMS/
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   └── images/
│       ├── placeholders/
│       └── icons/
│
├── src/
│   ├── main.tsx                    # App entry point
│   ├── App.tsx                     # Root component with providers
│   ├── index.css                   # Global styles
│   │
│   ├── api/                        # API layer
│   │   ├── index.ts                # API exports
│   │   ├── client.ts               # Axios/Fetch client configuration
│   │   ├── endpoints.ts            # API endpoint constants
│   │   └── services/               # API service modules
│   │       ├── auth.service.ts
│   │       ├── customer.service.ts
│   │       ├── classes.service.ts
│   │       ├── assignments.service.ts
│   │       ├── doubts.service.ts
│   │       ├── certificates.service.ts
│   │       ├── notifications.service.ts
│   │       ├── cart.service.ts
│   │       ├── wallet.service.ts
│   │       ├── jobs.service.ts
│   │       ├── portfolio.service.ts
│   │       ├── organisation.service.ts
│   │       └── workshop.service.ts
│   │
│   ├── assets/                     # Static assets
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   │
│   ├── components/                 # Reusable components
│   │   ├── ui/                     # Shadcn UI components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── table.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── calendar.tsx
│   │   │   └── ...
│   │   │
│   │   ├── common/                 # Common reusable components
│   │   │   ├── Logo.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── ImagePreview.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── DatePicker.tsx
│   │   │
│   │   ├── layout/                 # Layout components
│   │   │   ├── RootLayout.tsx
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── MentorLayout.tsx
│   │   │   ├── AdminLayout.tsx
│   │   │   ├── AuthLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── TopNavbar.tsx
│   │   │   ├── MobileNav.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── BreadcrumbNav.tsx
│   │   │
│   │   ├── cards/                  # Card components
│   │   │   ├── ClassCard.tsx
│   │   │   ├── CourseCard.tsx
│   │   │   ├── AssignmentCard.tsx
│   │   │   ├── DoubtCard.tsx
│   │   │   ├── CertificateCard.tsx
│   │   │   ├── JobCard.tsx
│   │   │   ├── NotificationCard.tsx
│   │   │   ├── StatCard.tsx
│   │   │   └── BatchCard.tsx
│   │   │
│   │   ├── forms/                  # Form components
│   │   │   ├── LoginForm.tsx
│   │   │   ├── ProfileForm.tsx
│   │   │   ├── DoubtForm.tsx
│   │   │   ├── AssignmentSubmitForm.tsx
│   │   │   ├── JobApplicationForm.tsx
│   │   │   └── PortfolioForm.tsx
│   │   │
│   │   ├── modals/                 # Modal/Dialog components
│   │   │   ├── ClassDetailsModal.tsx
│   │   │   ├── AssignmentModal.tsx
│   │   │   ├── DoubtChatModal.tsx
│   │   │   ├── CertificatePreviewModal.tsx
│   │   │   ├── PaymentModal.tsx
│   │   │   └── ConfirmActionModal.tsx
│   │   │
│   │   ├── tables/                 # Table components
│   │   │   ├── DataTable.tsx
│   │   │   ├── ClassesTable.tsx
│   │   │   ├── AssignmentsTable.tsx
│   │   │   ├── UsersTable.tsx
│   │   │   ├── JobsTable.tsx
│   │   │   └── TransactionsTable.tsx
│   │   │
│   │   └── video/                  # Video player components
│   │       ├── VimeoPlayer.tsx
│   │       ├── VideoControls.tsx
│   │       └── VideoThumbnail.tsx
│   │
│   ├── features/                   # Feature-based modules
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── utils/
│   │   │
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   ├── WelcomeBanner.tsx
│   │   │   │   ├── StatsOverview.tsx
│   │   │   │   ├── UpcomingClasses.tsx
│   │   │   │   ├── RecentActivity.tsx
│   │   │   │   └── QuickActions.tsx
│   │   │   └── hooks/
│   │   │
│   │   ├── classes/
│   │   │   ├── components/
│   │   │   │   ├── ClassList.tsx
│   │   │   │   ├── ClassCalendar.tsx
│   │   │   │   ├── ClassPlayer.tsx
│   │   │   │   ├── ClassNotes.tsx
│   │   │   │   ├── CaseStudies.tsx
│   │   │   │   └── Recordings.tsx
│   │   │   └── hooks/
│   │   │       └── useClasses.ts
│   │   │
│   │   ├── assignments/
│   │   │   ├── components/
│   │   │   │   ├── AssignmentList.tsx
│   │   │   │   ├── AssignmentDetails.tsx
│   │   │   │   ├── SubmissionForm.tsx
│   │   │   │   └── GradeDisplay.tsx
│   │   │   └── hooks/
│   │   │       └── useAssignments.ts
│   │   │
│   │   ├── doubts/
│   │   │   ├── components/
│   │   │   │   ├── DoubtList.tsx
│   │   │   │   ├── DoubtDetails.tsx
│   │   │   │   ├── DoubtChat.tsx
│   │   │   │   └── CreateDoubt.tsx
│   │   │   └── hooks/
│   │   │       └── useDoubts.ts
│   │   │
│   │   ├── certificates/
│   │   │   ├── components/
│   │   │   │   ├── CertificateList.tsx
│   │   │   │   ├── CertificatePreview.tsx
│   │   │   │   └── CertificateDownload.tsx
│   │   │   └── hooks/
│   │   │       └── useCertificates.ts
│   │   │
│   │   ├── resources/
│   │   │   ├── components/
│   │   │   │   ├── ResourceList.tsx
│   │   │   │   ├── LectureView.tsx
│   │   │   │   └── ResourceDownload.tsx
│   │   │   └── hooks/
│   │   │       └── useResources.ts
│   │   │
│   │   ├── notifications/
│   │   │   ├── components/
│   │   │   │   ├── NotificationList.tsx
│   │   │   │   ├── NotificationItem.tsx
│   │   │   │   └── NotificationBell.tsx
│   │   │   └── hooks/
│   │   │       └── useNotifications.ts
│   │   │
│   │   ├── cart/
│   │   │   ├── components/
│   │   │   │   ├── CartItems.tsx
│   │   │   │   ├── CartSummary.tsx
│   │   │   │   ├── Checkout.tsx
│   │   │   │   └── CouponInput.tsx
│   │   │   └── hooks/
│   │   │       └── useCart.ts
│   │   │
│   │   ├── wallet/
│   │   │   ├── components/
│   │   │   │   ├── WalletBalance.tsx
│   │   │   │   ├── TransactionHistory.tsx
│   │   │   │   ├── ReferralSection.tsx
│   │   │   │   └── CoinsDisplay.tsx
│   │   │   └── hooks/
│   │   │       └── useWallet.ts
│   │   │
│   │   ├── jobs/
│   │   │   ├── components/
│   │   │   │   ├── JobList.tsx
│   │   │   │   ├── JobDetails.tsx
│   │   │   │   ├── AppliedJobs.tsx
│   │   │   │   └── JobApplication.tsx
│   │   │   └── hooks/
│   │   │       └── useJobs.ts
│   │   │
│   │   ├── interview-prep/
│   │   │   ├── components/
│   │   │   │   ├── PrepQuestions.tsx
│   │   │   │   ├── PrepCategories.tsx
│   │   │   │   └── MockInterview.tsx
│   │   │   └── hooks/
│   │   │       └── useInterviewPrep.ts
│   │   │
│   │   ├── portfolio/
│   │   │   ├── components/
│   │   │   │   ├── PortfolioBuilder.tsx
│   │   │   │   ├── ProjectCard.tsx
│   │   │   │   ├── SkillsSection.tsx
│   │   │   │   └── PortfolioPreview.tsx
│   │   │   └── hooks/
│   │   │       └── usePortfolio.ts
│   │   │
│   │   ├── profile/
│   │   │   ├── components/
│   │   │   │   ├── ProfileView.tsx
│   │   │   │   ├── ProfileEdit.tsx
│   │   │   │   ├── AvatarUpload.tsx
│   │   │   │   └── SettingsForm.tsx
│   │   │   └── hooks/
│   │   │       └── useProfile.ts
│   │   │
│   │   ├── community/
│   │   │   ├── components/
│   │   │   │   ├── CommunityFeed.tsx
│   │   │   │   ├── PostCard.tsx
│   │   │   │   └── CreatePost.tsx
│   │   │   └── hooks/
│   │   │       └── useCommunity.ts
│   │   │
│   │   ├── acce-bud/                # AI Chatbot feature
│   │   │   ├── components/
│   │   │   │   ├── ChatInterface.tsx
│   │   │   │   ├── MessageBubble.tsx
│   │   │   │   └── ChatInput.tsx
│   │   │   └── hooks/
│   │   │       └── useChat.ts
│   │   │
│   │   ├── mentor/                  # Mentor portal features
│   │   │   ├── components/
│   │   │   │   ├── MentorDashboard.tsx
│   │   │   │   ├── MentorClasses.tsx
│   │   │   │   ├── DoubtQueue.tsx
│   │   │   │   └── AttendanceMarking.tsx
│   │   │   └── hooks/
│   │   │       └── useMentor.ts
│   │   │
│   │   └── admin/                   # Admin portal features
│   │       ├── components/
│   │       │   ├── AdminDashboard.tsx
│   │       │   ├── UserManagement.tsx
│   │       │   ├── MentorManagement.tsx
│   │       │   ├── BatchManagement.tsx
│   │       │   ├── ClassManagement.tsx
│   │       │   ├── AssignmentManagement.tsx
│   │       │   ├── JobManagement.tsx
│   │       │   └── Analytics.tsx
│   │       └── hooks/
│   │           └── useAdmin.ts
│   │
│   ├── hooks/                       # Global custom hooks
│   │   ├── useAuth.ts
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useMediaQuery.ts
│   │   ├── useClickOutside.ts
│   │   ├── useIntersectionObserver.ts
│   │   ├── useKeyboardShortcut.ts
│   │   └── useTheme.ts
│   │
│   ├── lib/                         # Utility libraries
│   │   ├── utils.ts                 # Shadcn utils (cn function)
│   │   ├── axios.ts                 # Axios instance
│   │   ├── queryClient.ts           # TanStack Query client
│   │   └── constants.ts             # App constants
│   │
│   ├── pages/                       # Page components
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── MentorLoginPage.tsx
│   │   │   ├── VerifyUserPage.tsx
│   │   │   └── VerifyMentorPage.tsx
│   │   │
│   │   ├── customer/                # Student pages
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── MyClassPage.tsx
│   │   │   ├── AssignmentsPage.tsx
│   │   │   ├── DoubtsPage.tsx
│   │   │   ├── ResourcesPage.tsx
│   │   │   ├── CertificatesPage.tsx
│   │   │   ├── CommunityPage.tsx
│   │   │   ├── JobsPage.tsx
│   │   │   ├── InterviewPrepPage.tsx
│   │   │   ├── PortfolioPage.tsx
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── SettingsPage.tsx
│   │   │   ├── AcceBudPage.tsx
│   │   │   ├── CartPage.tsx
│   │   │   ├── CheckoutPage.tsx
│   │   │   └── WalletPage.tsx
│   │   │
│   │   ├── mentor/
│   │   │   ├── MentorDashboardPage.tsx
│   │   │   ├── MentorClassPage.tsx
│   │   │   └── SolveDoubtsPage.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── AdminDashboardPage.tsx
│   │   │   ├── UsersPage.tsx
│   │   │   ├── MentorsPage.tsx
│   │   │   ├── BatchesPage.tsx
│   │   │   ├── ClassesPage.tsx
│   │   │   ├── AdminAssignmentsPage.tsx
│   │   │   ├── AdminDoubtsPage.tsx
│   │   │   ├── AdminJobsPage.tsx
│   │   │   ├── AdminResourcesPage.tsx
│   │   │   └── AdminInterviewPrepPage.tsx
│   │   │
│   │   ├── NotFoundPage.tsx
│   │   └── ErrorPage.tsx
│   │
│   ├── routes/                      # Route configuration
│   │   ├── index.tsx                # Main router setup
│   │   ├── ProtectedRoute.tsx
│   │   ├── customer.routes.tsx
│   │   ├── mentor.routes.tsx
│   │   └── admin.routes.tsx
│   │
│   ├── store/                       # Global state (Zustand)
│   │   ├── index.ts
│   │   ├── authStore.ts
│   │   ├── uiStore.ts
│   │   ├── notificationStore.ts
│   │   └── cartStore.ts
│   │
│   ├── types/                       # TypeScript types
│   │   ├── index.ts
│   │   ├── api.types.ts
│   │   ├── auth.types.ts
│   │   ├── customer.types.ts
│   │   ├── class.types.ts
│   │   ├── assignment.types.ts
│   │   ├── doubt.types.ts
│   │   ├── certificate.types.ts
│   │   ├── notification.types.ts
│   │   ├── cart.types.ts
│   │   ├── wallet.types.ts
│   │   ├── job.types.ts
│   │   ├── portfolio.types.ts
│   │   ├── organisation.types.ts
│   │   └── workshop.types.ts
│   │
│   ├── utils/                       # Utility functions
│   │   ├── formatters.ts            # Date, currency, etc.
│   │   ├── validators.ts            # Validation helpers
│   │   ├── storage.ts               # Local storage helpers
│   │   ├── request.ts               # Request signature generation
│   │   └── helpers.ts               # General helpers
│   │
│   └── config/                      # Configuration
│       ├── app.config.ts            # App configuration
│       ├── api.config.ts            # API configuration
│       └── theme.config.ts          # Theme configuration
│
├── .env                             # Environment variables
├── .env.example                     # Example env file
├── .eslintrc.json                   # ESLint config
├── .prettierrc                      # Prettier config
├── components.json                  # Shadcn config
├── index.html                       # HTML template
├── package.json
├── tailwind.config.ts               # Tailwind config
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 📂 Folder Descriptions

### `/src/api/`
Contains all API-related code including the HTTP client configuration, endpoint constants, and service modules for each feature.

### `/src/components/`
Reusable components organized by type:
- `ui/` - Shadcn UI components (auto-generated)
- `common/` - App-wide reusable components
- `layout/` - Layout and navigation components
- `cards/` - Card-style components
- `forms/` - Form components
- `modals/` - Modal/Dialog components
- `tables/` - Table components
- `video/` - Video player components

### `/src/features/`
Feature-based modules containing components, hooks, and utilities specific to each feature. This promotes code colocation and makes it easier to find related code.

### `/src/hooks/`
Global custom hooks that can be used across the application.

### `/src/pages/`
Page components that correspond to routes. These compose feature components to create complete pages.

### `/src/routes/`
Route configuration files using React Router v7.

### `/src/store/`
Zustand stores for global client state management.

### `/src/types/`
TypeScript type definitions organized by feature.

### `/src/utils/`
Utility functions for formatting, validation, storage, etc.

---

## 🎯 Key Principles

1. **Feature-First Organization**: Code is organized by feature, making it easier to find and maintain related code.

2. **Component Composition**: Build complex UIs by composing smaller, reusable components.

3. **Separation of Concerns**: Keep API logic, state management, and UI separate.

4. **Type Safety**: Use TypeScript for all code with proper type definitions.

5. **Scalability**: Structure allows for easy addition of new features without reorganization.
