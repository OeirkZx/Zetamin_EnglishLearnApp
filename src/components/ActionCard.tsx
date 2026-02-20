'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface ActionCardProps {
    icon: string;
    title: string;
    subtitle: string;
    accentColor: 'blue' | 'emerald' | 'amber' | 'red' | 'violet';
    children?: ReactNode;
    locked?: boolean;
    delay?: number;
}

const accentMap = {
    blue: {
        bg: 'bg-accent-blue/10',
        border: 'border-accent-blue/20',
        text: 'text-accent-blue',
        glow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]',
        gradient: 'from-accent-blue/20 to-transparent',
    },
    emerald: {
        bg: 'bg-accent-emerald/10',
        border: 'border-accent-emerald/20',
        text: 'text-accent-emerald',
        glow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]',
        gradient: 'from-accent-emerald/20 to-transparent',
    },
    amber: {
        bg: 'bg-accent-amber/10',
        border: 'border-accent-amber/20',
        text: 'text-accent-amber',
        glow: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]',
        gradient: 'from-accent-amber/20 to-transparent',
    },
    red: {
        bg: 'bg-accent-red/10',
        border: 'border-accent-red/20',
        text: 'text-accent-red',
        glow: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.15)]',
        gradient: 'from-accent-red/20 to-transparent',
    },
    violet: {
        bg: 'bg-accent-violet/10',
        border: 'border-accent-violet/20',
        text: 'text-accent-violet',
        glow: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]',
        gradient: 'from-accent-violet/20 to-transparent',
    },
};

export default function ActionCard({
    icon,
    title,
    subtitle,
    accentColor,
    children,
    locked = false,
    delay = 0,
}: ActionCardProps) {
    const accent = accentMap[accentColor];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay, ease: 'easeOut' }}
            whileHover={locked ? {} : { y: -4, transition: { duration: 0.2 } }}
            className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${locked
                    ? 'border-border-subtle bg-card/50 cursor-not-allowed opacity-60'
                    : `border-border-subtle bg-card ${accent.glow} hover:border-border-glow`
                }`}
        >
            {/* Accent gradient glow at the top */}
            <div
                className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r ${accent.gradient}`}
            />

            <div className="p-6">
                {/* Icon + badge */}
                <div className="flex items-start justify-between mb-4">
                    <div
                        className={`w-12 h-12 rounded-xl ${accent.bg} border ${accent.border} flex items-center justify-center text-xl`}
                    >
                        {locked ? '🔒' : icon}
                    </div>
                    {locked && (
                        <span className="text-xs font-medium text-text-muted bg-white/[0.04] px-2.5 py-1 rounded-full">
                            Locked
                        </span>
                    )}
                </div>

                {/* Content */}
                <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{subtitle}</p>

                {/* Custom children (buttons etc) */}
                {children && <div className="mt-5">{children}</div>}
            </div>
        </motion.div>
    );
}
