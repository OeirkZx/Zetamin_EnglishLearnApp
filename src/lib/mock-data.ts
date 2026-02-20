import { Vocabulary, UserProfile, JournalEntry } from '@/types';

export const mockUser: UserProfile = {
    id: 'user-001',
    name: 'Lian',
    level: 5,
    totalPoints: 1250,
    dailyStreak: 3,
    lastActiveDate: new Date().toISOString(),
    wordsLearned: 87,
    joinDate: '2025-11-15T00:00:00.000Z',
};

export const mockVocabularies: Vocabulary[] = [
    {
        id: 'vocab-001',
        word: 'Ephemeral',
        translation: 'Singkat / Sementara',
        partOfSpeech: 'adjective',
        example: 'The beauty of cherry blossoms is ephemeral, lasting only a few days.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 1,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-002',
        word: 'Resilient',
        translation: 'Tangguh / Ulet',
        partOfSpeech: 'adjective',
        example: 'She proved to be remarkably resilient after facing so many challenges.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 0,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-003',
        word: 'Ambiguous',
        translation: 'Ambigu / Bermakna Ganda',
        partOfSpeech: 'adjective',
        example: 'The instructions were ambiguous and led to confusion among the students.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 2,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-004',
        word: 'Meticulous',
        translation: 'Teliti / Cermat',
        partOfSpeech: 'adjective',
        example: 'The scientist was meticulous in recording every detail of the experiment.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 1,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-005',
        word: 'Persevere',
        translation: 'Bertahan / Tekun',
        partOfSpeech: 'verb',
        example: 'You must persevere through difficulties to achieve your goals.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 0,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-006',
        word: 'Eloquent',
        translation: 'Fasih / Pandai Berkata-kata',
        partOfSpeech: 'adjective',
        example: 'The speaker delivered an eloquent speech that moved the entire audience.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 3,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-007',
        word: 'Inevitable',
        translation: 'Tak Terhindarkan',
        partOfSpeech: 'adjective',
        example: 'Change is inevitable and we must learn to adapt.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 1,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-008',
        word: 'Contemplate',
        translation: 'Merenungkan / Mempertimbangkan',
        partOfSpeech: 'verb',
        example: 'She sat by the window to contemplate the meaning of the poem.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 2,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-009',
        word: 'Substantial',
        translation: 'Cukup Besar / Berarti',
        partOfSpeech: 'adjective',
        example: 'The company reported a substantial increase in revenue this quarter.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 0,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-010',
        word: 'Coincidence',
        translation: 'Kebetulan',
        partOfSpeech: 'noun',
        example: 'Running into my old teacher at the airport was a remarkable coincidence.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 1,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-011',
        word: 'Pragmatic',
        translation: 'Pragmatis / Praktis',
        partOfSpeech: 'adjective',
        example: 'We need a pragmatic approach to solve this problem efficiently.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 2,
        lastReviewedAt: null,
    },
    {
        id: 'vocab-012',
        word: 'Undermine',
        translation: 'Melemahkan / Merusak',
        partOfSpeech: 'verb',
        example: 'Spreading rumors can undermine trust within a team.',
        nextReviewDate: new Date().toISOString(),
        srsLevel: 1,
        lastReviewedAt: null,
    },
];

export const mockJournalEntries: JournalEntry[] = [
    {
        id: 'journal-001',
        userId: 'user-001',
        content: 'Today I learned about conditional sentences. If I had studied harder, I would have passed the exam. I think grammar is very important for speaking fluently.',
        grammarFocus: 'Conditional Sentences (Type 3)',
        aiFeedback: {
            corrections: [
                {
                    original: 'I think grammar is very important for speaking fluently.',
                    corrected: 'I believe grammar is crucial for achieving fluency in speaking.',
                    explanation: 'Using "believe" and "crucial" adds sophistication. "Achieving fluency" is more natural than "speaking fluently" in this context.',
                    type: 'style',
                },
            ],
            overallScore: 85,
            encouragement: 'Great job using Type 3 conditionals correctly! Your sentence structure is solid. Keep pushing yourself to use more varied vocabulary! 🌟',
            suggestions: [
                'Try using "provided that" as an alternative to "if" in conditional sentences.',
                'Practice using mixed conditionals to sound more natural.',
            ],
        },
        createdAt: '2026-02-19T10:30:00.000Z',
    },
];

export const grammarPrompts = [
    'Write 3 sentences using the Present Perfect Tense about your daily routine.',
    'Describe your dream vacation using at least 2 conditional sentences (Type 2).',
    'Write a short paragraph using passive voice about a recent news event.',
    'Use 3 different phrasal verbs to describe your morning routine.',
    'Write sentences comparing two cities you\'ve visited using comparative and superlative forms.',
];

export function getDueVocabularies(): Vocabulary[] {
    const now = new Date();
    return mockVocabularies.filter(
        (v) => new Date(v.nextReviewDate) <= now
    );
}

export function getRandomGrammarPrompt(): string {
    return grammarPrompts[Math.floor(Math.random() * grammarPrompts.length)];
}
