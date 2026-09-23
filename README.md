# Ginicci Northstar

Ginicci Northstar is a companion for founders and professionals. Create a free Explorer account, talk to Northstar, and it keeps a living memory — profile, files, todos, and a daily reason to return.

Read [SOLE.md](SOLE.md) for character and [NORTHSTAR.md](NORTHSTAR.md) for the agent contract.

## Core product

Four offerings:

1. **Business development**
2. **Career development**
3. **Partnerships**
4. **Knowledge & skills**

## User journey

- Land on the marketing site and create a free Explorer account on `/sign-up`.
- There is no extra onboarding flow. `/onboarding` redirects to `/sign-up` or `/dashboard`.
- After sign-in, `/dashboard` is the workspace: previous chats, the current project, todos, and files.
- Chat accepts photos, documents, and voice. `POST /api/files` stores uploads; `POST /api/transcribe` and `POST /api/speech` handle talk.
- Northstar starts in the work, stores what it learns in Postgres + pgvector, and can open a new chat around the next milestone.
- Explorer members can upgrade to Builder after the first saved scope via `/checkout?tier=builder`.
- `/api/chat` requires a session and a remaining daily turn.

## Memory and models

- `northstar_memories` holds the companion graph (`vector(1536)` when embeddings succeed).
- Chat sends only recent messages and injects recalled memory so return visits do not replay the whole transcript.
- A router picks a cheap conversation model or a reasoning model. Images render through the media lane (`generateImage`); video is not enabled on Explorer.
- A daily cron writes a return prompt for members who have finished intro.

## Tech stack

- Next.js 16 / React 19 (`proxy.ts` for the session gate; `middleware.ts` is deprecated in 16.0)
- Better Auth (email/password, Postgres sessions)
- Neon/Postgres (`pg`) with pgvector
- Vercel AI SDK, AI Gateway, and AI Elements
- Stripe subscriptions for paid tiers

## Local development

```bash
npm install
npm run db:migrate
npm run dev
```

App runs on [http://localhost:3000](http://localhost:3000).

## Required environment variables

- `DATABASE_URL` — Postgres (Neon recommended) for Better Auth and companion tables
- `BETTER_AUTH_URL` / `BETTER_AUTH_SECRET` — session origin and secret
- `AI_GATEWAY_API_KEY` — Vercel AI Gateway
- `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Builder checkout
- `CRON_SECRET` — daily companion loop
- `FIRECRAWL_API_KEY` — optional, used for search and public-page scrape
- `NORTHSTAR_CONVERSATION_MODEL` / `NORTHSTAR_REASONING_MODEL` / `NORTHSTAR_EMBEDDING_MODEL` — optional overrides

## Scripts

- `npm run dev` — start development server
- `npm run build` — apply idempotent database migrations, then run the production build
- `npm run start` — run production server
- `npm run lint` — lint source
- `npm run test` — unit tests for Northstar helpers
- `npm run db:migrate` — run SQL migrations
