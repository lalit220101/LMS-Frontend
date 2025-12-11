# AcceleratorX LMS - New Frontend Project Overview

## 📋 Project Summary

This document outlines the complete plan for rebuilding the AcceleratorX LMS Frontend using modern technologies and best practices. The new frontend will be built with **React + TypeScript + Vite** for optimal developer experience and performance.

---

## 🎯 Project Goals

1. **Modern Stack**: Replace Next.js + MUI with React + Vite + Shadcn UI
2. **Better Performance**: Faster builds, smaller bundles, optimized loading
3. **Improved DX**: Better TypeScript support, cleaner code architecture
4. **Maintainability**: Clear folder structure, reusable components, proper state management
5. **Scalability**: Easy to add new features and modules

---

## 🛠️ Technology Stack

### Core Framework
| Technology | Purpose | Why |
|------------|---------|-----|
| **React 19** | UI Library | Latest features, concurrent rendering |
| **TypeScript 5.x** | Type Safety | Catch errors at compile time |
| **Vite 7.x** | Build Tool | Lightning fast HMR, optimized builds |

### UI & Styling
| Technology | Purpose | Why |
|------------|---------|-----|
| **Shadcn UI** | Component Library | Customizable, accessible, modern design |
| **Tailwind CSS 4** | Utility CSS | Rapid styling, consistent design system |
| **Lucide React** | Icons | Beautiful, consistent icon set |
| **Motion (Framer Motion)** | Animations | Smooth, performant animations |

### Data Management
| Technology | Purpose | Why |
|------------|---------|-----|
| **TanStack Query v5** | Server State | Caching, revalidation, optimistic updates |
| **Zustand** | Client State | Simple, performant global state |
| **React Hook Form** | Form Management | Performance, validation, easy integration |
| **Zod** | Schema Validation | Type-safe validation for forms & API |

### Routing & Navigation
| Technology | Purpose | Why |
|------------|---------|-----|
| **React Router v7** | Routing | Industry standard, nested routes, loaders |

### Development Tools
| Technology | Purpose | Why |
|------------|---------|-----|
| **ESLint** | Linting | Code quality |
| **Prettier** | Formatting | Consistent code style |
| **TanStack Query Devtools** | Debugging | Inspect queries, mutations |

---

## 📊 Feature Modules (Based on Backend)

### 1. Authentication Module
- Customer Login (OTPless integration)
- Mentor Login
- Session Management
- Protected Routes

### 2. Dashboard Module
- Overview Statistics
- Enrolled Courses/Batches
- Upcoming Classes
- Recent Activities
- Notifications

### 3. Classes Module
- Live Class List
- Class Schedule Calendar
- Video Player (Vimeo integration)
- Class Notes
- Case Studies
- Recordings

### 4. Assignments Module
- Assignment List
- Assignment Details
- Submission Upload
- Grades & Feedback
- Advanced Search

### 5. Doubts Module
- Raise Doubt
- Doubt List
- Chat Interface
- Mentor Responses

### 6. Resources Module
- Lecture Materials
- Downloadable Resources
- Course Content

### 7. Certificates Module
- Certificate List
- Certificate Preview
- Download Certificates

### 8. Community Module
- Community Feed
- Discussions
- Peer Interaction

### 9. Jobs Module
- Job Listings
- Applied Jobs
- Job Applications

### 10. Interview Preparation Module
- Practice Questions
- Interview Tips
- Mock Interviews

### 11. Portfolio Module
- Portfolio Builder
- Project Showcase
- Skills Display

### 12. Profile Module
- User Profile
- Edit Profile
- Profile Picture Upload

### 13. Wallet & Payments Module
- Wallet Balance
- Transactions History
- Referrals
- Coins System

### 14. Cart & Checkout Module (v2 APIs)
- Cart Management
- Checkout Flow
- Payment Integration
- Coupon Codes

### 15. Notifications Module
- Notification List
- Mark as Read
- Unread Count
- Push Notifications

---

## 👨‍🏫 Mentor Portal Modules

### 1. Mentor Dashboard
- Assigned Batches
- Upcoming Classes
- Pending Doubts

### 2. Mentor Classes
- Class Management
- Start Live Class
- Attendance Tracking

### 3. Solve Doubts
- Doubt Queue
- Response Interface
- Chat with Students

---

## 👑 Admin Portal Modules

### 1. Admin Dashboard
- Platform Analytics
- User Statistics
- Revenue Overview

### 2. User Management
- Customer List
- Customer Details
- Enrollment Management

### 3. Mentor Management
- Mentor List
- Mentor Assignments
- Attendance Tracking

### 4. Batch Management
- Batch List
- Batch Creation
- Student Assignment

### 5. Class Management
- Class Scheduling
- Class Recordings Upload
- Notes & Case Studies

### 6. Assignment Management
- Create Assignments
- Review Submissions
- Grading

### 7. Job Management
- Post Jobs
- Manage Applications
- Job Analytics

### 8. Resource Management
- Upload Resources
- Manage Content
- Course Materials

### 9. Doubt Management
- Doubt Overview
- Assign to Mentors
- Response Tracking

### 10. Interview Prep Management
- Add Questions
- Manage Categories

---

## 🔌 Backend API Integration

### V2 Endpoints (Priority - New APIs)
```
CustomerCartCoins.v2
CustomerCartItems.v2
CustomerCarts.v2
CustomerCheckout.v2
CustomerCheckoutWebhook.v2
CustomerClasses.v2
OrganisationClasses.v2
```

### Customer Endpoints
```
/Customer - Profile operations
/CustomerAll - All customer data
/CustomerAssignments - Assignment operations
/CustomerCertificates - Certificate access
/CustomerClasses - Class access
/CustomerDoubts - Doubt operations
/CustomerEnrollments - Enrollment data
/CustomerNotifications - Notification operations
/CustomerPayments - Payment history
/CustomerPortfolio - Portfolio operations
/CustomerWallets - Wallet operations
```

### Organisation Endpoints
```
/OrganisationAssignments
/OrganisationBatches
/OrganisationClasses
/OrganisationCourses
/OrganisationJobs
/OrganisationMentors
/OrganisationInterviewPreparations
```

### Workshop Endpoints
```
/Workshop
/WorkshopDetails
/WorkshopRegistration
/WorkshopUpcoming
```

---

## 📅 Implementation Phases

### Phase 1: Foundation (Week 1-2)
- Project setup & configuration
- Folder structure
- Base components (Shadcn)
- Routing setup
- API client setup
- Authentication flow

### Phase 2: Core Features (Week 3-4)
- Dashboard
- Classes Module
- Assignments Module
- Profile Module

### Phase 3: Extended Features (Week 5-6)
- Doubts Module
- Resources Module
- Certificates Module
- Notifications

### Phase 4: Advanced Features (Week 7-8)
- Cart & Checkout (v2)
- Wallet & Payments
- Jobs Module
- Interview Prep

### Phase 5: Portals (Week 9-10)
- Mentor Portal
- Admin Portal
- Advanced Admin Features

### Phase 6: Polish & Launch (Week 11-12)
- Animations & Micro-interactions
- Performance Optimization
- Testing
- Documentation
- Deployment

---

## 📝 Next Steps

1. Review the folder structure plan (`02-FOLDER-STRUCTURE.md`)
2. Review the component architecture (`03-COMPONENT-ARCHITECTURE.md`)
3. Review the API integration plan (`04-API-INTEGRATION.md`)
4. Review the page structure (`05-PAGE-STRUCTURE.md`)
5. Review the state management plan (`06-STATE-MANAGEMENT.md`)
6. Start implementation with dependencies setup
