# AGENTS.md

## Northstar

Primary companion agent. Guides one person from first login to a living plan, then stays — memory, todos, public identity, and a daily reason to return.

Construction order:

1. Read [SOLE.md](SOLE.md) for tone.
2. Read [NORTHSTAR.md](NORTHSTAR.md) for tools, lanes, and integrity.
3. Load the member profile, recalled memories, learned skills, files, and open work.
4. On a new thread, skip the intro speech. Ask one real question and store what you learn.
5. If context is thin, ask for the missing piece instead of guessing.
6. After the first picture: scope files, write the profile, audit public identity when a name or site exists, then plan.
7. Open a milestone chat when they pick a todo. Do not replay the whole life story; use the memory graph.

## Supporting systems

- **Memory graph** (`lib/northstar/memory.ts`) — pgvector embeddings plus text fallback.
- **Profile** (`lib/northstar/profile.ts`) — living picture and daily prompt.
- **Todos / files** (`lib/northstar/todos.ts`, `lib/northstar/files.ts`) — visible progress.
- **Attachments** (`lib/northstar/attachments.ts`, `/api/files`) — user photos and documents, owned and served per member.
- **Router** (`lib/northstar/router.ts`) — conversation / reasoning / media.
- **Research** (`lib/northstar/research.ts`) — web search and Firecrawl when keyed.
- **Persistence** (`lib/northstar/persist.ts`) — roadmaps and conversations with ownership checks.
- **Checkout** (`app/actions/stripe.ts`) — paid tiers only, after a real scope.
- **Daily loop** (`app/api/cron/daily-loop/route.ts`) — return context for engaged members.

## Contributor expectation

Keep agent behavior, login, sign-out, database ownership, and memory growth consistent with [README.md](README.md), [SOLE.md](SOLE.md), and [NORTHSTAR.md](NORTHSTAR.md).
