# LingoPath

Mobile-first English learning web app with IELTS and TOEIC learning paths, four-skill practice, a Cambridge Dictionary lookup link, and an AI speaking coach.

## Run locally

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

## Backend services

1. Create a Supabase project and copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Apply `supabase/migrations/20261202010000_learning_progress.sql` in the Supabase SQL editor.
4. Configure email/OTP sign-in in Supabase Auth and allow the local callback URL `http://localhost:3000/auth/callback`.
5. Add an OpenAI API key and a model available to your account as `OPENAI_API_KEY` and `OPENAI_MODEL`. Keep the key server-side; never prefix it with `NEXT_PUBLIC_`.
6. Start the app again after changing environment variables.

The speaking route requires an authenticated Supabase user. Speech recognition and speech playback use browser APIs; typing remains available when voice input is unsupported.

## Deploy

Deploy this folder as a Next.js project on Vercel. Add the same environment variables in the Vercel project settings, then add the production callback URL to the Supabase Auth redirect allow list.

## Vocabulary and exam content

Vocabulary and sample exercises in this starter are original learning examples, not official Cambridge, IELTS, or TOEIC materials. Each word links to Cambridge Dictionary for lookup. Do not import Cambridge's protected vocabulary database without a suitable licence.

## Current product scope

The app includes the responsive learner dashboard, IELTS/TOEIC path selector, roadmap, sample four-skill practice, vocabulary review, email-link authentication, progress API, Supabase schema, and an authenticated AI speaking endpoint. The learning examples are starter content and should be expanded and reviewed by an English educator before being used as a complete exam-preparation course.
