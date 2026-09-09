# Ginicci Northstar

Ginicci Northstar is the product surface for onboarding founders and professionals into Ginicci’s ecosystem. Users can start in chat immediately, get guided to the right path, and save a structured execution roadmap.

## Core product

Northstar supports four offerings:

1. **Business development**
2. **Career development**
3. **Partnerships**
4. **Knowledge & skills**

<<<<<<< HEAD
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
=======
| Path | Who it's for |
| --- | --- |
| `/` | Marketing site |
| `/sign-up` | Create a free Explorer account (required before chat) |
| `/sign-in` | Return to an existing account |
| `/dashboard` | Signed-in workspace (AI Elements chat + live roadmap) |
| `/checkout?tier=builder` | Builder subscription after the first Northstar scope (14-day trial) |

`/onboarding` redirects to `/sign-up` or `/dashboard`. Chat is only available in the workspace after an account exists in the database.
>>>>>>> 5d758b1 (Require an account before Northstar chat and add landing beams.)

## Local development

```bash
npm install
npm run db:migrate
npm run dev
```

App runs on [http://localhost:3000](http://localhost:3000).

<<<<<<< HEAD
## Required environment variables

- `DATABASE_URL`
- `BETTER_AUTH_URL`
- `BETTER_AUTH_SECRET`
- `AI_GATEWAY_API_KEY` (Northstar model: `openai/gpt-5.4`)
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
=======
- `DATABASE_URL` — Postgres for Better Auth, members, roadmaps, and conversations
- `BETTER_AUTH_URL` / `BETTER_AUTH_SECRET` — session origin and secret
- `AI_GATEWAY_API_KEY` — Vercel AI Gateway (Northstar uses `openai/gpt-5.4`)
- `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Builder checkout

Open [http://localhost:3000](http://localhost:3000). New users start at `/sign-up`, then talk to Northstar in `/dashboard`.
>>>>>>> 5d758b1 (Require an account before Northstar chat and add landing beams.)

## Scripts

- `npm run dev` — start development server
- `npm run build` — production build
- `npm run start` — run production server
- `npm run lint` — lint source
- `npm run db:migrate` — run SQL migrations
