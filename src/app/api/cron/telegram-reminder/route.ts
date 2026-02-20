import { NextResponse } from 'next/server';

/**
 * GET /api/cron/telegram-reminder
 *
 * This endpoint is designed to be called by a Vercel Cron Job.
 * It fetches vocabularies due for review and sends a reminder
 * to the user via Telegram Bot API.
 *
 * Vercel Cron Configuration (vercel.json):
 * {
 *   "crons": [{
 *     "path": "/api/cron/telegram-reminder",
 *     "schedule": "0 8 * * *"   // Every day at 8:00 AM UTC
 *   }]
 * }
 *
 * Environment variables needed:
 * - TELEGRAM_BOT_TOKEN: Your Telegram bot token from @BotFather
 * - TELEGRAM_CHAT_ID: The chat ID to send the message to
 * - CRON_SECRET: A secret to validate that the request is from Vercel Cron
 */

// Mock: In production, this would query Firestore
function getDueVocabulariesFromDB(): { word: string; translation: string }[] {
    return [
        { word: 'Ephemeral', translation: 'Singkat / Sementara' },
        { word: 'Resilient', translation: 'Tangguh / Ulet' },
        { word: 'Persevere', translation: 'Bertahan / Tekun' },
        { word: 'Substantial', translation: 'Cukup Besar / Berarti' },
    ];
}

export async function GET(request: Request) {
    try {
        // Verify the request is from Vercel Cron (production security)
        const authHeader = request.headers.get('authorization');
        if (
            process.env.CRON_SECRET &&
            authHeader !== `Bearer ${process.env.CRON_SECRET}`
        ) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 1. Fetch due vocabularies
        const dueVocabularies = getDueVocabulariesFromDB();

        if (dueVocabularies.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No vocabularies due. No reminder sent.',
            });
        }

        // 2. Format the Telegram message
        const wordsList = dueVocabularies
            .map((v) => `• *${v.word}* — _${v.translation}_`)
            .join('\n');

        const message = `📚 *Daily English Review Reminder*\n\nHey Lian! You have *${dueVocabularies.length} words* due for review today:\n\n${wordsList}\n\n🔥 Don't break your streak! Open the app to start reviewing.\n\n_Sent by Zetamin Bot_`;

        // 3. Send via Telegram Bot API
        // TODO: Uncomment and configure with real tokens
        // const telegramResponse = await fetch(
        //   `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        //   {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({
        //       chat_id: process.env.TELEGRAM_CHAT_ID,
        //       text: message,
        //       parse_mode: 'Markdown',
        //     }),
        //   }
        // );
        //
        // if (!telegramResponse.ok) {
        //   throw new Error('Failed to send Telegram message');
        // }

        console.log('[Telegram Cron] Would send message:', message);

        return NextResponse.json({
            success: true,
            message: `Reminder prepared for ${dueVocabularies.length} due vocabularies.`,
            telegramMessage: message,
            dueCount: dueVocabularies.length,
        });
    } catch (error) {
        console.error('[Telegram Cron] Error:', error);
        return NextResponse.json(
            { error: 'Failed to process reminder' },
            { status: 500 }
        );
    }
}
