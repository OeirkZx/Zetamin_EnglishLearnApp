'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
    message: string;
    type: ToastType;
    isVisible: boolean;
    onClose: () => void;
    duration?: number;
}

const toastStyles: Record<ToastType, { bg: string; icon: string; border: string }> = {
    success: {
        bg: 'bg-accent-emerald/10',
        icon: '✅',
        border: 'border-accent-emerald/30',
    },
    error: {
        bg: 'bg-accent-red/10',
        icon: '❌',
        border: 'border-accent-red/30',
    },
    info: {
        bg: 'bg-accent-blue/10',
        icon: 'ℹ️',
        border: 'border-accent-blue/30',
    },
};

export default function Toast({
    message,
    type,
    isVisible,
    onClose,
    duration = 4000,
}: ToastProps) {
    useEffect(() => {
        if (isVisible && duration > 0) {
            const timer = setTimeout(onClose, duration);
            return () => clearTimeout(timer);
        }
    }, [isVisible, duration, onClose]);

    const style = toastStyles[type];

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    className={`fixed bottom-6 right-6 z-[100] max-w-sm px-5 py-4 rounded-xl border ${style.bg} ${style.border} shadow-2xl`}
                    style={{ background: 'rgba(22, 22, 30, 0.95)', backdropFilter: 'blur(12px)' }}
                >
                    <div className="flex items-start gap-3">
                        <span className="text-lg shrink-0">{style.icon}</span>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground leading-relaxed">{message}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-text-muted hover:text-foreground transition-colors text-xs ml-2 shrink-0"
                        >
                            ✕
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
