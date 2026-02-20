import { NextResponse } from 'next/server';
import { fetchAllDueVocabulariesForCron } from '@/lib/firebase';

/**
 * GET /api/cron/telegram-reminder
 *
 * Triggered by Vercel Cron. Checks Firestore for due vocabularies
 * and sends a Telegram reminder if any are found.
 *
 * Vercel Cron Configuration (vercel.json):
 * {
 *   "crons": [{
 *     "path": "/api/cron/telegram-reminder",
 *     "schedule": "0 8 * * *"
 *   }]
 * }
 */

export async function GET(request: Request) {
    try {
        // ── Security: Verify the request is from Vercel Cron ──
        const authHeader = request.headers.get('authorization');
        const cronSecret = process.env.CRON_SECRET;

        if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // ── Check required env vars ──
        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        const chatId = process.env.TELEGRAM_CHAT_ID;

        if (!botToken || !chatId) {
            console.error('[Telegram Cron] Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
            return NextResponse.json(
                { error: 'Telegram configuration is incomplete' },
                { status: 503 }
            );
        }

        // ── 1. Fetch due vocabularies from Firestore ──
        const dueVocabularies = await fetchAllDueVocabulariesForCron();

        if (dueVocabularies.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No vocabularies due today. No reminder sent.',
            });
        }

        // ── 2. Format the Telegram message ──
        const wordsList = dueVocabularies
            .slice(0, 15) // Limit to 15 words to keep message readable
            .map((v) => `• *${v.word}* — _${v.translation}_`)
            .join('\n');

        const totalDue = dueVocabularies.length;
        const extraNote =
            totalDue > 15 ? `\n\n_...and ${totalDue - 15} more words_` : '';

        const message =
            `📚 *Daily English Review Reminder*\n\n` +
            `Hey! You have *${totalDue} word${totalDue !== 1 ? 's' : ''}* due for review today:\n\n` +
            `${wordsList}${extraNote}\n\n` +
            `🔥 Don't break your streak! Open the app to start reviewing.\n\n` +
            `_Sent by Zetamin Bot_`;

        // ── 3. Send via Telegram Bot API ──
        const telegramUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

        const telegramResponse = await fetch(telegramUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'Markdown',
                disable_web_page_preview: true,
            }),
        });

        if (!telegramResponse.ok) {
            const errorData = await telegramResponse.json().catch(() => ({}));
            console.error('[Telegram Cron] Telegram API error:', errorData);
            throw new Error(`Telegram API responded with ${telegramResponse.status}`);
        }

        const telegramResult = await telegramResponse.json();

        return NextResponse.json({
            success: true,
            message: `Reminder sent for ${totalDue} due vocabularies.`,
            telegramMessageId: telegramResult.result?.message_id,
            dueCount: totalDue,
        });
    } catch (error) {
        console.error('[Telegram Cron] Error:', error);
        return NextResponse.json(
            {
                error: 'Failed to process reminder',
                details: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}
