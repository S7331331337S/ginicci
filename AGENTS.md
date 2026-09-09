# AGENTS.md

## Northstar product agents

- **Northstar (primary conversational agent)**  
  Guides users from ambiguity to an actionable plan, including offering match, connection briefs, 30-day plan, roadmap save, and tier recommendation.

## Supporting system responsibilities

- **Roadmap persistence layer** (`lib/northstar/persist.ts`)  
  Stores and updates roadmap + conversation records with user ownership constraints.

- **Checkout action layer** (`app/actions/stripe.ts`)  
  Starts Stripe subscription checkout for eligible paid tiers only.

## Contributor expectation

- Keep agent behavior, persistence, and checkout constraints consistent with the product model in `README.md`.
