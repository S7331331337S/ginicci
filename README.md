# Ginicci Northstar

Ginicci Northstar is the product surface for onboarding founders and professionals into Ginicci’s ecosystem. Users create an Explorer account first, then talk to Northstar in their workspace and save a structured execution roadmap.

## Core product

Northstar supports four offerings:

1. **Business development**
2. **Career development**
3. **Partnerships**
4. **Knowledge & skills**

## User journey

- Land on the marketing site and create a free Explorer account on `/sign-up`.
- After sign-in, `/dashboard` is the only chat surface — AI Elements + the Northstar tool loop.
- Northstar asks focused follow-ups, calls internal tools, and writes the first scope into the workspace.
- Explorer members can upgrade to Builder after that first saved scope via `/checkout?tier=builder`.
- `/onboarding` redirects to `/sign-up` or `/dashboard`. `/api/chat` requires a session.

## Northstar tool loop

`/api/chat` runs the Northstar `ToolLoopAgent` and can call:

- `matchOffering`
- `proposeConnections`
- `draftThirtyDayPlan`
- `saveRoadmap`
- `recommendTier`

## Persistence

- `northstar_members` seeds every account as Explorer and records `first_scope_at`.
- `northstar_roadmaps` stores roadmap state.
- `northstar_conversations` stores signed-in conversation history.
- Latest member migration: `scripts/005_northstar_members.sql`.

## Tech stack

- Next.js 16 / React 19
- Better Auth
- Postgres (`pg` + Drizzle)
- Vercel AI SDK, AI Gateway, and AI Elements
- Stripe subscriptions
- `border-beam` on landing and auth surfaces

## Local development

```bash
npm install
npm run db:migrate
npm run dev
```

App runs on [http://localhost:3000](http://localhost:3000). New users start at `/sign-up`, then talk to Northstar in `/dashboard`.

## Required environment variables

- `DATABASE_URL` — Postgres for Better Auth, members, roadmaps, and conversations
- `BETTER_AUTH_URL` / `BETTER_AUTH_SECRET` — session origin and secret
- `AI_GATEWAY_API_KEY` — Vercel AI Gateway (Northstar uses `openai/gpt-5.4`)
- `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Builder checkout

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — run production server
- `npm run lint` — lint source
- `npm run db:migrate` — run SQL migrations
