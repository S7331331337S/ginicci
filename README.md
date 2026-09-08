# Northstar by Ginicci

Ginicci is a business and professional growth ecosystem. **Northstar** is the agent you talk to — it learns where you are going, maps you onto the right offering, and turns that into a plan you can run.

The four offerings:

1. **Business development** — ventures from idea to traction
2. **Career development** — a deliberate path with the right people around it
3. **Partnerships** — channel, referral, co-delivery, and joint-venture fit
4. **Knowledge & skills** — learning attached to the work in front of you

## Product surfaces

| Path | Who it's for |
| --- | --- |
| `/` | Marketing site |
| `/onboarding` | Talk to Northstar — no account required |
| `/sign-up` | Create a free Explorer account |
| `/dashboard` | Signed-in workspace (chat + live roadmap) |
| `/checkout?tier=builder` | Builder subscription (14-day trial) |

## Local development

```bash
npm install
npm run db:migrate
npm run dev
```

Required environment:

- `DATABASE_URL` — Postgres for Better Auth, roadmaps, and conversations
- `BETTER_AUTH_URL` / `BETTER_AUTH_SECRET` — session origin and secret
- `AI_GATEWAY_API_KEY` — Vercel AI Gateway (Northstar uses `openai/gpt-5.4`)
- `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Builder checkout

Open [http://localhost:3000](http://localhost:3000). New users should start at `/onboarding`.

This repository was originally bootstrapped with [v0](https://v0.app). Continue in the repo — Northstar is the product, not a landing-page prototype.
