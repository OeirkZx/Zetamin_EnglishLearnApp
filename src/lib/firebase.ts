import { initializeApp, getApps, getApp } from 'firebase/app';
import {
    getFirestore,
    collection,
    doc,
    getDoc,
    getDocs,
    updateDoc,
    addDoc,
    query,
    where,
    Timestamp,
} from 'firebase/firestore';
import { Vocabulary, UserProfile, JournalEntry, SRSLevel } from '@/types';

// Firebase configuration from environment variables
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase (singleton pattern)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };

// ─── Collection References ───────────────────────────────────────

export const COLLECTIONS = {
    USERS: 'users',
    VOCABULARIES: 'vocabularies',
    JOURNALS: 'journals',
} as const;

// ─── SRS Algorithm ───────────────────────────────────────────────

/**
 * SRS interval multipliers (in days) for each level.
 * Level 0: 1 day, Level 1: 2 days, Level 2: 5 days,
 * Level 3: 12 days, Level 4: 30 days, Level 5: 60 days
 */
const SRS_INTERVALS: Record<SRSLevel, number> = {
    0: 1,
    1: 2,
    2: 5,
    3: 12,
    4: 30,
    5: 60,
};

/**
 * Calculate the next review date and SRS level based on user rating.
 * - Forget: reset to level 0, review in 1 day
 * - Hard: keep same level, review at same interval
 * - Easy: advance level (max 5), review at next interval × 2.5
 */
export function calculateSRS(
    currentLevel: SRSLevel,
    rating: 'forget' | 'hard' | 'easy'
): { nextLevel: SRSLevel; nextReviewDate: Date } {
    const now = new Date();

    switch (rating) {
        case 'forget': {
            const nextDate = new Date(now);
            nextDate.setDate(nextDate.getDate() + 1);
            return { nextLevel: 0, nextReviewDate: nextDate };
        }
        case 'hard': {
            const interval = SRS_INTERVALS[currentLevel];
            const nextDate = new Date(now);
            nextDate.setDate(nextDate.getDate() + interval);
            return { nextLevel: currentLevel, nextReviewDate: nextDate };
        }
        case 'easy': {
            const nextLevel = Math.min(currentLevel + 1, 5) as SRSLevel;
            const baseInterval = SRS_INTERVALS[nextLevel];
            const interval = Math.round(baseInterval * 2.5);
            const nextDate = new Date(now);
            nextDate.setDate(nextDate.getDate() + interval);
            return { nextLevel, nextReviewDate: nextDate };
        }
    }
}

// ─── Firestore Helpers ───────────────────────────────────────────

/**
 * Fetch the user profile from Firestore.
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
        const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, userId));
        if (!userDoc.exists()) return null;
        return { id: userDoc.id, ...userDoc.data() } as UserProfile;
    } catch (error) {
        console.error('[Firebase] Failed to fetch user profile:', error);
        return null;
    }
}

/**
 * Fetch all vocabularies that are due for review (nextReviewDate ≤ now).
 */
export async function fetchDueVocabularies(userId: string): Promise<Vocabulary[]> {
    try {
        const now = new Date().toISOString();
        const vocabRef = collection(db, COLLECTIONS.USERS, userId, 'vocabularies');
        const q = query(vocabRef, where('nextReviewDate', '<=', now));
        const snapshot = await getDocs(q);

        return snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        })) as Vocabulary[];
    } catch (error) {
        console.error('[Firebase] Failed to fetch due vocabularies:', error);
        return [];
    }
}

/**
 * Update a vocabulary item after the user rates it.
 * Applies the SRS algorithm to calculate the next review date and level.
 */
export async function updateVocabularyAfterReview(
    userId: string,
    vocabId: string,
    currentLevel: SRSLevel,
    rating: 'forget' | 'hard' | 'easy'
): Promise<void> {
    try {
        const { nextLevel, nextReviewDate } = calculateSRS(currentLevel, rating);
        const vocabRef = doc(db, COLLECTIONS.USERS, userId, 'vocabularies', vocabId);

        await updateDoc(vocabRef, {
            srsLevel: nextLevel,
            nextReviewDate: nextReviewDate.toISOString(),
            lastReviewedAt: new Date().toISOString(),
        });
    } catch (error) {
        console.error('[Firebase] Failed to update vocabulary:', error);
        throw new Error('Failed to save review result');
    }
}

/**
 * Update user stats: add points and optionally increment the streak.
 */
export async function updateUserStats(
    userId: string,
    pointsToAdd: number,
    updateStreak: boolean = true
): Promise<void> {
    try {
        const userRef = doc(db, COLLECTIONS.USERS, userId);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) throw new Error('User not found');

        const userData = userDoc.data() as UserProfile;
        const today = new Date().toISOString().split('T')[0];
        const lastActive = userData.lastActiveDate?.split('T')[0];

        let newStreak = userData.dailyStreak;
        if (updateStreak) {
            if (lastActive === today) {
                // Same day — keep streak
                newStreak = userData.dailyStreak;
            } else {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                if (lastActive === yesterdayStr) {
                    // Consecutive day — increment streak
                    newStreak = userData.dailyStreak + 1;
                } else {
                    // Streak broken — reset to 1
                    newStreak = 1;
                }
            }
        }

        await updateDoc(userRef, {
            totalPoints: userData.totalPoints + pointsToAdd,
            dailyStreak: newStreak,
            lastActiveDate: new Date().toISOString(),
        });
    } catch (error) {
        console.error('[Firebase] Failed to update user stats:', error);
        throw new Error('Failed to update user stats');
    }
}

/**
 * Save a journal entry with optional AI feedback.
 */
export async function saveJournalEntry(
    userId: string,
    entry: Omit<JournalEntry, 'id'>
): Promise<string> {
    try {
        const journalRef = collection(db, COLLECTIONS.USERS, userId, 'journals');
        const docRef = await addDoc(journalRef, {
            ...entry,
            createdAt: new Date().toISOString(),
        });
        return docRef.id;
    } catch (error) {
        console.error('[Firebase] Failed to save journal entry:', error);
        throw new Error('Failed to save journal entry');
    }
}

/**
 * Fetch all due vocabularies across all users (for cron job).
 * In production, you'd likely scope this to specific users.
 */
export async function fetchAllDueVocabulariesForCron(): Promise<
    { userId: string; word: string; translation: string }[]
> {
    try {
        const now = new Date().toISOString();
        const usersSnapshot = await getDocs(collection(db, COLLECTIONS.USERS));
        const allDue: { userId: string; word: string; translation: string }[] = [];

        for (const userDoc of usersSnapshot.docs) {
            const vocabRef = collection(db, COLLECTIONS.USERS, userDoc.id, 'vocabularies');
            const q = query(vocabRef, where('nextReviewDate', '<=', now));
            const vocabSnapshot = await getDocs(q);

            vocabSnapshot.docs.forEach((vDoc) => {
                const data = vDoc.data();
                allDue.push({
                    userId: userDoc.id,
                    word: data.word,
                    translation: data.translation,
                });
            });
        }

        return allDue;
    } catch (error) {
        console.error('[Firebase] Failed to fetch due vocabs for cron:', error);
        return [];
    }
}

/**
 * Add a new vocabulary item with initial SRS fields.
 * Saves to users/{userId}/vocabularies subcollection.
 */
export async function addVocabulary(
    userId: string,
    data: Omit<Vocabulary, 'id' | 'srsLevel' | 'nextReviewDate' | 'lastReviewedAt'>
): Promise<string> {
    try {
        const vocabRef = collection(db, COLLECTIONS.USERS, userId, 'vocabularies');
        const docRef = await addDoc(vocabRef, {
            ...data,
            srsLevel: 0,
            nextReviewDate: new Date().toISOString(),
            lastReviewedAt: null,
        });
        return docRef.id;
    } catch (error) {
        console.error('[Firebase] Failed to add vocabulary:', error);
        throw new Error('Failed to save vocabulary');
    }
}
