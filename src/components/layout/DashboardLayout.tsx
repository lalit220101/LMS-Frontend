import { useSyncExternalStore } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  SidebarProvider,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

// Hook to check if component is mounted (SSR-safe)
const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

const useIsMounted = () => {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
};

const DashboardLayout = () => {
  const isMounted = useIsMounted();

  if (!isMounted) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-background flex w-full">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content */}
        <SidebarInset className="flex-1">
          {/* Top Navbar */}
          <TopNavbar />

          {/* Page Content */}
          <main className="p-4 lg:p-6 pt-20 w-full">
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
