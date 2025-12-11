# UI/UX Design Guidelines

## 🎨 Design System

### Color Palette

#### Primary Colors (Brand)
```css
/* AcceleratorX Brand Colors */
--primary: 240 5.9% 10%;           /* Dark - Primary actions */
--primary-foreground: 0 0% 98%;     /* Light text on primary */

/* Accent for highlights */
--accent-blue: 224 76% 48%;         /* Interactive elements */
--accent-green: 142 76% 36%;        /* Success states */
--accent-amber: 38 92% 50%;         /* Warnings */
--accent-red: 0 84% 60%;            /* Errors, destructive */
```

#### Semantic Colors
```css
/* Status Colors */
--status-live: 0 84% 60%;           /* Red - Live classes */
--status-upcoming: 280 65% 60%;     /* Purple - Upcoming */
--status-completed: 224 76% 48%;    /* Blue - Completed */
--status-pending: 38 92% 50%;       /* Amber - Pending */
```

### Typography

#### Font Family
```css
--font-sans: 'Inter', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', monospace;
```

#### Font Sizes (Tailwind)
```
text-xs   → 12px (0.75rem)  - Captions, labels
text-sm   → 14px (0.875rem) - Body small, table cells
text-base → 16px (1rem)     - Body text
text-lg   → 18px (1.125rem) - Subheadings
text-xl   → 20px (1.25rem)  - Section headers
text-2xl  → 24px (1.5rem)   - Page titles
text-3xl  → 30px (1.875rem) - Hero titles
```

#### Font Weights
```
font-normal  → 400 - Body text
font-medium  → 500 - Labels, buttons
font-semibold → 600 - Headings
font-bold    → 700 - Emphasis
```

### Spacing System (Tailwind)
```
gap-1  → 4px   - Tight spacing (icons, inline)
gap-2  → 8px   - Small spacing (button content)
gap-3  → 12px  - Medium spacing (form fields)
gap-4  → 16px  - Standard spacing (cards)
gap-6  → 24px  - Large spacing (sections)
gap-8  → 32px  - Extra large (page sections)
```

### Border Radius
```
rounded-sm  → 4px  - Buttons, inputs
rounded-md  → 6px  - Cards, dialogs
rounded-lg  → 8px  - Large cards
rounded-xl  → 12px - Hero sections
rounded-full → 9999px - Avatars, badges
```

---

## 📐 Layout Patterns

### Page Layout
```
┌─────────────────────────────────────────────────────┐
│ Top Navbar (64px height)                            │
├──────────┬──────────────────────────────────────────┤
│          │                                          │
│ Sidebar  │  Main Content Area                       │
│ (256px)  │  (padding: 24px)                         │
│          │                                          │
│          │  ┌────────────────────────────────────┐  │
│          │  │ Page Header                        │  │
│          │  ├────────────────────────────────────┤  │
│          │  │                                    │  │
│          │  │ Content                            │  │
│          │  │                                    │  │
│          │  └────────────────────────────────────┘  │
│          │                                          │
└──────────┴──────────────────────────────────────────┘
```

### Card Grid Layouts
```tsx
// 3 Column Grid (Dashboard Stats)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {cards}
</div>

// 4 Column Grid (Classes, Assignments)
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
  {cards}
</div>

// 2 Column Split (Main + Sidebar)
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2">{mainContent}</div>
  <div>{sidebar}</div>
</div>
```

---

## 🎭 Component Variants

### Button Variants
```tsx
// Primary - Main actions
<Button>Enroll Now</Button>

// Secondary - Alternative actions
<Button variant="secondary">View Details</Button>

// Outline - Less emphasis
<Button variant="outline">Cancel</Button>

// Ghost - Minimal emphasis
<Button variant="ghost">Skip</Button>

// Destructive - Dangerous actions
<Button variant="destructive">Delete</Button>

// Link - Navigation-style
<Button variant="link">Learn more</Button>
```

### Button Sizes
```tsx
<Button size="sm">Small</Button>   // 32px height
<Button size="default">Default</Button> // 40px height
<Button size="lg">Large</Button>   // 48px height
<Button size="icon">🔔</Button>    // Square icon button
```

### Card Variants
```tsx
// Default Card
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>Actions</CardFooter>
</Card>

// Hover Card (Interactive)
<Card className="transition-all hover:shadow-lg hover:-translate-y-1">

// Highlighted Card (Selected/Featured)
<Card className="border-primary ring-2 ring-primary/20">
```

---

## 📱 Responsive Design

### Breakpoint Strategy
```
< 640px  : Mobile (1 column, stacked layouts)
640-768  : Mobile landscape (2 columns where appropriate)
768-1024 : Tablet (sidebar hidden, 2-3 columns)
1024-1280: Desktop (sidebar visible, full layouts)
> 1280   : Large desktop (more columns, larger spacing)
```

### Mobile-First Patterns
```tsx
// Hide sidebar on mobile
<Sidebar className="hidden lg:flex" />

// Stack to columns
<div className="flex flex-col md:flex-row gap-4">

// Responsive text
<h1 className="text-xl md:text-2xl lg:text-3xl">

// Responsive padding
<div className="p-4 md:p-6 lg:p-8">
```

### Mobile Navigation
```tsx
// Bottom navigation for mobile
<nav className="fixed bottom-0 left-0 right-0 md:hidden bg-background border-t">
  <div className="flex justify-around py-2">
    <NavItem icon={Home} label="Home" />
    <NavItem icon={Video} label="Classes" />
    <NavItem icon={Bell} label="Alerts" />
    <NavItem icon={User} label="Profile" />
  </div>
</nav>
```

---

## ✨ Animation Guidelines

### Motion Principles
1. **Subtle** - Animations should enhance, not distract
2. **Fast** - Keep durations under 300ms for UI feedback
3. **Purposeful** - Every animation should have meaning
4. **Consistent** - Use the same easing and duration patterns

### Standard Durations
```typescript
const durations = {
  instant: 0,        // Toggles
  fast: 150,         // Hover states
  normal: 200,       // Page transitions
  slow: 300,         // Modal open/close
  emphasis: 500,     // Attention-grabbing
};
```

### Easing Curves
```typescript
const easings = {
  easeOut: [0.0, 0.0, 0.2, 1],      // Enter animations
  easeIn: [0.4, 0.0, 1, 1],         // Exit animations
  easeInOut: [0.4, 0.0, 0.2, 1],    // Move animations
  spring: { type: 'spring', stiffness: 400, damping: 17 },
};
```

### Common Animation Patterns

#### Page Enter
```tsx
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.2 }}
>
```

#### List Stagger
```tsx
<motion.div
  initial="hidden"
  animate="visible"
  variants={{
    visible: { transition: { staggerChildren: 0.05 } },
  }}
>
  {items.map((item) => (
    <motion.div
      key={item.id}
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
      }}
    />
  ))}
</motion.div>
```

#### Hover Scale
```tsx
<motion.button
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
>
```

#### Skeleton Loading
```tsx
<Skeleton className="h-4 w-full animate-pulse" />
```

---

## 🔔 Feedback Patterns

### Toast Notifications
```tsx
// Success
toast.success('Assignment submitted successfully!');

// Error
toast.error('Failed to load classes. Please try again.');

// Info
toast.info('New notification received');

// Warning
toast.warning('Your session will expire in 5 minutes');

// With action
toast('Class starting soon', {
  action: {
    label: 'Join Now',
    onClick: () => navigate('/class/123'),
  },
});
```

### Loading States
```tsx
// Button loading
<Button disabled>
  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
  Loading...
</Button>

// Full page loading
<div className="flex h-screen items-center justify-center">
  <LoadingSpinner size="lg" text="Loading..." />
</div>

// Skeleton loading (preferred for content)
<div className="space-y-2">
  <Skeleton className="h-4 w-[250px]" />
  <Skeleton className="h-4 w-[200px]" />
</div>
```

### Empty States
```tsx
<EmptyState
  icon={FileText}
  title="No assignments yet"
  description="When your mentor assigns work, it will appear here."
  action={{
    label: "Browse Courses",
    onClick: () => navigate('/courses'),
  }}
/>
```

### Error States
```tsx
<ErrorState
  title="Something went wrong"
  description="We couldn't load your classes. Please try again."
  action={{
    label: "Retry",
    onClick: refetch,
  }}
/>
```

---

## 📋 Form Design

### Form Layout
```tsx
<form className="space-y-6">
  {/* Form sections with more spacing */}
  <div className="space-y-4">
    <FormField>
      <FormLabel>Email</FormLabel>
      <FormControl>
        <Input placeholder="you@example.com" />
      </FormControl>
      <FormDescription>We'll never share your email.</FormDescription>
      <FormMessage />
    </FormField>
  </div>
  
  {/* Actions */}
  <div className="flex justify-end gap-2">
    <Button variant="outline">Cancel</Button>
    <Button type="submit">Save Changes</Button>
  </div>
</form>
```

### Input States
```tsx
// Default
<Input placeholder="Enter text..." />

// Focused (automatic)
// Ring appears on focus

// Error
<Input className="border-destructive" />
<p className="text-sm text-destructive">This field is required</p>

// Disabled
<Input disabled />

// With icon
<div className="relative">
  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
  <Input className="pl-10" placeholder="Search..." />
</div>
```

---

## 🎯 Accessibility

### Focus Management
```tsx
// Visible focus rings (default in Shadcn)
focus:ring-2 focus:ring-ring focus:ring-offset-2

// Skip links
<a href="#main" className="sr-only focus:not-sr-only">
  Skip to main content
</a>
```

### Color Contrast
- Minimum 4.5:1 for normal text
- Minimum 3:1 for large text and icons
- Use semantic colors, not just color to convey meaning

### Screen Reader
```tsx
// Hide decorative elements
<Icon aria-hidden="true" />

// Provide labels
<Button aria-label="Close dialog">
  <X />
</Button>

// Live regions for updates
<div aria-live="polite" aria-atomic="true">
  {statusMessage}
</div>
```

---

## 📊 Data Display

### Tables
```tsx
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
      <TableHead className="text-right">Actions</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {data.map((row) => (
      <TableRow key={row.id}>
        <TableCell className="font-medium">{row.name}</TableCell>
        <TableCell><StatusBadge status={row.status} /></TableCell>
        <TableCell className="text-right">
          <Button variant="ghost" size="icon">
            <MoreHorizontal />
          </Button>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

### Stats/Metrics
```tsx
<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
  <StatCard
    title="Total Classes"
    value="24"
    icon={Video}
    trend={{ value: 12, isPositive: true }}
  />
  {/* ... */}
</div>
```

---

## 🌙 Dark Mode

### Implementation
```tsx
// Theme toggle
function ThemeToggle() {
  const { theme, setTheme } = useUIStore();
  
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  );
}

// Apply theme class to html
useEffect(() => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}, [theme]);
```

### Color Variables
All colors are defined with HSL values and automatically switch in dark mode via CSS variables.
