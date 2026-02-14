import { useNavigate } from 'react-router-dom';
import {
    Bell, Calendar, CreditCard, GraduationCap, Megaphone,
    Clock, Video, Gift, Sparkles
} from 'lucide-react';
import { ROUTES } from '@/routes';
import type { Notification } from '@/types';

// Normalize notification type to match backend format
const normalizeType = (type: string): string => {
    return type.toUpperCase().replace(/ /g, '_');
};

// Get notification icon based on type
export const getNotificationIcon = (type: string) => {
    const iconClass = "h-5 w-5";
    const normalizedType = normalizeType(type);

    switch (normalizedType) {
        case 'CLASS_REMINDER':
        case 'CLASS_STARTING_SOON':
        case 'CLASS_CANCELLED':
        case 'CLASS_RESCHEDULED':
            return <Calendar className={ iconClass } />;
        case 'TALK_SESSION_ACTIVATED':
            return <Video className={ iconClass } />;
        case 'CASHBACK_RECEIVED':
            return <Gift className={ iconClass } />;
        case 'COURSE_ENROLLED':
        case 'ENROLLMENT_CONFIRMED':
            return <GraduationCap className={ iconClass } />;
        case 'PAYMENT_SUCCESS':
        case 'PAYMENT_FAILED':
            return <CreditCard className={ iconClass } />;
        case 'ASSIGNMENT_DUE':
            return <Clock className={ iconClass } />;
        case 'TEST':
            return <Sparkles className={ iconClass } />;
        case 'ANNOUNCEMENT':
        case 'SYSTEM_MAINTENANCE':
            return <Megaphone className={ iconClass } />;
        default:
            return <Bell className={ iconClass } />;
    }
};

// Get notification color based on type
export const getNotificationColor = (type: string) => {
    const normalizedType = normalizeType(type);

    switch (normalizedType) {
        case 'CLASS_REMINDER':
        case 'CLASS_STARTING_SOON':
            return 'bg-blue-500/10 text-blue-700 dark:text-blue-300';
        case 'TALK_SESSION_ACTIVATED':
            return 'bg-purple-500/10 text-purple-700 dark:text-purple-300';
        case 'CASHBACK_RECEIVED':
            return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
        case 'COURSE_ENROLLED':
        case 'ENROLLMENT_CONFIRMED':
            return 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300';
        case 'CLASS_CANCELLED':
            return 'bg-red-500/10 text-red-700 dark:text-red-300';
        case 'CLASS_RESCHEDULED':
            return 'bg-orange-500/10 text-orange-700 dark:text-orange-300';
        case 'ASSIGNMENT_DUE':
            return 'bg-orange-500/10 text-orange-700 dark:text-orange-300';
        case 'PAYMENT_SUCCESS':
            return 'bg-green-500/10 text-green-700 dark:text-green-300';
        case 'PAYMENT_FAILED':
            return 'bg-red-500/10 text-red-700 dark:text-red-300';
        case 'TEST':
            return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300';
        case 'ANNOUNCEMENT':
            return 'bg-gray-500/10 text-gray-700 dark:text-gray-300';
        default:
            return 'bg-primary/10 text-primary';
    }
};

// Format relative time
export const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

    return date.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
};

// Custom hook for notification navigation logic
export const useNotificationNavigation = () => {
    const navigate = useNavigate();

    const handleNotificationClick = (notification: Notification) => {
        const normalizedType = normalizeType(notification.Type);

        // Navigate based on notification type and data
        if (notification.Data?.classId) {
            navigate(ROUTES.CUSTOMER.CLASS_DETAIL.replace(':classId', notification.Data.classId));
        } else if (normalizedType.includes('PAYMENT') || normalizedType === 'CASHBACK_RECEIVED') {
            navigate(ROUTES.CUSTOMER.WALLET);
        } else if (normalizedType.includes('COURSE') || normalizedType.includes('ENROLLMENT')) {
            navigate(ROUTES.CUSTOMER.DASHBOARD);
        } else if (normalizedType === 'TALK_SESSION_ACTIVATED') {
            navigate(ROUTES.CUSTOMER.CLASSES);
        } else if (normalizedType.includes('ASSIGNMENT')) {
            navigate(ROUTES.CUSTOMER.ASSIGNMENTS);
        }
    };

    return { handleNotificationClick };
};
