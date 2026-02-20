import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

/**
 * POST /api/ai/grammar-check
 *
 * Receives user journal text, sends it to Google Gemini for grammar analysis,
 * and returns structured feedback matching the AIFeedback interface.
 */

const SYSTEM_PROMPT = `You are an expert English tutor specializing in grammar, vocabulary, and writing style for non-native speakers (particularly Indonesian learners). 

Analyze the user's English text and return ONLY a valid JSON object (no markdown, no code fences) with this exact structure:

{
  "corrections": [
    {
      "original": "the exact problematic text from the user's writing",
      "corrected": "the corrected version",
      "explanation": "clear, encouraging explanation of why this correction is needed",
      "type": "grammar" | "vocabulary" | "punctuation" | "style"
    }
  ],
  "overallScore": <number 0-100>,
  "encouragement": "a warm, motivating message acknowledging what the user did well and encouraging them to keep practicing",
  "suggestions": [
    "specific, actionable tip 1 for improvement",
    "specific, actionable tip 2 for improvement",
    "specific, actionable tip 3 for improvement"
  ]
}

Rules:
- Be thorough but encouraging. Focus on the most impactful corrections.
- If the text has no errors, return an empty corrections array and a high score.
- The overallScore should reflect: grammar accuracy (40%), vocabulary usage (25%), sentence structure (20%), and style (15%).
- Always provide exactly 3 suggestions.
- Never wrap the response in markdown code fences or add any text outside the JSON.
- The encouragement should mention specific things the user did well.`;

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

        if (text.trim().length < 10) {
            return NextResponse.json(
                { error: 'Text must be at least 10 characters long' },
                { status: 400 }
            );
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error('[Grammar Check] GEMINI_API_KEY is not set');
            return NextResponse.json(
                { error: 'AI service is not configured. Please set GEMINI_API_KEY.' },
                { status: 503 }
            );
        }

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: [
                {
                    role: 'user',
                    parts: [{ text: `${SYSTEM_PROMPT}\n\n---\n\nUser's text to analyze:\n\n"${text}"` }],
                },
            ],
            config: {
                temperature: 0.3,
                topP: 0.8,
                maxOutputTokens: 2048,
            },
        });

        const rawText = response.text ?? '';

        // Clean up potential markdown code fences
        let jsonString = rawText.trim();
        if (jsonString.startsWith('```json')) {
            jsonString = jsonString.slice(7);
        } else if (jsonString.startsWith('```')) {
            jsonString = jsonString.slice(3);
        }
        if (jsonString.endsWith('```')) {
            jsonString = jsonString.slice(0, -3);
        }
        jsonString = jsonString.trim();

        // Parse and validate the response
        const feedback = JSON.parse(jsonString);

        // Validate required fields
        if (
            !Array.isArray(feedback.corrections) ||
            typeof feedback.overallScore !== 'number' ||
            typeof feedback.encouragement !== 'string' ||
            !Array.isArray(feedback.suggestions)
        ) {
            throw new Error('AI response does not match expected format');
        }

        // Clamp score to 0-100
        feedback.overallScore = Math.max(0, Math.min(100, Math.round(feedback.overallScore)));

        return NextResponse.json(feedback);
    } catch (error) {
        console.error('[Grammar Check] Error:', error);

        const message =
            error instanceof SyntaxError
                ? 'Failed to parse AI response. Please try again.'
                : error instanceof Error
                    ? error.message
                    : 'An unexpected error occurred';

        return NextResponse.json(
            { error: message },
            { status: 500 }
        );
    }
}
