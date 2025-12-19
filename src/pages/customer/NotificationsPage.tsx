import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { Bell, Check, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader, EmptyState } from '@/components/common';
import { notificationsService } from '@/api';
import type { Notification } from '@/types';

const NotificationsPage = () => {
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await notificationsService.getNotifications();
      return response.notifications || [];
    },
  });



  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-20">
      <PageHeader
        title="Notifications"
        description="Stay updated with your latest notifications"
      >
        <Button variant="outline" size="sm">
          <Check className="mr-2 h-4 w-4" />
          Mark all as read
        </Button>
      </PageHeader>

      {notifications && notifications.length > 0 ? (
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {notifications.map((notification: Notification, index: number) => (
            <motion.div
              key={notification.Id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={notification.Read ? 'opacity-60' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-medium">{notification.Title}</p>
                      <p className="text-sm text-muted-foreground">
                        {notification.Message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notification.CreatedAt).toLocaleString()}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <EmptyState
          icon={<Bell className="h-8 w-8" />}
          title="No notifications"
          description="You're all caught up!"
        />
      )}
    </div>
  );
};

export default NotificationsPage;
