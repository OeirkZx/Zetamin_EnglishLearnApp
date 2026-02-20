import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/ai/grammar-check
 *
 * In production, this endpoint would:
 * 1. Receive the user's written text
 * 2. Send it to Google Gemini API with a grammar-checking prompt
 * 3. Parse Gemini's response into structured feedback
 * 4. Return corrections, score, and suggestions
 *
 * Environment variables needed:
 * - GEMINI_API_KEY: Your Google Gemini API key
 */

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { text } = body;

        if (!text || typeof text !== 'string') {
            return NextResponse.json(
                { error: 'Missing or invalid "text" field' },
                { status: 400 }
            );
        }

        // TODO: Replace with actual Gemini API call
        // const geminiResponse = await fetch(
        //   `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
        //   {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({
        //       contents: [{
        //         parts: [{
        //           text: `You are an English grammar teacher. Analyze the following text and provide:
        //             1. A list of corrections with original text, corrected text, explanation, and type (grammar/vocabulary/punctuation/style)
        //             2. An overall score from 0-100
        //             3. An encouraging message
        //             4. 3 suggestions for improvement
        //
        //             Text to analyze: "${text}"
        //
        //             Respond in JSON format.`
        //         }]
        //       }]
        //     }),
        //   }
        // );
        // const data = await geminiResponse.json();

        // Mock response for development
        const mockResponse = {
            corrections: [
                {
                    original: text.substring(0, 30) + '...',
                    corrected: text.substring(0, 30).replace(/\bi\b/g, 'I') + '...',
                    explanation:
                        'Always capitalize the pronoun "I" in English writing.',
                    type: 'grammar',
                },
            ],
            overallScore: Math.floor(Math.random() * 20) + 70,
            encouragement:
                'Your writing shows great potential! Keep practicing every day.',
            suggestions: [
                'Use more transition words to connect your ideas.',
                'Try varying your sentence structure for more engaging writing.',
                'Practice using the active voice when possible.',
            ],
        };

        return NextResponse.json(mockResponse);
    } catch {
        return NextResponse.json(
            { error: 'Failed to process grammar check' },
            { status: 500 }
        );
    }
}
