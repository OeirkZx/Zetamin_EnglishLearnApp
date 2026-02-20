import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an expert English tutor specializing in grammar, vocabulary, and writing style for non-native speakers (particularly Indonesian learners). 

Analyze the user's English text and return ONLY a valid JSON object with this exact structure:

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
- Always provide exactly 3 suggestions.`;

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { text } = body;

        if (!text || typeof text !== 'string') {
            return NextResponse.json({ error: 'Missing or invalid "text" field' }, { status: 400 });
        }

        if (text.trim().length < 10) {
            return NextResponse.json({ error: 'Text must be at least 10 characters long' }, { status: 400 });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'AI service is not configured. Please set GEMINI_API_KEY.' }, { status: 503 });
        }

        // KITA PAKAI JALUR DARAT (FETCH NATIVE)
        // Memaksa pakai gemini-1.5-flash yang kuota gratisnya paling aman
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const aiResponse = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: `${SYSTEM_PROMPT}\n\n---\n\nUser's text to analyze:\n\n"${text}"` }]
                    }
                ],
                generationConfig: {
                    temperature: 0.3,
                    topP: 0.8,
                    maxOutputTokens: 2048,
                    responseMimeType: "application/json" // FITUR SAKTI: Memaksa Gemini merespons murni JSON
                }
            })
        });

        const data = await aiResponse.json();

        // Tangkap kalau Google masih ngasih error
        if (!aiResponse.ok) {
            console.error('[Grammar Check] Gemini API Error Response:', data);
            throw new Error(data.error?.message || 'Failed to fetch from Gemini API');
        }

        // Ambil teks dari struktur JSON balasan Google
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        
        const feedback = JSON.parse(rawText);

        if (
            !Array.isArray(feedback.corrections) ||
            typeof feedback.overallScore !== 'number' ||
            typeof feedback.encouragement !== 'string' ||
            !Array.isArray(feedback.suggestions)
        ) {
            throw new Error('AI response does not match expected format');
        }

        feedback.overallScore = Math.max(0, Math.min(100, Math.round(feedback.overallScore)));

        return NextResponse.json(feedback);
    } catch (error) {
        console.error('[Grammar Check] Catch Error:', error);
        const message = error instanceof Error ? error.message : 'An unexpected error occurred';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}