import { useSyncExternalStore } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  SidebarProvider,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { useUIStore } from '@/store';

// Hook to check if component is mounted (SSR-safe)
const subscribe = () => () => { };
const getSnapshot = () => true;
const getServerSnapshot = () => false;

const useIsMounted = () => {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};

const DashboardLayout = () => {
  const isMounted = useIsMounted();
  const sidebar = useUIStore((state) => state.sidebar);
  const collapseSidebar = useUIStore((state) => state.collapseSidebar);
  const expandSidebar = useUIStore((state) => state.expandSidebar);

  if (!isMounted) {
    return null;
  }

  const handleOpenChange = (open: boolean) => {
    if (open) {
      expandSidebar();
    } else {
      collapseSidebar();
    }
  };

  return (
    <SidebarProvider open={!sidebar.isCollapsed} onOpenChange={handleOpenChange}>
      <div className="min-h-screen bg-background flex w-full ">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <SidebarInset className="flex-1">
          {/* Top Navbar */}
          <TopNavbar />


          {/* Page Content */}
          <main className="p-4 min-h-screen lg:p-6 pt-20 w-full bg-linear-to-br from-primary/10 dark:from-primary/25 via-background dark:to-primary/25  to-primary/10">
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
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
