import { generateStructured, GeminiError } from '../_shared/gemini.ts';
import { json, optionsResponse } from '../_shared/http.ts';

const schema = {
  type: 'OBJECT', properties: { summary: { type: 'STRING' }, why: { type: 'STRING' } }, required: ['summary', 'why'],
};

Deno.serve(async (request) => {
  const early = optionsResponse(request); if (early) return early;
  try {
    const { title, author, tasteProfile, mode, mood } = await request.json();
    if (!title || !author) return json({ error: 'A title and author are required.' }, 400);
    const context = mode === 'mood'
      ? `The reader asked for this mood: ${String(mood || '').trim()}. Their saved taste is: ${String(tasteProfile || '').trim()}.`
      : `The reader's saved taste is: ${String(tasteProfile || '').trim()}.`;
    const result = await generateStructured<{ summary: string; why: string }>([{ text: `For "${title}" by ${author}, write a spoiler-light plot summary in 2–3 sentences. Then write a short explanation of why it fits this reader, specifically connecting an author, theme, style, or the mood text. Avoid generic claims and do not invent quotations. ${context}` }], schema);
    return json(result);
  } catch (error) {
    if (error instanceof GeminiError) return json({ error: error.message }, error.status);
    console.error(error); return json({ error: 'Book details could not be generated.' }, 500);
  }
});
