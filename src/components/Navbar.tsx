'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { mockUser } from '@/lib/mock-data';

const navLinks = [
    { href: '/', label: 'Dashboard', icon: '🏠' },
    { href: '/flashcard', label: 'Flashcards', icon: '🃏' },
    { href: '/journal', label: 'Journal', icon: '✍️' },
];

export default function Navbar() {
    const pathname = usePathname();

    return (
        <motion.nav
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="fixed top-0 left-0 right-0 z-50 glass-strong"
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-violet flex items-center justify-center text-white font-bold text-sm">
                            Z
                        </div>
                        <span className="text-lg font-semibold tracking-tight text-foreground group-hover:text-accent-blue transition-colors duration-300">
                            Zetamin
                        </span>
                    </Link>

                    {/* Nav Links */}
                    <div className="flex items-center gap-1">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link key={link.href} href={link.href}>
                                    <motion.div
                                        className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 ${isActive
                                                ? 'text-foreground'
                                                : 'text-text-secondary hover:text-foreground'
                                            }`}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="nav-active"
                                                className="absolute inset-0 rounded-xl bg-white/[0.06]"
                                                transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                                            />
                                        )}
                                        <span className="relative z-10 flex items-center gap-1.5">
                                            <span className="text-base">{link.icon}</span>
                                            <span className="hidden sm:inline">{link.label}</span>
                                        </span>
                                    </motion.div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* User Stats */}
                    <div className="flex items-center gap-3">
                        <motion.div
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-violet/10 border border-accent-violet/20"
                            whileHover={{ scale: 1.05 }}
                        >
                            <span className="text-xs">⭐</span>
                            <span className="text-xs font-semibold text-accent-violet">
                                Lv. {mockUser.level}
                            </span>
                        </motion.div>
                        <motion.div
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-amber/10 border border-accent-amber/20"
                            whileHover={{ scale: 1.05 }}
                        >
                            <span className="text-xs">💰</span>
                            <span className="text-xs font-semibold text-accent-amber">
                                {mockUser.totalPoints.toLocaleString()}
                            </span>
                        </motion.div>
                    </div>
                </div>
            </div>
        </motion.nav>
    );
}
