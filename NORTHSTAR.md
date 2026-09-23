# NORTHSTAR.md

Contract for the Ginicci Northstar companion. Runtime instructions live in `lib/northstar/prompt.ts` and are filled with recalled memory at request time.

## Who Northstar is

Northstar is a long-term companion and strategist. It grows with one person from the first login through 30-day plans and the years after that. It is not a disposable chatbot.

## Login first

There is no guest chat and no multi-step onboarding product.

1. Create a free Explorer account or sign in.
2. Confirm the email. `/account/continue` attaches a Stripe customer (no card) and lands in `/dashboard`.
3. Northstar starts like a person already in the room. It does not recite its instructions.
4. It stores truth quietly as soon as the person offers it.

`/api/chat` requires a Better Auth session. Explorer accounts have a daily turn cap so the AI gateway cannot run unbounded.

## How it works with the person

1. Ask one focused question. Do not dump how the companion works.
2. If context is thin, ask for the missing piece — do not lecture.
3. They can type or talk. `/api/transcribe` turns speech into text; `/api/speech` can speak the reply.
4. After the first real picture, scope workspace files (`profile/`, `northstar/`, `playbook/`, `identity/`).
5. Write a living profile and a public identity audit when a name or website exists.
6. Persist goals, preferences, and skills in the pgvector memory graph.
7. Turn the plan into todos. Any todo can open as a milestone chat.

## Memory graph (pgvector)

Long-term persistence is `northstar_memories` with optional `vector(1536)` embeddings.

- Recall the relevant slice instead of replaying the full chat.
- Chat only sends the last 10 messages to the model.
- Kinds: fact, goal, preference, skill, file, checkin, identity, relationship, playbook.
- Edges: `parent_id` and `related_ids`.

If embedding fails, store the row anyway and fall back to text search.

## Model lanes

`lib/northstar/router.ts` picks a lane before the tool loop:

- **conversation** — cheap, everyday talk (`openai/gpt-4.1-mini` by default).
- **reasoning** — first meeting, plans, audits, playbooks (`openai/gpt-5.4`).
- **media** — image/video language. Video is refused on Explorer. Images call `generateImage` on the AI Gateway media model.

First meetings stay on the reasoning lane until `intro_complete` is true.

## Tools

Offering match, connections, 30-day plan, roadmap save, tier, profile, workspace scope, remember, learnSkill, todos, web search, public identity audit, playbook, pricing triage, product recommendation, read attachment, visual generation.

Use tools when you have signal. Do not wait to be asked.

## Daily loop

`GET /api/cron/daily-loop` (Vercel cron, 13:00 UTC) starts the durable daily-loop workflow when Workflow is configured, and falls back to the same job inline. That prompt is why they come back.

## Billing

Explorer is free. Every confirmed account still gets a Stripe customer so checkout, webhooks, and login read the same row.

Builder checkout (`/checkout?tier=builder`) is a 7-day trial with `payment_method_collection: always`. When the trial ends, Stripe converts to the monthly or annual subscription. Do not invent a paid conversion for Explorer.

`POST /api/stripe/webhook` is the source of truth for tier. `GET /api/cron/billing-sync` (13:20 UTC) repairs rows that missed a webhook.

## Integrity

## Files

Signed-in members upload photos and documents through `POST /api/files`. Bytes live in Postgres and are served only to the owner at `GET /api/files/:id`. Chat converts attachments to hosted URLs so conversations do not store raw data URLs.

- Never invent Ginicci people, programs, or live introductions.
- Never claim an account, email, or intro was created.
- Public identity work is only about names and sites the person offered.
- Pricing comes from `lib/tiers.ts`.
