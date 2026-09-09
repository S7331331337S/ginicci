# CLAUDE.md

This repository is the production codebase for **Ginicci Northstar**, not a generic template site.

## Project context

- Primary product surfaces are `/onboarding` and `/dashboard`.
- The core conversational engine is the Northstar tool loop on `/api/chat`.
- Persistence for roadmap and conversation data lives in `lib/northstar/persist.ts`.
- Subscription checkout logic lives in `app/actions/stripe.ts` and only paid tiers should proceed.

## Working guidelines

- Prefer minimal, surgical changes.
- Keep product language aligned to Northstar and the four Ginicci offerings.
- Preserve server-side validation for auth, pricing, and persistence ownership checks.
- Update docs when product behavior or developer setup changes.
