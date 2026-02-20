import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/ai/generate-sentence
 *
 * In production, this endpoint would:
 * 1. Receive a vocabulary word
 * 2. Use Google Gemini API to generate a natural example sentence
 * 3. Return the sentence with context
 *
 * Environment variables needed:
 * - GEMINI_API_KEY: Your Google Gemini API key
 */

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

        // TODO: Replace with actual Gemini API call
        // const geminiResponse = await fetch(
        //   `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
        //   {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({
        //       contents: [{
        //         parts: [{
        //           text: `Generate a natural, intermediate-level English sentence using the word "${word}".
        //                  The sentence should be educational and demonstrate proper usage.
        //                  Respond with JSON: { "sentence": "...", "context": "..." }`
        //         }]
        //       }]
        //     }),
        //   }
        // );
        // const data = await geminiResponse.json();

        // Mock response
        const sentences: Record<string, string> = {
            ephemeral:
                'The ephemeral beauty of the sunset reminded us to cherish every moment.',
            resilient:
                'Despite the hardships, the community proved remarkably resilient.',
            ambiguous:
                'His response was ambiguous, leaving us unsure of his true intentions.',
        };

        const sentence =
            sentences[word.toLowerCase()] ||
            `The word "${word}" can be used in many different contexts to enhance your English communication.`;

        return NextResponse.json({
            word,
            sentence,
            context: `This sentence demonstrates the typical usage of "${word}" in everyday English.`,
        });
    } catch {
        return NextResponse.json(
            { error: 'Failed to generate sentence' },
            { status: 500 }
        );
    }
}
