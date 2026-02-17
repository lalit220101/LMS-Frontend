import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  FileText,
  // HelpCircle,
  Award,
  // Bell,
  Briefcase,
  // Wallet,
  User,
  // ShoppingCart,
  FolderOpen,
  Rocket,
  BookOpen,
  Calendar,
  Trophy,
  MessageSquare,
  CalendarDays,
  Share2,
} from 'lucide-react';
import {
  Sidebar as SidebarComponent,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { useAuthStore, useCartStore } from '@/store';
import { ROUTES } from '@/routes/paths';
import { Badge } from '@/components/ui/badge';

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: number | string;
  isHighlight?: boolean;
}

// Highlighted items
const highlightNavItems: NavItem[] = [
  { title: 'Buildrx', href: ROUTES.CUSTOMER.BUILDRX, icon: Rocket, badge: 'NEW', isHighlight: true },
  { title: 'Courses', href: ROUTES.CUSTOMER.COURSES, icon: BookOpen },
];

const mainNavItems: NavItem[] = [
  { title: 'Dashboard', href: ROUTES.CUSTOMER.DASHBOARD, icon: LayoutDashboard },
  // { title: 'Explore', href: ROUTES.CUSTOMER.EXPLORE, icon: Compass },
  { title: 'My Classes', href: ROUTES.CUSTOMER.CLASSES, icon: GraduationCap },
  { title: 'Assignments', href: ROUTES.CUSTOMER.ASSIGNMENTS, icon: FileText },
  { title: 'Schedule', href: ROUTES.CUSTOMER.SCHEDULE, icon: Calendar },
  { title: 'Resources', href: ROUTES.CUSTOMER.RESOURCES, icon: FolderOpen },
  // { title: 'Doubts', href: ROUTES.CUSTOMER.DOUBTS, icon: HelpCircle },
  { title: 'Leaderboard', href: ROUTES.CUSTOMER.LEADERBOARD, icon: Trophy },
  { title: 'Certificates', href: ROUTES.CUSTOMER.CERTIFICATES, icon: Award },
];

const secondaryNavItems: NavItem[] = [
  { title: 'Jobs', href: ROUTES.CUSTOMER.JOBS, icon: Briefcase },
  { title: 'Community', href: ROUTES.CUSTOMER.COMMUNITY, icon: MessageSquare },
  { title: 'Events', href: ROUTES.CUSTOMER.EVENTS, icon: CalendarDays },
  { title: 'Referrals', href: ROUTES.CUSTOMER.REFERRALS, icon: Share2 },
];

const accountNavItems: NavItem[] = [
  // { title: 'Cart', href: ROUTES.CUSTOMER.CART, icon: ShoppingCart },
  // { title: 'Wallet', href: ROUTES.CUSTOMER.WALLET, icon: Wallet },
  // { title: 'Notifications', href: ROUTES.CUSTOMER.NOTIFICATIONS, icon: Bell },
  { title: 'Profile', href: ROUTES.CUSTOMER.PROFILE, icon: User },
  // { title: 'Settings', href: ROUTES.CUSTOMER.SETTINGS, icon: Settings },
];

export function Sidebar() {
  const location = useLocation();
  const { customer } = useAuthStore();
  const { items: cartItems } = useCartStore();

  const renderNavItem = (item: NavItem) => {
    const isActive = location.pathname === item.href;
    const Icon = item.icon;

    // Dynamic badge for cart
    const badge = item.href === ROUTES.CUSTOMER.CART ? cartItems.length : item.badge;

    return (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton asChild isActive={isActive}>
          <Link to={item.href}>
            <Icon />
            <span>{item.title}</span>
            {badge !== undefined && Number(badge) > 0 && (
              <Badge variant="secondary" className="ml-auto h-5 w-5 p-0 flex items-center justify-center text-xs">
                {badge}
              </Badge>
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <SidebarComponent>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">A</span>
          </div>
          <span className="text-xl font-bold">AcceleratorX</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Highlights */}
        <SidebarGroup>
          {/* <SidebarGroupLabel>✨ Highlights</SidebarGroupLabel> */}
          <SidebarGroupContent>
            <SidebarMenu>
              {highlightNavItems.map((item) => {
                const isActive = location.pathname === item.href;
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={isActive} className="bg-primary/10 hover:bg-primary/20  ">
                      <Link to={item.href}>
                        <Icon className="text-primary" />
                        <span className="font-medium">{item.title}</span>
                        {item.badge && (
                          <Badge variant="default" className="ml-auto h-5 px-1.5 text-xs bg-primary text-primary-foreground">
                            {item.badge}
                          </Badge>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Learning</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => renderNavItem(item))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Secondary Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Career</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondaryNavItems.map((item) => renderNavItem(item))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* Account Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Account</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {accountNavItems.map((item) => renderNavItem(item))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
              <User className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{customer?.name || 'Student'}</p>
              <p className="text-xs text-muted-foreground truncate">{customer?.email}</p>
            </div>
          </div>
        </div>
      </SidebarFooter>
    </SidebarComponent>
  );
}
