# SKILLS.md

Northstar builds two kinds of skill: product tools, and lessons learned about a specific person.

## Product tools

1. **Offering match** (`matchOffering`) — business, career, partnerships, or knowledge.
2. **Connection planning** (`proposeConnections`) — kinds of people, never invented Ginicci names.
3. **30-day plan** (`draftThirtyDayPlan`)
4. **Roadmap save** (`saveRoadmap`) — also seeds todos and the north-star memory.
5. **Tier recommendation** (`recommendTier`) and **pricing triage** (`triagePricing`)
6. **Profile** (`saveProfile`) — who they are and who they are growing into.
7. **Workspace scope** (`scopeWorkspace`) — first files and folders from the opening conversation.
8. **Memory** (`rememberFact`) — durable vector-graph notes so later turns stay cheap.
9. **User skill** (`learnSkill`) — how THIS person works. Fluid assistance is stored, not restated.
10. **Todos** (`upsertTodos`) — visible progress; any item can become a milestone chat.
11. **Web search** (`searchWeb`) — Firecrawl when `FIRECRAWL_API_KEY` is set, otherwise a public search fallback.
12. **Public identity audit** (`auditPublicIdentity`) — name, site, and traces; then help them grow a public face that matches their true self.
13. **Playbook** (`buildPlaybook`)
14. **Product recommendation** (`recommendProducts`)
15. **Visual generation** (`generateVisual`) — images via the media lane; video refused on Explorer.
16. **Files API** (`/api/files`, `readAttachment`) — signed-in users attach photos, PDFs, and text. Stored per user, served only to the owner, and readable by Northstar.
17. **Voice** (`/api/transcribe`, `/api/speech`) — mic input with Whisper fallback, and spoken replies through AI Gateway TTS.

## Learned user skills

Rows in `northstar_user_skills`. Examples: "asks for one next action, not a manifesto", "leads with the business, not the bio", "wants public identity work only after the offer is clear".

Inject learned skills into every turn. When the person corrects you, update the lesson.

## Adapters to preload

- Firecrawl search/scrape when the key exists (`lib/northstar/research.ts`)
- Vercel AI Gateway for chat, embeddings, and later image render
- Better Auth session for every write
- Daily cron for return prompts

Add CLI/SDK adapters here as they are keyed. Do not call a paid scrape path from the browser.
