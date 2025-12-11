# Component Architecture

## 🏗️ Component Design Principles

### 1. Atomic Design Pattern
Components are organized following atomic design principles:
- **Atoms**: Basic UI elements (buttons, inputs, badges)
- **Molecules**: Simple component groups (form fields, cards)
- **Organisms**: Complex component sections (navigation, data tables)
- **Templates**: Page layouts
- **Pages**: Complete page views

### 2. Composition Over Inheritance
Use component composition to build complex UIs from simpler components.

### 3. Single Responsibility
Each component should do one thing well.

---

## 🎨 Shadcn UI Components to Install

### Essential Components
```bash
# Core UI
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add label
npx shadcn@latest add card
npx shadcn@latest add badge
npx shadcn@latest add avatar

# Forms
npx shadcn@latest add form
npx shadcn@latest add select
npx shadcn@latest add checkbox
npx shadcn@latest add radio-group
npx shadcn@latest add textarea
npx shadcn@latest add switch

# Navigation
npx shadcn@latest add tabs
npx shadcn@latest add navigation-menu
npx shadcn@latest add breadcrumb
npx shadcn@latest add dropdown-menu

# Overlays
npx shadcn@latest add dialog
npx shadcn@latest add sheet
npx shadcn@latest add popover
npx shadcn@latest add tooltip
npx shadcn@latest add alert-dialog

# Data Display
npx shadcn@latest add table
npx shadcn@latest add skeleton
npx shadcn@latest add separator
npx shadcn@latest add scroll-area
npx shadcn@latest add progress

# Feedback
npx shadcn@latest add toast
npx shadcn@latest add alert
npx shadcn@latest add sonner

# Date/Time
npx shadcn@latest add calendar
npx shadcn@latest add date-picker

# Other
npx shadcn@latest add command
npx shadcn@latest add pagination
npx shadcn@latest add collapsible
npx shadcn@latest add accordion
npx shadcn@latest add sidebar
```

---

## 📦 Common Components

### LoadingSpinner.tsx
```tsx
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

export function LoadingSpinner({ 
  size = 'md', 
  className,
  text 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center gap-2', className)}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <Loader2 className={cn(sizeClasses[size], 'text-primary')} />
      </motion.div>
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
    </div>
  );
}
```

### EmptyState.tsx
```tsx
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-12 text-center"
    >
      <div className="rounded-full bg-muted p-4 mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-md mb-4">{description}</p>
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </motion.div>
  );
}
```

### PageHeader.tsx
```tsx
import { motion } from 'motion/react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  description?: string;
  showBackButton?: boolean;
  actions?: React.ReactNode;
}

export function PageHeader({ 
  title, 
  description, 
  showBackButton = false,
  actions 
}: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between mb-6"
    >
      <div className="flex items-center gap-4">
        {showBackButton && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </motion.div>
  );
}
```

### StatusBadge.tsx
```tsx
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type Status = 
  | 'pending' 
  | 'active' 
  | 'completed' 
  | 'cancelled' 
  | 'live'
  | 'upcoming'
  | 'ended';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig: Record<Status, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100' },
  active: { label: 'Active', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' },
  completed: { label: 'Completed', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100' },
  live: { label: 'Live', className: 'bg-red-500 text-white animate-pulse' },
  upcoming: { label: 'Upcoming', className: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100' },
  ended: { label: 'Ended', className: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge className={cn('font-medium', config.className, className)}>
      {config.label}
    </Badge>
  );
}
```

---

## 🗂️ Card Components

### ClassCard.tsx
```tsx
import { motion } from 'motion/react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Calendar, Clock, Users, PlayCircle } from 'lucide-react';
import type { Class } from '@/types/class.types';

interface ClassCardProps {
  classData: Class;
  onJoin?: () => void;
  onViewRecording?: () => void;
}

export function ClassCard({ classData, onJoin, onViewRecording }: ClassCardProps) {
  const isLive = classData.status === 'live';
  const isUpcoming = classData.status === 'upcoming';
  const hasRecording = classData.recordingUrl;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="h-full">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold line-clamp-2">{classData.title}</h3>
              <p className="text-sm text-muted-foreground">{classData.mentorName}</p>
            </div>
            <StatusBadge status={classData.status} />
          </div>
        </CardHeader>
        
        <CardContent className="pb-2">
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{classData.date}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{classData.time} ({classData.duration})</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>{classData.batchName}</span>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="pt-2">
          {isLive && onJoin && (
            <Button className="w-full" onClick={onJoin}>
              <PlayCircle className="mr-2 h-4 w-4" />
              Join Now
            </Button>
          )}
          {!isLive && hasRecording && onViewRecording && (
            <Button variant="outline" className="w-full" onClick={onViewRecording}>
              <PlayCircle className="mr-2 h-4 w-4" />
              Watch Recording
            </Button>
          )}
          {isUpcoming && (
            <Button variant="secondary" className="w-full" disabled>
              Starts Soon
            </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}
```

### StatCard.tsx
```tsx
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
}

export function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon,
  trend,
  className 
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={cn('', className)}>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
          {description && (
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          )}
          {trend && (
            <p className={cn(
              'text-xs mt-1',
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            )}>
              {trend.isPositive ? '+' : ''}{trend.value}% from last month
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
```

---

## 🧭 Layout Components

### DashboardLayout.tsx
```tsx
import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { useSidebar } from '@/hooks/useSidebar';

export function DashboardLayout() {
  const { isOpen, isMobile } = useSidebar();

  return (
    <div className="min-h-screen bg-background">
      <TopNavbar />
      <div className="flex h-[calc(100vh-64px)]">
        <AnimatePresence mode="wait">
          {(isOpen || !isMobile) && (
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 20 }}
              className="hidden lg:flex w-64 flex-col border-r bg-card"
            >
              <Sidebar />
            </motion.aside>
          )}
        </AnimatePresence>
        
        <main className="flex-1 overflow-auto">
          <div className="container py-6">
            <AnimatePresence mode="wait">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
```

### Sidebar.tsx
```tsx
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Video, 
  FileText, 
  HelpCircle, 
  BookOpen,
  Award,
  Users,
  Briefcase,
  MessageSquare,
  User,
  Wallet,
  Bot,
  Settings
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Video, label: 'My Classes', href: '/my-class' },
  { icon: FileText, label: 'Assignments', href: '/assignments' },
  { icon: HelpCircle, label: 'Doubts', href: '/doubts' },
  { icon: BookOpen, label: 'Resources', href: '/resources' },
  { icon: Award, label: 'Certificates', href: '/certificates' },
  { icon: Users, label: 'Community', href: '/community' },
  { icon: Briefcase, label: 'Jobs', href: '/jobs' },
  { icon: MessageSquare, label: 'Interview Prep', href: '/interview-preparation' },
  { icon: User, label: 'My Portfolio', href: '/my-portfolio' },
  { icon: Wallet, label: 'Wallet', href: '/wallet' },
  { icon: Bot, label: 'Acce-Bud', href: '/acce-bud' },
  { icon: Settings, label: 'Settings', href: '/settings' },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <nav className="flex flex-col gap-1 p-4">
      {navItems.map((item) => {
        const isActive = location.pathname === item.href;
        
        return (
          <Link key={item.href} to={item.href}>
            <motion.div
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </motion.div>
          </Link>
        );
      })}
    </nav>
  );
}
```

---

## 🎬 Animation Patterns

### Page Transitions
```tsx
// Use consistent page enter/exit animations
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const pageTransition = {
  type: 'tween',
  ease: 'easeInOut',
  duration: 0.2,
};
```

### List Animations
```tsx
// Stagger children animations
const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};
```

### Micro-interactions
```tsx
// Hover and tap animations
<motion.div
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
>
  {/* Content */}
</motion.div>
```

### Loading States
```tsx
// Skeleton pulse animation (built into Shadcn)
<Skeleton className="h-4 w-[200px]" />

// Custom loading animation
<motion.div
  animate={{ opacity: [0.5, 1, 0.5] }}
  transition={{ duration: 1.5, repeat: Infinity }}
>
  Loading...
</motion.div>
```

---

## 🎯 Component Best Practices

1. **Props Interface**: Always define TypeScript interfaces for props
2. **Default Props**: Provide sensible defaults
3. **Composition**: Use children prop for flexible composition
4. **Accessibility**: Include proper ARIA attributes
5. **Loading States**: Handle loading, error, and empty states
6. **Animations**: Keep animations subtle and purposeful (< 300ms)
7. **Responsiveness**: Design mobile-first
8. **Dark Mode**: Support both light and dark themes
