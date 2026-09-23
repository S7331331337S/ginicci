# CLAUDE.md

This repository is the production codebase for **Ginicci Northstar**, a companion product, not a generic template site.

## Project context

- Login first. Free Explorer account on `/sign-up`, confirm email, then `/account/continue` seeds the member and a Stripe customer. Return on `/sign-in`, leave on sign out. There is no guest AI.
- `/dashboard` is the workspace: threads, chat, todos, files, daily return prompt.
- `/onboarding` only redirects to sign-up or the dashboard.
- `/api/chat` is the Northstar tool loop. It requires a session, consumes a daily quota, recalls pgvector memory, and routes to a cheap or reasoning model.
- `proxy.ts` is the Next.js 16 network gate (formerly `middleware.ts`). Cookie presence is only a first check; route handlers still verify the session.
- Persistence: Better Auth + Neon Postgres. Long-term companion state lives in `northstar_profiles`, `northstar_memories` (pgvector), `northstar_todos`, `northstar_workspace_files`, `northstar_attachments`, and conversations.
- `/api/files` is the signed-in upload API for photos, PDFs, and text. Bytes stay in Postgres and are served only to the owner.
- `/api/transcribe` and `/api/speech` are signed-in voice routes (Whisper + TTS via AI Gateway).
- Soul and contract: [SOLE.md](SOLE.md), [NORTHSTAR.md](NORTHSTAR.md).
- Stripe checkout in `app/actions/stripe.ts` is for Builder after the first real scope. Explorer stays free; Builder is a 7-day trial that converts automatically.
- `/api/stripe/webhook` and `/api/cron/billing-sync` keep member tier in sync. Durable workflows live in `lib/northstar/workflows/` for the daily loop, billing reconcile, and identity audit.

## Agent construction

Do not treat Northstar as a fixed script. Build assistance from:

1. [SOLE.md](SOLE.md) — character
2. [NORTHSTAR.md](NORTHSTAR.md) — contract
3. Recalled memories and learned user skills
4. The current thread (last 10 messages only)
5. Open todos and workspace files

As the person teaches you how they work, store a named lesson with `learnSkill`. Later turns should feel more fluid, not more generic.

## Working guidelines

- Prefer surgical changes that keep auth, ownership, and quota checks on the server.
- Keep product language aligned to Northstar, the four Ginicci offerings, and SOLE.md.
- Update these docs when companion behavior, memory, or developer setup changes.
- Never add an unauthenticated path to the AI gateway.
