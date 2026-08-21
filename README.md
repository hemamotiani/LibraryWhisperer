# Shelf Whisper prototype

Expo SDK 54 / Expo Go prototype for photographing a bookshelf, quietly labeling readable
spines, and highlighting one or two context-aware picks.

## Client setup

1. Copy `.env.example` to `.env`.
2. Add the Supabase project URL and publishable key.
3. Run `npm install` and `npm start -- --clear`.

The client `.env` must never contain the Gemini key, a Supabase secret key, or a
`service_role` key.

## Database

Run `supabase/migrations/001_profiles.sql` in the Supabase SQL Editor once.

## Edge Functions

Create a Gemini API key at https://aistudio.google.com/apikey. Then, from this project
directory, authenticate and link the Supabase CLI:

```bash
npx supabase login
npx supabase link --project-ref jubpvdtwphjnrduclyrh
```

Store the Gemini key as an Edge Function secret (replace the placeholder locally):

```bash
npx supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Deploy all three authenticated functions:

```bash
npx supabase functions deploy identify-shelf
npx supabase functions deploy highlight-picks
npx supabase functions deploy book-details
```

Do not pass `--no-verify-jwt`; these functions are intended for signed-in users.

## Core test

Sign in, grant camera access, photograph a well-lit shelf, wait for neutral genre labels,
choose Taste or Mood under “What's here for me?”, and tap a highlighted label for details.
Use the Taste button on the camera screen to edit the saved profile or log out.
