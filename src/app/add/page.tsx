'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import Toast from '@/components/Toast';
import { addVocabulary } from '@/lib/firebase';

const PARTS_OF_SPEECH = [
    { value: 'noun', label: 'Noun' },
    { value: 'verb', label: 'Verb' },
    { value: 'adjective', label: 'Adjective' },
    { value: 'adverb', label: 'Adverb' },
    { value: 'phrase', label: 'Phrase' },
] as const;

const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
};

export default function AddVocabularyPage() {
    const [word, setWord] = useState('');
    const [translation, setTranslation] = useState('');
    const [partOfSpeech, setPartOfSpeech] = useState('noun');
    const [example, setExample] = useState('');

    const [isGenerating, setIsGenerating] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; visible: boolean }>({
        message: '',
        type: 'info',
        visible: false,
    });

    const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type, visible: true });
    }, []);

    // ── AI Auto-Fill ────────────────────────────────────────────────
    const handleAutoFill = async () => {
        if (!word.trim()) {
            showToast('Please type a word first.', 'error');
            return;
        }

        setIsGenerating(true);

        try {
            const response = await fetch('/api/ai/generate-vocab', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ word: word.trim() }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage =
                    response.status === 429
                        ? '⏳ Rate limit exceeded. Wait a moment and try again.'
                        : response.status === 503
                            ? '🔧 AI service not configured. Set GEMINI_API_KEY.'
                            : data.error || 'Failed to generate vocabulary.';
                showToast(errorMessage, 'error');
                return;
            }

            setTranslation(data.translation);
            setPartOfSpeech(data.partOfSpeech);
            setExample(data.example);
            showToast('Fields auto-filled by AI! ✨', 'success');
        } catch (err) {
            console.error('[Add Vocab] Auto-fill failed:', err);
            showToast('Network error. Check your connection.', 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    // ── Submit ───────────────────────────────────────────────────────
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!word.trim() || !translation.trim() || !example.trim()) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        setIsSubmitting(true);

        try {
            await addVocabulary('ranu-123', {
                word: word.trim(),
                translation: translation.trim(),
                partOfSpeech: partOfSpeech as 'noun' | 'verb' | 'adjective' | 'adverb' | 'phrase',
                example: example.trim(),
            });

            showToast('Vocabulary saved successfully! 🎉', 'success');

            // Clear form
            setWord('');
            setTranslation('');
            setPartOfSpeech('noun');
            setExample('');
        } catch (err) {
            console.error('[Add Vocab] Submit failed:', err);
            showToast('Failed to save vocabulary. Try again.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const isFormValid = word.trim() && translation.trim() && example.trim();

    return (
        <PageTransition>
            <div className="max-w-xl mx-auto">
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
                        Add Vocabulary{' '}
                        <span className="text-accent-violet">📖</span>
                    </h1>
                    <p className="text-text-secondary text-sm">
                        Add new words to your learning deck. Use AI to auto-fill accurate translations.
                    </p>
                </motion.div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <motion.div
                        variants={stagger}
                        initial="hidden"
                        animate="show"
                        className="space-y-5"
                    >
                        {/* Word + AI Button */}
                        <motion.div variants={fadeUp}>
                            <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                                English Word
                            </label>
                            <div className="flex gap-3">
                                <div className="flex-1 glass-strong rounded-xl p-1">
                                    <input
                                        type="text"
                                        value={word}
                                        onChange={(e) => setWord(e.target.value)}
                                        placeholder='e.g. "resilient"'
                                        className="w-full bg-transparent rounded-lg px-4 py-3 text-foreground text-sm placeholder:text-text-muted focus:outline-none"
                                    />
                                </div>
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={handleAutoFill}
                                    disabled={isGenerating || !word.trim()}
                                    className={`shrink-0 px-5 py-3 rounded-xl font-semibold text-sm tracking-wide transition-all duration-300 flex items-center gap-2 ${word.trim() && !isGenerating
                                        ? 'bg-accent-violet text-white glow-amber hover:bg-accent-violet/90'
                                        : 'bg-white/[0.04] text-text-muted border border-border-subtle cursor-not-allowed'
                                        }`}
                                    style={
                                        word.trim() && !isGenerating
                                            ? {
                                                boxShadow:
                                                    '0 0 20px rgba(139, 92, 246, 0.25), 0 0 60px rgba(139, 92, 246, 0.1)',
                                            }
                                            : undefined
                                    }
                                >
                                    {isGenerating ? (
                                        <>
                                            <motion.span
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                                className="inline-block"
                                            >
                                                ⚙️
                                            </motion.span>
                                            Generating…
                                        </>
                                    ) : (
                                        <>✨ Auto-Fill with AI</>
                                    )}
                                </motion.button>
                            </div>
                        </motion.div>

                        {/* Translation */}
                        <motion.div variants={fadeUp}>
                            <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                                Indonesian Translation
                            </label>
                            <div className="glass-strong rounded-xl p-1">
                                <input
                                    type="text"
                                    value={translation}
                                    onChange={(e) => setTranslation(e.target.value)}
                                    placeholder='e.g. "tangguh, ulet"'
                                    className="w-full bg-transparent rounded-lg px-4 py-3 text-foreground text-sm placeholder:text-text-muted focus:outline-none"
                                />
                            </div>
                        </motion.div>

                        {/* Part of Speech */}
                        <motion.div variants={fadeUp}>
                            <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                                Part of Speech
                            </label>
                            <div className="glass-strong rounded-xl p-1">
                                <select
                                    value={partOfSpeech}
                                    onChange={(e) => setPartOfSpeech(e.target.value)}
                                    className="w-full bg-transparent rounded-lg px-4 py-3 text-foreground text-sm focus:outline-none appearance-none cursor-pointer"
                                    style={{ backgroundImage: 'none' }}
                                >
                                    {PARTS_OF_SPEECH.map((pos) => (
                                        <option
                                            key={pos.value}
                                            value={pos.value}
                                            className="bg-[#16161e] text-foreground"
                                        >
                                            {pos.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </motion.div>

                        {/* Example Sentence */}
                        <motion.div variants={fadeUp}>
                            <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                                Example Sentence
                            </label>
                            <div className="glass-strong rounded-xl p-1">
                                <textarea
                                    value={example}
                                    onChange={(e) => setExample(e.target.value)}
                                    placeholder='e.g. "She proved to be incredibly resilient after facing..."'
                                    rows={3}
                                    className="w-full bg-transparent rounded-lg px-4 py-3 text-foreground text-sm leading-relaxed placeholder:text-text-muted resize-none focus:outline-none"
                                />
                            </div>
                        </motion.div>

                        {/* Submit Button */}
                        <motion.div variants={fadeUp} className="pt-2">
                            <motion.button
                                type="submit"
                                whileHover={isFormValid ? { scale: 1.01 } : {}}
                                whileTap={isFormValid ? { scale: 0.99 } : {}}
                                disabled={!isFormValid || isSubmitting}
                                className={`w-full py-4 rounded-xl font-semibold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 ${isFormValid && !isSubmitting
                                    ? 'bg-accent-emerald text-white glow-emerald hover:bg-accent-emerald/90'
                                    : 'bg-white/[0.04] text-text-muted border border-border-subtle cursor-not-allowed'
                                    }`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <motion.span
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                            className="inline-block"
                                        >
                                            ⚙️
                                        </motion.span>
                                        Saving…
                                    </>
                                ) : (
                                    <>Save to Deck 🚀</>
                                )}
                            </motion.button>
                        </motion.div>
                    </motion.div>
                </form>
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
