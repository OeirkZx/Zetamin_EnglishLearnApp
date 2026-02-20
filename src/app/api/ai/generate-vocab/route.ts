import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an expert English-Indonesian dictionary AI. The user will provide an English word. Return ONLY a valid JSON object with:
- "translation": accurate Indonesian meaning
- "partOfSpeech": one of "noun", "verb", "adjective", "adverb", or "phrase"
- "example": a natural, grammatically correct B1-B2 level English example sentence using the word`;

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { word } = body;

        if (!word || typeof word !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid "word" field' },
                { status: 400 }
            );
        }

        if (word.trim().length < 1) {
            return NextResponse.json(
                { error: 'Word cannot be empty' },
                { status: 400 }
            );
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: 'AI service is not configured. Please set GEMINI_API_KEY.' },
                { status: 503 }
            );
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const aiResponse = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: `${SYSTEM_PROMPT}\n\n---\n\nWord: "${word.trim()}"` }],
                    },
                ],
                generationConfig: {
                    temperature: 0.3,
                    topP: 0.8,
                    maxOutputTokens: 1024,
                    responseMimeType: 'application/json',
                },
            }),
        });

        const data = await aiResponse.json();

        if (!aiResponse.ok) {
            console.error('[Generate Vocab] Gemini API Error Response:', data);
            throw new Error(data.error?.message || 'Failed to fetch from Gemini API');
        }

        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const result = JSON.parse(rawText);

        // Validate response shape
        if (
            typeof result.translation !== 'string' ||
            typeof result.partOfSpeech !== 'string' ||
            typeof result.example !== 'string'
        ) {
            throw new Error('AI response does not match expected format');
        }

        // Normalize partOfSpeech to allowed values
        const allowedPOS = ['noun', 'verb', 'adjective', 'adverb', 'phrase'];
        if (!allowedPOS.includes(result.partOfSpeech.toLowerCase())) {
            result.partOfSpeech = 'phrase';
        } else {
            result.partOfSpeech = result.partOfSpeech.toLowerCase();
        }

        return NextResponse.json({
            translation: result.translation,
            partOfSpeech: result.partOfSpeech,
            example: result.example,
        });
    } catch (error) {
        console.error('[Generate Vocab] Catch Error:', error);
        const message = error instanceof Error ? error.message : 'An unexpected error occurred';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
