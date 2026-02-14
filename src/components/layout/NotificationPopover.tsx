import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Bell,
    CheckCheck,
    ExternalLink,
    Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

type FilterType = 'all' | 'unread' | 'CLASS_REMINDER' | 'TALK_SESSION_ACTIVATED' | 'CASHBACK_RECEIVED' | 'COURSE_ENROLLED' | 'PAYMENT_SUCCESS';

export const NotificationPopover = ({ children }: NotificationPopoverProps) => {
    const [open, setOpen] = useState(false);
    const [filter, setFilter] = useState<FilterType>('unread'); // Default to Inbox/Unread
    const queryClient = useQueryClient();
    const { unreadCount, setUnreadCount } = useNotificationStore();
    const { handleNotificationClick } = useNotificationNavigation();

    // Reset filter when closed? No, usually persistent or reset to default. 
    // Let's reset to unread when opened for fresh view
    useEffect(() => {
        if (open) {
            setFilter('unread');
        }
    }, [open]);

    // Fetch recent notifications with filter
    const { data: notificationsData, isLoading } = useQuery({
        queryKey: ['notifications-recent', filter],
        queryFn: async () => {
            const params: {
                page: number;
                pageSize: number;
                type?: string;
                read?: boolean;
            } = {
                page: 1,
                pageSize: 10,
            };

            // Add filters
            if (filter !== 'all' && filter !== 'unread') {
                params.type = filter;
            }
            if (filter === 'unread') {
                params.read = false;
            }

            const response = await notificationsService.getNotifications(params);

            // Update unread count from API response if available
            if (response.unreadCount !== undefined) {
                setUnreadCount(response.unreadCount);
            }
            return response;
        },
        enabled: open,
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
            <PopoverContent className="w-[380px] p-0 overflow-hidden" align="end" sideOffset={8}>
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b bg-background/95 backdrop-blur-xs sticky top-0 z-10">
                    <h3 className="font-semibold text-sm">Notifications</h3>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() => markAllAsReadMutation.mutate()}
                            disabled={markAllAsReadMutation.isPending || unreadCount === 0}
                            title="Mark all as read"
                        >
                            <CheckCheck className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            asChild
                        >
                            <Link to={ROUTES.CUSTOMER.NOTIFICATIONS} onClick={() => setOpen(false)}>
                                <ExternalLink className="h-4 w-4" />
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        >
                            <Settings className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Tabs */}
                <div className="px-4 pt-2 border-b bg-muted/30">
                    <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterType)} className="w-full">
                        <TabsList className="h-8 bg-transparent p-0 gap-4 justify-start w-full">
                            <TabsTrigger
                                value="unread"
                                className="h-8 px-0 pb-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none text-xs font-medium text-muted-foreground data-[state=active]:text-foreground"
                            >
                                Unread
                                {unreadCount > 0 && (
                                    <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[9px] min-w-5 bg-primary/10 text-primary hover:bg-primary/20">
                                        {unreadCount}
                                    </Badge>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="all"
                                className="h-8 px-0 pb-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none text-xs font-medium text-muted-foreground data-[state=active]:text-foreground"
                            >
                                All
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                {/* Notifications List */}
                <ScrollArea className="h-[400px]">
                    {isLoading ? (
                        <div className="p-8 text-center text-sm text-muted-foreground">
                            Loading notifications...
                        </div>
                    ) : notifications.length > 0 ? (
                        <div className="divide-y relative">
                            <AnimatePresence mode="popLayout">
                                {notifications.map((notification) => (
                                    <motion.div
                                        key={notification.Id}
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className={cn(
                                            "p-4 hover:bg-muted/50 cursor-pointer transition-colors relative group",
                                            !notification.Read && "bg-primary/5 hover:bg-primary/10"
                                        )}
                                        onClick={() => handleNotificationItemClick(notification)}
                                    >
                                        <div className="flex gap-3">
                                            {/* Icon */}
                                            <div
                                                className={cn(
                                                    "p-2 rounded-full shrink-0 h-fit mt-0.5",
                                                    getNotificationColor(notification.Type)
                                                )}
                                            >
                                                {getNotificationIcon(notification.Type)}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0 space-y-1">
                                                <div className="flex items-start justify-between gap-2">
                                                    <p
                                                        className={cn(
                                                            "text-sm font-medium leading-none",
                                                            !notification.Read ? "text-foreground" : "text-muted-foreground"
                                                        )}
                                                    >
                                                        {notification.Title}
                                                    </p>
                                                    <span className="text-[10px] text-muted-foreground shrink-0 tabular-nums">
                                                        {getRelativeTime(notification.CreatedAt)}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                                                    {notification.Message}
                                                </p>
                                            </div>

                                            {/* Unread Indicator / Mark Read Action */}
                                            <div className="shrink-0 flex flex-col items-end justify-between">
                                                {!notification.Read ? (
                                                    <div className="h-2 w-2 rounded-full bg-primary mb-2 mt-1.5" />
                                                ) : null}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3">
                                <Bell className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <p className="text-sm font-medium text-foreground">
                                {filter === 'unread' ? "All caught up!" : "No notifications"}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
                                {filter === 'unread'
                                    ? "Check the 'All' tab to view earlier notifications."
                                    : "You haven't received any notifications yet."}
                            </p>
                        </div>
                    )}
                </ScrollArea>

                {/* Footer */}
            </PopoverContent>
        </Popover>
    );
};
