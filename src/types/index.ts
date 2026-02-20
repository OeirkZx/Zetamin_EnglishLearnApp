export type SRSLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface Vocabulary {
  id: string;
  word: string;
  translation: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition' | 'conjunction' | 'phrase';
  example: string;
  nextReviewDate: string; // ISO date string
  srsLevel: SRSLevel;
  lastReviewedAt: string | null;
}

export interface UserProfile {
  id: string;
  name: string;
  level: number;
  totalPoints: number;
  dailyStreak: number;
  lastActiveDate: string;
  wordsLearned: number;
  joinDate: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  content: string;
  grammarFocus: string;
  aiFeedback?: AIFeedback;
  createdAt: string;
}

export interface AIFeedback {
  corrections: Correction[];
  overallScore: number;
  encouragement: string;
  suggestions: string[];
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
  type: 'grammar' | 'vocabulary' | 'punctuation' | 'style';
}

export interface ReviewSession {
  id: string;
  userId: string;
  vocabularies: Vocabulary[];
  currentIndex: number;
  results: ReviewResult[];
  startedAt: string;
  completedAt?: string;
}

export interface ReviewResult {
  vocabularyId: string;
  rating: 'forget' | 'hard' | 'easy';
  timeSpent: number; // in milliseconds
}
