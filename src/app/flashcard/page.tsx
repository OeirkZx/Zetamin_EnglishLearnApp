'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import Toast from '@/components/Toast';
import { fetchDueVocabularies, updateVocabularyAfterReview, updateUserStats } from '@/lib/firebase';
import { getDueVocabularies as getMockVocabularies } from '@/lib/mock-data';
import { Vocabulary, ReviewResult } from '@/types';

function speakWord(word: string) {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.65;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
    }
}

const USER_ID = 'ranu-123';

export default function FlashcardPage() {
    const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [results, setResults] = useState<ReviewResult[]>([]);
    const [isCompleted, setIsCompleted] = useState(false);
    const [direction, setDirection] = useState(1);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; visible: boolean }>({
        message: '',
        type: 'info',
        visible: false,
    });

    const currentCard = vocabularies[currentIndex];
    const progress = currentIndex + 1;
    const total = vocabularies.length;

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type, visible: true });
    }, []);

    // Fetch due vocabularies from Firebase on mount
    useEffect(() => {
        async function loadVocabularies() {
            try {
                const firebaseVocabs = await fetchDueVocabularies(USER_ID);
                if (firebaseVocabs.length > 0) {
                    setVocabularies(firebaseVocabs);
                } else {
                    // Fall back to mock data if Firebase is empty/unconfigured
                    setVocabularies(getMockVocabularies());
                }
            } catch (err) {
                console.warn('[Flashcard] Firebase fetch failed, using mock data:', err);
                setVocabularies(getMockVocabularies());
            } finally {
                setIsLoading(false);
            }
        }
        loadVocabularies();
    }, []);

    const handleFlip = useCallback(() => {
        if (!isSaving) setIsFlipped((prev) => !prev);
    }, [isSaving]);

    const handleRate = useCallback(
        async (rating: 'forget' | 'hard' | 'easy') => {
            if (isSaving || !currentCard) return;

            const result: ReviewResult = {
                vocabularyId: currentCard.id,
                rating,
                timeSpent: 0,
            };
            const newResults = [...results, result];
            setResults(newResults);

            // Persist to Firebase (non-blocking)
            setIsSaving(true);
            try {
                await updateVocabularyAfterReview(
                    USER_ID,
                    currentCard.id,
                    currentCard.srsLevel,
                    rating
                );
            } catch (error) {
                console.warn('[Flashcard] Firebase save failed, continuing locally:', error);
            }
            setIsSaving(false);

            if (currentIndex < vocabularies.length - 1) {
                setDirection(1);
                setIsFlipped(false);
                setTimeout(() => {
                    setCurrentIndex((prev) => prev + 1);
                }, 200);
            } else {
                // Session complete — award points
                const pointsEarned =
                    newResults.filter((r) => r.rating === 'easy').length * 5 +
                    newResults.filter((r) => r.rating === 'hard').length * 3 +
                    newResults.filter((r) => r.rating === 'forget').length * 1;
                try {
                    await updateUserStats(USER_ID, pointsEarned, true);
                    showToast(`Session saved! +${pointsEarned} points 🎉`, 'success');
                } catch {
                    showToast('Session complete! (Could not save to cloud)', 'info');
                }
                setIsCompleted(true);
            }
        },
        [currentCard, currentIndex, results, vocabularies.length, isSaving, showToast]
    );

    // Loading State
    if (isLoading) {
        return (
            <PageTransition>
                <div className="max-w-lg mx-auto flex flex-col items-center justify-center min-h-[60vh]">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                        className="text-4xl mb-6"
                    >
                        🃏
                    </motion.div>
                    <p className="text-text-secondary text-sm">Loading your flashcards...</p>
                    <div className="mt-6 w-full max-w-xs space-y-3">
                        <div className="animate-pulse h-64 rounded-2xl bg-white/[0.04] border border-border-subtle" />
                        <div className="grid grid-cols-3 gap-3">
                            <div className="animate-pulse h-12 rounded-xl bg-white/[0.04]" />
                            <div className="animate-pulse h-12 rounded-xl bg-white/[0.04]" />
                            <div className="animate-pulse h-12 rounded-xl bg-white/[0.04]" />
                        </div>
                    </div>
                </div>
            </PageTransition>
        );
    }

    if (vocabularies.length === 0) {
        return (
            <PageTransition>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                        className="text-6xl mb-6"
                    >
                        🎉
                    </motion.div>
                    <h1 className="text-2xl font-bold mb-2">All Caught Up!</h1>
                    <p className="text-text-secondary">No vocabularies due for review. Come back later!</p>
                </div>
            </PageTransition>
        );
    }

    if (isCompleted) {
        const forgetCount = results.filter((r) => r.rating === 'forget').length;
        const hardCount = results.filter((r) => r.rating === 'hard').length;
        const easyCount = results.filter((r) => r.rating === 'easy').length;
        const pointsEarned = easyCount * 5 + hardCount * 3 + forgetCount * 1;

        return (
            <PageTransition>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                        className="text-7xl mb-6"
                    >
                        🏆
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-3xl font-bold mb-2 gradient-text"
                    >
                        Session Complete!
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-text-secondary mb-8"
                    >
                        You reviewed {total} words and earned +{pointsEarned} points!
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="grid grid-cols-3 gap-4 mb-8 w-full max-w-sm"
                    >
                        <div className="glass rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-accent-red">{forgetCount}</p>
                            <p className="text-xs text-text-muted mt-1">Forgot</p>
                        </div>
                        <div className="glass rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-accent-amber">{hardCount}</p>
                            <p className="text-xs text-text-muted mt-1">Hard</p>
                        </div>
                        <div className="glass rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-accent-emerald">{easyCount}</p>
                            <p className="text-xs text-text-muted mt-1">Easy</p>
                        </div>
                    </motion.div>

                    <motion.a
                        href="/"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="px-8 py-3 rounded-xl bg-accent-blue text-white font-semibold text-sm tracking-wide glow-blue"
                    >
                        Back to Dashboard
                    </motion.a>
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

    return (
        <PageTransition>
            <div className="max-w-lg mx-auto">
                {/* Progress Header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center justify-between mb-3">
                        <a
                            href="/"
                            className="text-sm text-text-secondary hover:text-foreground transition-colors flex items-center gap-1"
                        >
                            ← Back
                        </a>
                        <span className="text-sm font-medium text-text-secondary">
                            <span className="text-foreground font-bold">{progress}</span> / {total} words
                        </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-violet"
                            initial={{ width: 0 }}
                            animate={{ width: `${(progress / total) * 100}%` }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                        />
                    </div>
                </motion.div>

                {/* Flashcard */}
                <div className="flex justify-center mb-8" style={{ perspective: '1200px' }}>
                    <AnimatePresence mode="wait" custom={direction}>
                        <motion.div
                            key={currentIndex}
                            custom={direction}
                            initial={{ opacity: 0, x: direction * 100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -direction * 100 }}
                            transition={{ duration: 0.3 }}
                            className="w-full"
                        >
                            <motion.div
                                className="relative w-full cursor-pointer"
                                style={{ transformStyle: 'preserve-3d' }}
                                animate={{ rotateY: isFlipped ? 180 : 0 }}
                                transition={{ duration: 0.7, type: 'spring', stiffness: 180, damping: 14, mass: 0.8 }}
                                onClick={handleFlip}
                            >
                                {/* Front */}
                                <div
                                    className="w-full min-h-[320px] rounded-2xl p-8 flex flex-col items-center justify-center text-center border border-border-glow"
                                    style={{ backfaceVisibility: 'hidden', background: '#16161e' }}
                                >
                                    <motion.button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            speakWord(currentCard.word);
                                        }}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/[0.06] hover:bg-accent-blue/20 flex items-center justify-center transition-colors duration-200"
                                        aria-label="Listen to pronunciation"
                                    >
                                        <span className="text-lg">🔊</span>
                                    </motion.button>

                                    <p className="text-xs font-medium text-text-muted mb-4 uppercase tracking-widest">
                                        Tap to flip
                                    </p>
                                    <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-3">
                                        {currentCard.word}
                                    </h2>
                                    <span className="text-sm text-text-muted italic">
                                        {currentCard.partOfSpeech}
                                    </span>
                                </div>

                                {/* Back */}
                                <div
                                    className="absolute inset-0 w-full min-h-[320px] rounded-2xl p-8 flex flex-col items-center justify-center text-center border border-border-glow"
                                    style={{
                                        backfaceVisibility: 'hidden',
                                        transform: 'rotateY(180deg)',
                                        background: '#16161e',
                                    }}
                                >
                                    <p className="text-xs font-medium text-text-muted mb-3 uppercase tracking-widest">
                                        Translation
                                    </p>
                                    <h2 className="text-3xl font-bold text-accent-blue mb-2">
                                        {currentCard.translation}
                                    </h2>
                                    <span className="inline-block px-3 py-1 rounded-full bg-accent-violet/10 border border-accent-violet/20 text-xs font-medium text-accent-violet mb-5">
                                        {currentCard.partOfSpeech}
                                    </span>
                                    <div className="mt-2 p-4 rounded-xl bg-white/[0.03] border border-border-subtle w-full">
                                        <p className="text-xs text-text-muted mb-1.5 uppercase tracking-wider">
                                            Example
                                        </p>
                                        <p className="text-sm text-text-secondary leading-relaxed italic">
                                            &ldquo;{currentCard.example}&rdquo;
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* SRS Action Buttons */}
                <AnimatePresence>
                    {isFlipped && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.3 }}
                            className="grid grid-cols-3 gap-3"
                        >
                            <motion.button
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleRate('forget')}
                                disabled={isSaving}
                                className="py-4 rounded-xl bg-accent-red/10 border border-accent-red/20 text-accent-red font-semibold text-sm hover:bg-accent-red/20 transition-colors duration-200 disabled:opacity-50"
                            >
                                <span className="block text-lg mb-0.5">✕</span>
                                Forget
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleRate('hard')}
                                disabled={isSaving}
                                className="py-4 rounded-xl bg-accent-amber/10 border border-accent-amber/20 text-accent-amber font-semibold text-sm hover:bg-accent-amber/20 transition-colors duration-200 disabled:opacity-50"
                            >
                                <span className="block text-lg mb-0.5">⚡</span>
                                Hard
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.03, y: -2 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleRate('easy')}
                                disabled={isSaving}
                                className="py-4 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20 text-accent-emerald font-semibold text-sm hover:bg-accent-emerald/20 transition-colors duration-200 disabled:opacity-50"
                            >
                                <span className="block text-lg mb-0.5">✓</span>
                                Easy
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Keyboard hint */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="text-center text-xs text-text-muted mt-6"
                >
                    Click the card to flip • Use the speaker icon to hear pronunciation
                </motion.p>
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
