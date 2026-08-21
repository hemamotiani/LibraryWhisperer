const MODEL = 'gemini-2.5-flash';

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

export class GeminiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function generateStructured<T>(parts: GeminiPart[], responseSchema: Record<string, unknown>): Promise<T> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new GeminiError('GEMINI_API_KEY is not configured for this function.', 500);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema,
          temperature: 0.2,
        },
      }),
    },
  );

  if (!response.ok) {
    const upstream = await response.text();
    if (response.status === 429) {
      throw new GeminiError('Gemini is rate-limited right now. Wait a minute, then try again.', 429);
    }
    console.error('Gemini error:', response.status, upstream);
    throw new GeminiError('Gemini could not complete this request.', 502);
  }

  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text ?? '')
    .join('');
  if (!text) throw new GeminiError('Gemini returned no usable result.', 502);

  try {
    return JSON.parse(text) as T;
  } catch {
    console.error('Invalid Gemini JSON:', text);
    throw new GeminiError('Gemini returned an unreadable result.', 502);
  }
}
