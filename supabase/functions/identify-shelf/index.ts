import { generateStructured, GeminiError } from '../_shared/gemini.ts';
import { json, optionsResponse } from '../_shared/http.ts';

const schema = {
  type: 'OBJECT',
  properties: {
    books: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          author: { type: 'STRING' },
          genre: { type: 'STRING' },
          boundingBoxHint: {
            type: 'OBJECT',
            properties: {
              x: { type: 'NUMBER' }, y: { type: 'NUMBER' },
              width: { type: 'NUMBER' }, height: { type: 'NUMBER' },
            },
            required: ['x', 'y', 'width', 'height'],
          },
        },
        required: ['title', 'author', 'genre', 'boundingBoxHint'],
      },
    },
  },
  required: ['books'],
};

Deno.serve(async (request) => {
  const early = optionsResponse(request); if (early) return early;
  try {
    const { imageBase64, mimeType = 'image/jpeg' } = await request.json();
    if (typeof imageBase64 !== 'string' || imageBase64.length < 100) return json({ error: 'A base64 image is required.' }, 400);
    const result = await generateStructured<{ books: unknown[] }>([
      { inlineData: { mimeType, data: imageBase64 } },
      { text: `Inspect this bookshelf photo. Identify only books whose title you can read with high confidence; omit uncertain spines entirely and return no more than 30 books. For each, return the canonical title, author, a short neutral genre or section label (such as Fiction, Sci-Fi, History), and an approximate bounding box around the spine. Bounding box x/y are the top-left and width/height, all normalized from 0 to 1. Do not make recommendations or express opinions.` },
    ], schema);
    return json(result);
  } catch (error) {
    if (error instanceof GeminiError) return json({ error: error.message }, error.status);
    console.error(error); return json({ error: 'The shelf could not be processed.' }, 500);
  }
});
