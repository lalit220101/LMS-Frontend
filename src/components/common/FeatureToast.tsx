import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface FeatureToastProps {
    title: string;
    description: string;
    ctaText?: string;
    ctaRoute?: string;
    onCtaClick?: () => void;
}

export const showFeatureToast = ({
    title,
    description,
    ctaText = 'Check it out',
    ctaRoute,
    onCtaClick,
}: FeatureToastProps) => {
    toast.custom(
        (t) => (
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 p-5 shadow-lg w-full max-w-md">
                {/* Decorative glow */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

                <div className="relative">
                    {/* Top section with icon and title */}
                    <div className="flex gap-3 mb-3">


                        {/* Title */}
                        <div className="flex-1">
                            <div className="flex flex-col items-start gap-2 mb-1">
                                <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-xs font-semibold text-blue-200 ring-1 ring-blue-400/20">
                                    New
                                </span>
                                <h3 className="text-sm font-semibold text-white">
                                    {title}
                                </h3>
                            </div>
                            <p className="text-sm leading-relaxed text-slate-300">
                                {description}
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 mt-4">
                        <button
                            onClick={() => {
                                toast.dismiss(t);
                            }}
                            className="text-xs text-slate-400 hover:text-slate-300 px-3 py-1.5 rounded-lg hover:bg-white/5 transition"
                        >
                            Dismiss
                        </button>
                        <button
                            onClick={() => {
                                if (onCtaClick) {
                                    onCtaClick();
                                } else if (ctaRoute) {
                                    window.location.href = ctaRoute;
                                }
                                toast.dismiss(t);
                            }}
                            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-slate-100"
                        >
                            {ctaText}
                        </button>
                    </div>
                </div>
            </div>
        ),
        {
            duration: Infinity, // Stays until dismissed
            position: 'bottom-right',
        }
    );
};

// Hook version for use in components
export const useFeatureToast = () => {
    const navigate = useNavigate();

    const showToast = ({
        title,
        description,
        ctaText = 'Check it out',
        ctaRoute,
        onCtaClick,
    }: FeatureToastProps) => {
        showFeatureToast({
            title,
            description,
            ctaText,
            ctaRoute,
            onCtaClick: onCtaClick || (ctaRoute ? () => navigate(ctaRoute) : undefined),
        });
    };

    return { showToast };
};
