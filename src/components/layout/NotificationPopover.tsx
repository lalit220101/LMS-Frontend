import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { notificationsService } from '@/api';
import { useNotificationStore } from '@/store';
import { ROUTES } from '@/routes';
import { cn } from '@/lib/utils';
import {
    getNotificationIcon,
    getNotificationColor,
    getRelativeTime,
    useNotificationNavigation,
} from '@/hooks/useNotifications';
import type { Notification } from '@/types';

interface NotificationPopoverProps {
    children: React.ReactNode;
}

export const NotificationPopover = ({ children }: NotificationPopoverProps) => {
    const [open, setOpen] = useState(false);
    const queryClient = useQueryClient();
    const { unreadCount, setUnreadCount } = useNotificationStore();
    const { handleNotificationClick } = useNotificationNavigation();

    // Fetch recent notifications (limit to 8)
    const { data: notificationsData, isLoading } = useQuery({
        queryKey: ['notifications-recent'],
        queryFn: async () => {
            const response = await notificationsService.getNotifications({
                page: 1,
                pageSize: 8,
            });
            // Update unread count from API response
            if (response.unreadCount !== undefined) {
                setUnreadCount(response.unreadCount);
            }
            return response;
        },
        enabled: open, // Only fetch when popover is open
    });

    const notifications = notificationsData?.notifications || [];

    // Mark as read mutation
    const markAsReadMutation = useMutation({
        mutationFn: (id: string) => notificationsService.markAsRead(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            if (unreadCount > 0) {
                setUnreadCount(unreadCount - 1);
            }
        },
    });

    // Mark all as read mutation
    const markAllAsReadMutation = useMutation({
        mutationFn: () => notificationsService.markAllAsRead(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications-recent'] });
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            setUnreadCount(0);
        },
    });

    const handleNotificationItemClick = (notification: Notification) => {
        // Mark as read if unread
        if (!notification.Read) {
            markAsReadMutation.mutate(notification.Id);
        }
        // Navigate to relevant page
        handleNotificationClick(notification);
        // Close popover
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                {children}
            </PopoverTrigger>
            <PopoverContent className="w-[380px] p-0" align="end" sideOffset={8}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-base">Notifications</h3>
                        {unreadCount > 0 && (
                            <Badge variant="default" className="h-5 px-2">
                                {unreadCount}
                            </Badge>
                        )}
                    </div>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => markAllAsReadMutation.mutate()}
                            disabled={markAllAsReadMutation.isPending}
                        >
                            <CheckCheck className="mr-1 h-3.5 w-3.5" />
                            Mark all read
                        </Button>
                    )}
                </div>

                {/* Notifications List */}
                <ScrollArea className="h-[400px]">
                    {isLoading ? (
                        <div className="p-8 text-center text-sm text-muted-foreground">
                            Loading notifications...
                        </div>
                    ) : notifications.length > 0 ? (
                        <div className="divide-y">
                            <AnimatePresence mode="popLayout">
                                {notifications.map((notification, index) => (
                                    <motion.div
                                        key={notification.Id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ delay: index * 0.03 }}
                                        className={cn(
                                            "p-3 hover:bg-accent/50 cursor-pointer transition-colors",
                                            !notification.Read && "bg-primary/5"
                                        )}
                                        onClick={() => handleNotificationItemClick(notification)}
                                    >
                                        <div className="flex gap-3">
                                            {/* Icon */}
                                            <div
                                                className={cn(
                                                    "p-2 rounded-lg shrink-0 h-fit",
                                                    getNotificationColor(notification.Type)
                                                )}
                                            >
                                                {getNotificationIcon(notification.Type)}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0 space-y-1">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h4
                                                        className={cn(
                                                            "font-medium text-sm line-clamp-1",
                                                            !notification.Read && "text-foreground"
                                                        )}
                                                    >
                                                        {notification.Title}
                                                    </h4>
                                                    {!notification.Read && (
                                                        <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground line-clamp-2">
                                                    {notification.Message}
                                                </p>
                                                <span className="text-xs text-muted-foreground">
                                                    {getRelativeTime(notification.CreatedAt)}
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="p-8 text-center">
                            <Bell className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                            <p className="text-sm font-medium text-muted-foreground">
                                No notifications
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                You're all caught up!
                            </p>
                        </div>
                    )}
                </ScrollArea>

                {/* Footer */}
                {notifications.length > 0 && (
                    <>
                        <Separator />
                        <div className="p-2">
                            <Button
                                variant="ghost"
                                className="w-full justify-between h-9 text-sm"
                                asChild
                            >
                                <Link to={ROUTES.CUSTOMER.NOTIFICATIONS} onClick={() => setOpen(false)}>
                                    View all notifications
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </>
                )}
            </PopoverContent>
        </Popover>
    );
};
