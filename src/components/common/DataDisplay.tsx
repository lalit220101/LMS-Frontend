import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';

interface AvatarGroupProps {
  avatars: Array<{
    src?: string;
    alt: string;
  }>;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
};

const overlapMap = {
  sm: '-ml-2',
  md: '-ml-3',
  lg: '-ml-4',
};

export const AvatarGroup = ({
  avatars,
  max = 4,
  size = 'md',
  className,
}: AvatarGroupProps) => {
  const visibleAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <div className={cn('flex items-center', className)}>
      {visibleAvatars.map((avatar, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.05 }}
          className={cn(
            'rounded-full border-2 border-background',
            sizeMap[size],
            index > 0 && overlapMap[size]
          )}
        >
          {avatar.src ? (
            <img
              src={avatar.src}
              alt={avatar.alt}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <div className="h-full w-full rounded-full bg-muted flex items-center justify-center">
              <span className="text-xs font-medium">
                {avatar.alt.charAt(0)}
              </span>
            </div>
          )}
        </motion.div>
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'rounded-full border-2 border-background bg-muted flex items-center justify-center',
            sizeMap[size],
            overlapMap[size]
          )}
        >
          <span className="text-xs font-medium">+{remaining}</span>
        </div>
      )}
    </div>
  );
};

// Progress bar component
interface ProgressBarProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const progressSizeMap = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

export const ProgressBar = ({
  value,
  max = 100,
  size = 'md',
  showLabel = false,
  className,
}: ProgressBarProps) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={cn('w-full', className)}>
      <div className={cn('rounded-full bg-muted overflow-hidden', progressSizeMap[size])}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="h-full bg-emerald-600 rounded-full"
        />
      </div>
      {showLabel && (
        <p className="text-xs text-muted-foreground mt-1">{Math.round(percentage)}%</p>
      )}
    </div>
  );
};

// Rating component
interface RatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  className?: string;
}

const ratingSizeMap = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export const Rating = ({
  value,
  max = 5,
  size = 'md',
  showValue = true,
  className,
}: RatingProps) => {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className={cn(
            ratingSizeMap[size],
            i < Math.floor(value)
              ? 'fill-yellow-400 text-yellow-400'
              : i < value
              ? 'fill-yellow-400/50 text-yellow-400'
              : 'text-muted-foreground'
          )}
        />
      ))}
      {showValue && (
        <span className="text-sm text-muted-foreground ml-1">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
};

// Countdown timer component
interface CountdownProps {
  targetDate: Date | string;
  className?: string;
  onComplete?: () => void;
}

// Countdown timer hook
const useCountdown = (targetDate: Date | string, onComplete?: () => void) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: false });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const target = new Date(targetDate).getTime();
      const now = Date.now();
      const difference = target - now;

      if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
        isComplete: false,
      };
    };

    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);

      if (newTimeLeft.isComplete) {
        clearInterval(timer);
        onComplete?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onComplete]);

  return timeLeft;
};

export const Countdown = ({ targetDate, className, onComplete }: CountdownProps) => {
  const timeLeft = useCountdown(targetDate, onComplete);

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {timeLeft.days > 0 && (
        <div className="text-center">
          <span className="text-2xl font-bold">{timeLeft.days}</span>
          <p className="text-xs text-muted-foreground">Days</p>
        </div>
      )}
      <div className="text-center">
        <span className="text-2xl font-bold">{String(timeLeft.hours).padStart(2, '0')}</span>
        <p className="text-xs text-muted-foreground">Hours</p>
      </div>
      <span className="text-2xl font-bold">:</span>
      <div className="text-center">
        <span className="text-2xl font-bold">{String(timeLeft.minutes).padStart(2, '0')}</span>
        <p className="text-xs text-muted-foreground">Mins</p>
      </div>
      <span className="text-2xl font-bold">:</span>
      <div className="text-center">
        <span className="text-2xl font-bold">{String(timeLeft.seconds).padStart(2, '0')}</span>
        <p className="text-xs text-muted-foreground">Secs</p>
      </div>
    </div>
  );
};
