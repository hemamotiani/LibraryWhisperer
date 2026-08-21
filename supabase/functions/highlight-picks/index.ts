import { generateStructured, GeminiError } from '../_shared/gemini.ts';
import { json, optionsResponse } from '../_shared/http.ts';

const schema = {
  type: 'OBJECT', properties: { picks: { type: 'ARRAY', minItems: 1, maxItems: 2, items: {
    type: 'OBJECT', properties: { title: { type: 'STRING' }, why: { type: 'STRING' } }, required: ['title', 'why'],
  } } }, required: ['picks'],
};

Deno.serve(async (request) => {
  const early = optionsResponse(request); if (early) return early;
  try {
    const { books, tasteProfile, mode, mood } = await request.json();
    if (!Array.isArray(books) || books.length === 0) return json({ error: 'An identified book list is required.' }, 400);
    const context = mode === 'mood'
      ? `Current mood request: ${String(mood || '').trim()}\nSaved taste (secondary context): ${String(tasteProfile || '').trim()}`
      : `Saved taste profile: ${String(tasteProfile || '').trim()}`;
    const result = await generateStructured<{ picks: unknown[] }>([{ text: `Choose exactly 1 or 2 books from the supplied shelf list that best fit the reader. Never return a title outside the list. Give one concise sentence explaining each choice, tied specifically to an author, theme, stated preference, or current mood—not generic praise.\n\n${context}\n\nShelf books:\n${JSON.stringify(books)}` }], schema);
    return json(result);
  } catch (error) {
    if (error instanceof GeminiError) return json({ error: error.message }, error.status);
    console.error(error); return json({ error: 'Recommendations could not be generated.' }, 500);
  }
});
