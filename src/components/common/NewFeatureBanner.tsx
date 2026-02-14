import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ROUTES } from '@/routes';

export const NewFeatureBanner = () => {
    const navigate = useNavigate();
    const [isVisible, setIsVisible] = useState(true);

    const handleCheckItOut = () => {
        navigate(ROUTES.CUSTOMER.CLASSES);
    };

    const handleDismiss = () => {
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="mb-6"
            >
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 p-5 shadow-lg">
                    {/* Decorative glow */}
                    <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
                    <div className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

                    <div className="relative flex items-start justify-between gap-4">
                        {/* Left content */}
                        <div className="flex gap-4">
                            {/* Icon */}
                            <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 ring-1 ring-blue-400/20">
                                <svg
                                    className="h-6 w-6 text-blue-300"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                >
                                    <path
                                        d="M12 2l1.2 4.2L17.4 7.4 13.2 8.6 12 13l-1.2-4.4L6.6 7.4l4.2-1.2L12 2z"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinejoin="round"
                                    />
                                    <path
                                        d="M18 12l.8 2.8 2.8.8-2.8.8L18 19l-.8-2.6-2.8-.8 2.8-.8L18 12z"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>

                            {/* Text */}
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-200 ring-1 ring-blue-400/20">
                                        New
                                    </span>
                                    <h3 className="text-sm font-semibold text-white">
                                        Access Resources from Classes
                                    </h3>
                                </div>

                                <p className="mt-1 max-w-[520px] text-sm leading-relaxed text-slate-300">
                                    You can now open class recordings, notes, and files directly from
                                    the Classes page.
                                </p>
                            </div>
                        </div>

                        {/* CTA */}
                        <div className="flex shrink-0 flex-col items-end gap-2">
                            <button
                                onClick={handleCheckItOut}
                                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-slate-100"
                            >
                                Check it out
                            </button>

                            <button
                                onClick={handleDismiss}
                                className="text-xs text-slate-400 underline-offset-4 hover:text-slate-300 hover:underline"
                            >
                                Dismiss
                            </button>
                        </div>

                        {/* Close button for mobile */}
                        <button
                            onClick={handleDismiss}
                            className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-white/5 hover:text-slate-300 sm:hidden"
                            aria-label="Close banner"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};
