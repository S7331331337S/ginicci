# Ginicci Northstar

Ginicci Northstar is the product surface for onboarding founders and professionals into Ginicci’s ecosystem. Users can start in chat immediately, get guided to the right path, and save a structured execution roadmap.

## Core product

Northstar supports four offerings:

1. **Business development**
2. **Career development**
3. **Partnerships**
4. **Knowledge & skills**

## User journey

- Land on the marketing site and start chatting on `/onboarding` without an account.
- Northstar asks focused follow-ups, calls internal tools, and produces a clear roadmap.
- Users create a free Explorer account to persist workspace state.
- Signed-in users use `/dashboard` for chat history plus live roadmap updates.
- Builder checkout is available via Stripe on `/checkout?tier=builder`.

## Northstar tool loop

`/api/chat` runs the Northstar `ToolLoopAgent` and can call:

- `matchOffering`
- `proposeConnections`
- `draftThirtyDayPlan`
- `saveRoadmap`
- `recommendTier`

## Persistence

- `northstar_roadmaps` stores roadmap state.
- `northstar_conversations` stores signed-in conversation history.
- Latest migration for workspace persistence: `scripts/004_northstar_workspace.sql`.

## Tech stack

- Next.js 16 / React 19
- Better Auth
- Postgres (`pg` + Drizzle)
- Vercel AI SDK + AI Gateway
- Stripe subscriptions

## Local development

```bash
npm install
npm run db:migrate
npm run dev
```

App runs on [http://localhost:3000](http://localhost:3000).

## Required environment variables

- `DATABASE_URL`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `AI_GATEWAY_API_KEY` (Northstar model: `openai/gpt-5.4`)
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — run production server
- `npm run lint` — lint source
- `npm run db:migrate` — run SQL migrations
