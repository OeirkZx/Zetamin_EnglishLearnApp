'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import Toast from '@/components/Toast';
import { getRandomGrammarPrompt } from '@/lib/mock-data';
import { AIFeedback } from '@/types';

const typeColors = {
    grammar: 'text-accent-red bg-accent-red/10 border-accent-red/20',
    vocabulary: 'text-accent-blue bg-accent-blue/10 border-accent-blue/20',
    punctuation: 'text-accent-amber bg-accent-amber/10 border-accent-amber/20',
    style: 'text-accent-violet bg-accent-violet/10 border-accent-violet/20',
};

export default function JournalPage() {
    const [content, setContent] = useState('');
    const [isChecking, setIsChecking] = useState(false);
    const [feedback, setFeedback] = useState<AIFeedback | null>(null);
    const [grammarPrompt, setGrammarPrompt] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; visible: boolean }>({
        message: '',
        type: 'info',
        visible: false,
    });

    useEffect(() => {
        setGrammarPrompt(getRandomGrammarPrompt());
    }, []);

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type, visible: true });
    }, []);

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setContent(e.target.value);
        // Clear error when user starts typing again
        if (error) setError(null);
    };

    const handleCheck = async () => {
        if (!content.trim()) return;

        setIsChecking(true);
        setFeedback(null);
        setError(null);

        try {
            const response = await fetch('/api/ai/grammar-check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: content }),
            });

            const data = await response.json();

            if (!response.ok) {
                // Gracefully handle — set error state instead of throwing
                const errorMessage =
                    response.status === 429
                        ? '⏳ API rate limit exceeded. Please wait a moment and try again.'
                        : response.status === 503
                            ? '🔧 AI service is not configured. Please set GEMINI_API_KEY in .env.local.'
                            : data.error || 'Failed to check grammar. Please try again.';
                setError(errorMessage);
                return;
            }

            setFeedback(data as AIFeedback);
            showToast('AI analysis complete! ✨', 'success');
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Network error. Please check your connection and try again.';
            setError(message);
            console.error('[Journal] Grammar check failed:', err);
        } finally {
            setIsChecking(false);
        }
    };

    return (
        <PageTransition>
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <a
                            href="/"
                            className="text-sm text-text-secondary hover:text-foreground transition-colors"
                        >
                            ← Back
                        </a>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                        Daily Journal <span className="text-accent-emerald">✍️</span>
                    </h1>
                    <p className="text-text-secondary text-sm">
                        Practice your English writing by responding to today&apos;s prompt.
                    </p>
                </motion.div>

                {/* Grammar Prompt */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass rounded-xl p-5 mb-6"
                >
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20 flex items-center justify-center shrink-0 text-lg">
                            💡
                        </div>
                        <div>
                            <p className="text-xs font-medium text-accent-emerald mb-1 uppercase tracking-wider">
                                Today&apos;s Prompt
                            </p>
                            <p className="text-sm text-foreground leading-relaxed">{grammarPrompt}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Error Message */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.98 }}
                            transition={{ duration: 0.3 }}
                            className="mb-6 rounded-xl p-5 border border-accent-red/20"
                            style={{ background: 'rgba(239, 68, 68, 0.06)', backdropFilter: 'blur(12px)' }}
                        >
                            <div className="flex items-start gap-3">
                                <span className="text-xl shrink-0">⚠️</span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-accent-red mb-1">Something went wrong</p>
                                    <p className="text-xs text-text-secondary leading-relaxed">{error}</p>
                                </div>
                                <button
                                    onClick={() => setError(null)}
                                    className="text-text-muted hover:text-foreground transition-colors text-xs shrink-0 mt-0.5"
                                >
                                    ✕
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Text Area */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-6"
                >
                    <div className="glass-strong rounded-2xl p-1">
                        <textarea
                            value={content}
                            onChange={handleContentChange}
                            placeholder="Start writing your thoughts in English..."
                            className="w-full h-48 sm:h-56 bg-transparent rounded-xl p-5 text-foreground text-sm leading-relaxed placeholder:text-text-muted resize-none focus:ring-0 focus:outline-none"
                        />
                    </div>
                    <div className="flex items-center justify-between mt-3 px-1">
                        <span className="text-xs text-text-muted">
                            {content.length} characters •{' '}
                            {content.trim() ? content.trim().split(/\s+/).length : 0} words
                        </span>
                        <span className="text-xs text-text-muted">
                            Aim for 50+ words
                        </span>
                    </div>
                </motion.div>

                {/* Check Button */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mb-8"
                >
                    <motion.button
                        whileHover={content.trim() ? { scale: 1.01 } : {}}
                        whileTap={content.trim() ? { scale: 0.99 } : {}}
                        onClick={handleCheck}
                        disabled={!content.trim() || isChecking}
                        className={`w-full py-4 rounded-xl font-semibold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 ${content.trim()
                            ? 'bg-accent-emerald text-white glow-emerald hover:bg-accent-emerald/90'
                            : 'bg-white/[0.04] text-text-muted border border-border-subtle cursor-not-allowed'
                            }`}
                    >
                        {isChecking ? (
                            <>
                                <motion.span
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    className="inline-block"
                                >
                                    ⚙️
                                </motion.span>
                                Analyzing with AI...
                            </>
                        ) : (
                            <>Check with AI ✨</>
                        )}
                    </motion.button>
                </motion.div>

                {/* AI Feedback Section */}
                <AnimatePresence>
                    {feedback && (
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            transition={{ duration: 0.5 }}
                            className="space-y-5"
                        >
                            {/* Score */}
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className="glass rounded-2xl p-6 text-center"
                            >
                                <div className="relative inline-flex items-center justify-center mb-3">
                                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                                        <path
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke="rgba(255,255,255,0.06)"
                                            strokeWidth="2.5"
                                        />
                                        <motion.path
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke={feedback.overallScore >= 80 ? '#10b981' : feedback.overallScore >= 60 ? '#f59e0b' : '#ef4444'}
                                            strokeWidth="2.5"
                                            strokeDasharray={`${feedback.overallScore}, 100`}
                                            initial={{ strokeDasharray: '0, 100' }}
                                            animate={{ strokeDasharray: `${feedback.overallScore}, 100` }}
                                            transition={{ duration: 1, delay: 0.3 }}
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span className="absolute text-xl font-bold text-foreground">
                                        {feedback.overallScore}
                                    </span>
                                </div>
                                <p className="text-sm font-medium text-foreground">Overall Score</p>
                                <p className="text-xs text-text-muted mt-1">
                                    {feedback.overallScore >= 80
                                        ? 'Excellent work!'
                                        : feedback.overallScore >= 60
                                            ? 'Good progress, keep it up!'
                                            : 'Keep practicing, you\'re improving!'}
                                </p>
                            </motion.div>

                            {/* Encouragement */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="glass rounded-xl p-5"
                            >
                                <div className="flex items-start gap-3">
                                    <span className="text-xl">💬</span>
                                    <div>
                                        <p className="text-xs font-medium text-accent-emerald mb-1 uppercase tracking-wider">
                                            AI Feedback
                                        </p>
                                        <p className="text-sm text-text-secondary leading-relaxed">
                                            {feedback.encouragement}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Corrections */}
                            {feedback.corrections.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                    className="space-y-3"
                                >
                                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                        <span>📝</span> Corrections
                                    </h3>
                                    {feedback.corrections.map((correction, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.5 + i * 0.1 }}
                                            className="glass rounded-xl p-5"
                                        >
                                            <span
                                                className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full border mb-3 ${typeColors[correction.type]
                                                    }`}
                                            >
                                                {correction.type}
                                            </span>
                                            <div className="space-y-2 mb-3">
                                                <p className="text-xs text-text-muted">
                                                    <span className="text-accent-red line-through">{correction.original}</span>
                                                </p>
                                                <p className="text-xs">
                                                    <span className="text-accent-emerald">{correction.corrected}</span>
                                                </p>
                                            </div>
                                            <p className="text-xs text-text-secondary leading-relaxed">
                                                {correction.explanation}
                                            </p>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}

                            {/* Suggestions */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6 }}
                                className="glass rounded-xl p-5"
                            >
                                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
                                    <span>💡</span> Tips for Improvement
                                </h3>
                                <ul className="space-y-2">
                                    {feedback.suggestions.map((suggestion, i) => (
                                        <li key={i} className="flex items-start gap-2 text-xs text-text-secondary leading-relaxed">
                                            <span className="text-accent-blue mt-0.5">•</span>
                                            {suggestion}
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.visible}
                onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
            />
        </PageTransition>
    );
}
