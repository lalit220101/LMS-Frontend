import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell, Check, CheckCheck, Filter, Calendar, CreditCard,
  GraduationCap, ChevronRight, ChevronLeft, Gift
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader, EmptyState } from '@/components/common';
import { notificationsService } from '@/api';
import { useNotificationStore } from '@/store';
import type { Notification } from '@/types';
import { cn } from '@/lib/utils';
import {
  getNotificationIcon,
  getNotificationColor,
  getRelativeTime,
  useNotificationNavigation,
} from '@/hooks/useNotifications';

type FilterType = 'all' | 'unread' | 'CLASS_REMINDER' | 'TALK_SESSION_ACTIVATED' | 'CASHBACK_RECEIVED' | 'COURSE_ENROLLED' | 'PAYMENT_SUCCESS';

const NotificationsPage = () => {
  const queryClient = useQueryClient();
  const { handleNotificationClick } = useNotificationNavigation();
  const { unreadCount, setUnreadCount } = useNotificationStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Fetch notifications with server-side filtering
  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications', page, filter],
    queryFn: async () => {
      const params: {
        page: number;
        pageSize: number;
        type?: string;
        read?: boolean;
      } = {
        page,
        pageSize,
      };

      // Add server-side filters
      if (filter !== 'all' && filter !== 'unread') {
        params.type = filter;
      }
      if (filter === 'unread') {
        params.read = false;
      }

      const response = await notificationsService.getNotifications(params);
      // Update unread count from API response
      if (response.unreadCount !== undefined) {
        setUnreadCount(response.unreadCount);
      }
      return response;
    },
  });

  const notifications = notificationsData?.notifications || [];
  const pagination = notificationsData?.pagination;
  const totalPages = pagination ? Math.ceil(pagination.total / pageSize) : 1;

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => notificationsService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      // Update unread count
      if (unreadCount > 0) {
        setUnreadCount(unreadCount - 1);
      }
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      setUnreadCount(0);
    },
  });

  // Reset page to 1 when filter changes
  useEffect(() => {
    setPage(1);
  }, [filter]);

  // Handle notification click with mark as read
  const handleNotificationItemClick = (notification: Notification) => {
    // Mark as read if unread
    if (!notification.Read) {
      markAsReadMutation.mutate(notification.Id);
    }
    // Navigate to relevant page
    handleNotificationClick(notification);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 mt-20 max-w-4xl mx-auto">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-10 w-full" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-20 max-w-4xl mx-auto">
      <PageHeader
        title="Notifications"
        description={`You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
      >
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
            >
              <CheckCheck className="mr-2 h-4 w-4" />
              Mark all as read
            </Button>
          )}
        </div>
      </PageHeader>

      {/* Filters */}
      <Card className='p-0 border-none shadow-none'>
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-2 overflow-x-auto">
            <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
              <TabsList className="h-9">
                <TabsTrigger value="all" className="text-xs">
                  All
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                    {pagination?.total || 0}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="unread" className="text-xs">
                  Unread
                  {unreadCount > 0 && (
                    <Badge variant="default" className="ml-2 h-5 px-1.5">
                      {unreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="CLASS_REMINDER" className="text-xs">
                  <Calendar className="mr-1.5 h-3.5 w-3.5" />
                  Classes
                </TabsTrigger>
                <TabsTrigger value="PAYMENT_SUCCESS" className="text-xs">
                  <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                  Payments
                </TabsTrigger>
                <TabsTrigger value="COURSE_ENROLLED" className="text-xs">
                  <GraduationCap className="mr-1.5 h-3.5 w-3.5" />
                  Courses
                </TabsTrigger>
                <TabsTrigger value="CASHBACK_RECEIVED" className="text-xs">
                  <Gift className="mr-1.5 h-3.5 w-3.5" />
                  Rewards
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />

          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <>
          <motion.div
            className="space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <AnimatePresence mode="popLayout">
              {notifications.map((notification, index) => (
                <motion.div
                  key={notification.Id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.03 }}
                  layout
                >
                  <Card
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md p-0",
                      !notification.Read && "border-l-4 border-l-primary"
                    )}
                    onClick={() => handleNotificationItemClick(notification)}
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-col  items-start gap-4">
                        {/* Icon */}
                        <div className='flex gap-4 items-center'>


                          <div className={cn(
                            "p-2.5 rounded-lg shrink-0",
                            getNotificationColor(notification.Type)
                          )}>
                            {getNotificationIcon(notification.Type)}
                          </div>
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h4 className={cn(
                              "font-semibold text-sm",
                              !notification.Read && "text-foreground"
                            )}>
                              {notification.Title}
                            </h4>
                            {!notification.Read && (
                              <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 w-full">


                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {notification.Message}
                          </p>

                          <div className="flex items-center justify-between gap-4">
                            <span className="text-xs text-muted-foreground">
                              {getRelativeTime(notification.CreatedAt)}
                            </span>

                            {!notification.Read && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markAsReadMutation.mutate(notification.Id);
                                }}
                              >
                                <Check className="mr-1 h-3 w-3" />
                                Mark as read
                              </Button>
                            )}
                          </div>
                        </div>

                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Pagination */}
          {pagination && pagination.hasMore && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </Button>
              <span className="text-sm text-muted-foreground px-4">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={<Bell className="h-12 w-12" />}
          title={filter === 'unread' ? "No unread notifications" : "No notifications"}
          description={
            filter === 'unread'
              ? "You're all caught up! Check back later for new updates."
              : filter === 'all'
                ? "You haven't received any notifications yet."
                : `No ${filter.replace('_', ' ').toLowerCase()} notifications found.`
          }
          action={
            filter !== 'all'
              ? { label: 'View all notifications', onClick: () => setFilter('all') }
              : undefined
          }
        />
      )}
    </div>
  );
};

export default NotificationsPage;
